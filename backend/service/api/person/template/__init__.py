def otp_template(otp: str) -> str:
    return f"""
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Amoura sign-in code</title>
</head>
<body style="margin: 0; padding: 24px 12px; background-color: #fff5f9; font-family: Arial, Helvetica, sans-serif;">
    <table width="100%" cellspacing="0" cellpadding="0" border="0" align="center">
        <tr>
            <td align="center">
                <table style="max-width: 520px; width: 100%; background-color: #ffffff; border-radius: 20px; border: 1px solid #fbcfe8; overflow: hidden;" cellspacing="0" cellpadding="0" border="0" align="center">
                    <tr>
                        <td bgcolor="#e11d74" align="center" style="padding: 24px 20px;">
                            <span style="font-size: 24px; font-weight: 800; color: #ffffff; letter-spacing: -0.3px;">Amoura</span>
                        </td>
                    </tr>
                    <tr>
                        <td align="center" style="padding: 32px 24px 28px; color: #334155;">
                            <p style="margin: 0 0 8px; font-size: 18px; font-weight: 700; color: #0f172a;">Your sign-in code</p>
                            <p style="margin: 0 0 22px; font-size: 14px; line-height: 21px; color: #64748b;">Enter this 6-digit code in Amoura to join or sign in:</p>
                            <table cellspacing="0" cellpadding="0" border="0" align="center">
                                <tr>
                                    <td bgcolor="#fdf2f8" style="border: 1px solid #fbcfe8; border-radius: 14px; padding: 14px 28px; font-weight: 800; font-size: 32px; letter-spacing: 6px; color: #be125f;">{otp}</td>
                                </tr>
                            </table>
                            <p style="margin: 22px 0 0; font-size: 13px; line-height: 20px; color: #94a3b8;">If you didn’t request this code, you can safely ignore this email.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
"""
