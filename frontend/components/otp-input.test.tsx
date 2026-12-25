import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import { Text, TextInput } from 'react-native';
import { OtpInput } from './otp-input';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { act, create } = require('react-test-renderer');

jest.mock('../App', () => ({
  otpDestination: { value: 'maya@example.com' },
}));

jest.mock('@expo/vector-icons/Ionicons', () => () => null);

describe('OtpInput', () => {
  const onChangeOtp = jest.fn();
  const submit = jest.fn();

  beforeEach(() => {
    onChangeOtp.mockClear();
    submit.mockClear();
  });

  test('renders 6 digit inputs and displays the recipient email', async () => {
    const renderer = await act(async () => create(
      <OtpInput codeLength={6} submit={submit} onChangeOtp={onChangeOtp} />
    ));

    const inputs = renderer.root.findAllByType(TextInput);
    const texts = renderer.root.findAllByType(Text).map(
      (n: { props: { children: unknown } }) =>
        Array.isArray(n.props.children) ? n.props.children.join('') : n.props.children,
    );

    expect(inputs).toHaveLength(6);
    expect(texts).toContain('Sent to maya@example.com');

    await act(async () => renderer.unmount());
  });

  test('ignores non-numeric characters', async () => {
    const renderer = await act(async () => create(
      <OtpInput codeLength={6} submit={submit} onChangeOtp={onChangeOtp} />
    ));

    const firstInput = renderer.root.findAllByType(TextInput)[0];
    await act(async () => { firstInput.props.onChangeText('a'); });

    expect(onChangeOtp).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();

    await act(async () => renderer.unmount());
  });

  test('accumulates digits and auto-submits on the 6th digit', async () => {
    const renderer = await act(async () => create(
      <OtpInput codeLength={6} submit={submit} onChangeOtp={onChangeOtp} />
    ));

    const inputs = renderer.root.findAllByType(TextInput);
    for (const [idx, digit] of ['1', '2', '3', '4', '5', '6'].entries()) {
      await act(async () => { inputs[idx].props.onChangeText(digit); });
    }

    expect(onChangeOtp).toHaveBeenLastCalledWith('123456');
    expect(submit).toHaveBeenCalledTimes(1);

    await act(async () => renderer.unmount());
  });

  test('steps back cleanly on backspace from an empty box', async () => {
    const renderer = await act(async () => create(
      <OtpInput codeLength={6} submit={submit} onChangeOtp={onChangeOtp} />
    ));

    let inputs = renderer.root.findAllByType(TextInput);
    await act(async () => { inputs[0].props.onChangeText('4'); });
    inputs = renderer.root.findAllByType(TextInput);
    await act(async () => {
      inputs[1].props.onKeyPress({ nativeEvent: { key: 'Backspace' } });
    });

    inputs = renderer.root.findAllByType(TextInput);
    expect(inputs[0].props.value).toBe('');

    await act(async () => renderer.unmount());
  });
});
