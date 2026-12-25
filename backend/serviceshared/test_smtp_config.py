import importlib.util
import os
import pathlib
import unittest
from unittest.mock import MagicMock, patch

# Set minimal required env vars before importing serviceshared.smtp so
# module-level env loading succeeds cleanly in isolated unit tests.
for _key, _val in {
    'OMP_NUM_THREADS': '1',
    'DUO_DB_HOST': 'localhost',
    'DUO_DB_PORT': '5432',
    'DUO_DB_USER': 'postgres',
    'DUO_DB_PASS': 'password',
    'DUO_SMTP_HOST': 'smtp.gmail.com',
    'DUO_SMTP_PORT': '587',
    'DUO_SMTP_USER': 'sender@gmail.com',
    'DUO_SMTP_PASS': 'dummy-app-password',
    'DUO_SMTP_FROM': 'sender@gmail.com',
    'DUO_SMTP_FROM_NAME': 'Amoura',
    'DUO_UNSUBSCRIBE_SECRET': 'test-secret',
    'DUO_REPORT_EMAIL': 'admin@example.com',
    'DUO_R2_ACCT_ID': 'acct',
    'DUO_R2_ACCESS_KEY_ID': 'key',
    'DUO_R2_ACCESS_KEY_SECRET': 'secret',
    'DUO_R2_BUCKET_NAME': 'bucket',
    'DUO_R2_AUDIO_BUCKET_NAME': 'audio',
    'DUO_LIVENESS_AWS_ACCESS_KEY_ID': 'key',
    'DUO_LIVENESS_AWS_SECRET_ACCESS_KEY': 'secret',
}.items():
    os.environ.setdefault(_key, _val)

_TEMPLATE_PATH = (
    pathlib.Path(__file__).resolve().parents[1]
    / 'service' / 'api' / 'person' / 'template' / '__init__.py'
)
_spec = importlib.util.spec_from_file_location('otp_template_mod', _TEMPLATE_PATH)
assert _spec and _spec.loader
_template_mod = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_template_mod)
otp_template = _template_mod.otp_template

from serviceshared.smtp import Smtp  # noqa: E402


class TestSmtpConfig(unittest.TestCase):
    def test_lazy_init_does_not_connect_until_send(self) -> None:
        with patch('serviceshared.smtp.smtplib.SMTP') as mock_smtp_cls:
            client = Smtp(
                'smtp.gmail.com',
                587,
                'sender@gmail.com',
                'dummy',
                from_addr='sender@gmail.com',
                from_name='Amoura',
            )
            mock_smtp_cls.assert_not_called()

            mock_conn = MagicMock()
            mock_conn.has_extn.return_value = True
            mock_smtp_cls.return_value = mock_conn

            client.send(
                subject='123456 is your Amoura sign-in code',
                body=otp_template('123456'),
                to_addr='user@example.com',
                from_addr='ignored-override@duolicious.app',
            )

            mock_smtp_cls.assert_called_once_with('smtp.gmail.com', 587, timeout=30)
            mock_conn.starttls.assert_called_once()
            mock_conn.login.assert_called_once_with('sender@gmail.com', 'dummy')
            mock_conn.sendmail.assert_called_once()

            call_kwargs = mock_conn.sendmail.call_args.kwargs
            self.assertEqual(call_kwargs['from_addr'], 'sender@gmail.com')
            self.assertEqual(call_kwargs['to_addrs'], ['user@example.com'])
            self.assertIn('From: Amoura <sender@gmail.com>', call_kwargs['msg'])

    def test_otp_template_uses_amoura_branding(self) -> None:
        html = otp_template('654321')
        self.assertIn('654321', html)
        self.assertIn('Amoura', html)
        self.assertNotIn('Duolicious', html)
        self.assertNotIn('#70f', html)
        self.assertNotIn('email-assets.duolicious.app', html)


if __name__ == '__main__':
    unittest.main()
