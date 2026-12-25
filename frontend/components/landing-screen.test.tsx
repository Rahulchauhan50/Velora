import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import { Text } from 'react-native';
import { Pressable } from './pressable';
import { LandingScreen } from './landing-screen';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { act, create } = require('react-test-renderer');

const mockShowSignUpFor = jest.fn();

jest.mock('./modal/sign-up-modal', () => ({
  showSignUpFor: (intent: 'join' | 'signIn') => mockShowSignUpFor(intent),
}));

jest.mock('@expo/vector-icons/Ionicons', () => () => null);

jest.mock('./logo', () => ({
  Logo16: () => null,
}));

jest.mock('expo-linear-gradient', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return { LinearGradient: View };
});

const getButtonText = (btn: { findAllByType: (t: unknown) => { props: { children: unknown } }[] }) =>
  btn.findAllByType(Text).map((n) => n.props.children).join('');

describe('LandingScreen', () => {
  beforeEach(() => {
    mockShowSignUpFor.mockClear();
  });

  test('renders hero copy, features, clubs banner, and footer', async () => {
    const renderer = await act(async () => create(<LandingScreen numActiveUsers={12} />));

    const allText = renderer.root.findAllByType(Text)
      .map((n: { props: { children: unknown } }) =>
        Array.isArray(n.props.children) ? n.props.children.join('') : n.props.children)
      .join(' ');

    expect(allText).toContain('Meet someone who actually gets you.');
    expect(allText).toContain('12 active members');
    expect(allText).toContain('Personality-First Q&A');
    expect(allText).toContain('Coffee Nerds');
    expect(allText).toContain('Illustrative sample stories');

    await act(async () => renderer.unmount());
  });

  test('Join free and Sign in buttons open the auth modal', async () => {
    const renderer = await act(async () => create(<LandingScreen />));
    const buttons = renderer.root.findAllByType(Pressable);

    const joinBtn = buttons.find((b: Parameters<typeof getButtonText>[0]) =>
      getButtonText(b) === 'Join free');
    const signInBtn = buttons.find((b: Parameters<typeof getButtonText>[0]) =>
      getButtonText(b) === 'Sign in');

    expect(joinBtn).toBeDefined();
    expect(signInBtn).toBeDefined();

    await act(async () => { joinBtn.props.onPress(); });
    await act(async () => { signInBtn.props.onPress(); });

    expect(mockShowSignUpFor).toHaveBeenNthCalledWith(1, 'join');
    expect(mockShowSignUpFor).toHaveBeenNthCalledWith(2, 'signIn');

    await act(async () => renderer.unmount());
  });
});
