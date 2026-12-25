import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import { Text } from 'react-native';
import { Pressable } from '../pressable';
import { TabBar } from './tab-bar';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { act, create } = require('react-test-renderer');

let mockUnreadChats = 0;
let mockUnreadIntros = 0;
let mockVisitors = 0;
let mockIsWebLoggedOut = false;

const mockShowSignUp = jest.fn();

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

jest.mock('../../chat/application-layer/hooks/inbox-stats', () => ({
  useInboxStats: () => ({
    numUnreadChats: mockUnreadChats,
    numUnreadIntros: mockUnreadIntros,
  }),
}));

jest.mock('../../chat/application-layer/hooks/visitors', () => ({
  useNumVisitors: () => mockVisitors,
}));

jest.mock('../../events/signed-in-user', () => ({
  useIsWebLoggedOut: () => mockIsWebLoggedOut,
  useHasGold: () => false,
}));

jest.mock('../modal/sign-up-modal', () => ({
  showSignUp: (value: boolean) => mockShowSignUp(value),
}));

jest.mock('@expo/vector-icons/Ionicons', () => () => null);

jest.mock('../badges', () => ({
  Gold: () => null,
}));

const ROUTES = ['Q&A', 'Search', 'Feed', 'Inbox', 'Visitors', 'Profile'].map(
  (name) => ({ key: `${name}-key`, name, params: undefined }),
);

const DESCRIPTORS = Object.fromEntries(
  ROUTES.map((route) => [route.key, { options: { title: route.name } }]),
);

const renderTabBar = async (activeIndex: number) => {
  const emit = jest.fn(() => ({ defaultPrevented: false }));
  const navigate = jest.fn();

  const renderer = await act(async () => create(
    <TabBar
      state={{ index: activeIndex, routes: ROUTES }}
      descriptors={DESCRIPTORS}
      navigation={{ emit, navigate }}
    />
  ));

  return { renderer, emit, navigate };
};

const getTabs = (renderer: ReturnType<typeof create>) =>
  renderer.root.findAllByType(Pressable);

describe('TabBar', () => {
  beforeEach(() => {
    mockUnreadChats = 0;
    mockUnreadIntros = 0;
    mockVisitors = 0;
    mockIsWebLoggedOut = false;
    mockShowSignUp.mockClear();
  });

  test('renders all 6 tabs and marks only the active tab selected', async () => {
    const { renderer } = await renderTabBar(1);
    const tabs = getTabs(renderer);

    expect(tabs).toHaveLength(6);
    expect(tabs.map((t: { props: Record<string, unknown> }) => t.props['aria-selected']))
      .toEqual([false, true, false, false, false, false]);

    await act(async () => renderer.unmount());
  });

  test('emits tabPress and navigates when pressing an unfocused tab', async () => {
    const { renderer, emit, navigate } = await renderTabBar(1);
    const feedTab = getTabs(renderer)[2];

    await act(async () => { feedTab.props.onPress(); });

    expect(emit).toHaveBeenCalledWith({
      type: 'tabPress',
      target: 'Feed-key',
      canPreventDefault: true,
    });
    expect(navigate).toHaveBeenCalledWith({
      name: 'Feed',
      params: undefined,
      merge: true,
    });

    await act(async () => renderer.unmount());
  });

  test('emits tabPress without navigating when pressing the active tab', async () => {
    const { renderer, emit, navigate } = await renderTabBar(1);
    const searchTab = getTabs(renderer)[1];

    await act(async () => { searchTab.props.onPress(); });

    expect(emit).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();

    await act(async () => renderer.unmount());
  });

  test('renders unread and visitor counts with 99+ capping and aria labels', async () => {
    mockUnreadChats = 4;
    mockUnreadIntros = 2;
    mockVisitors = 120;

    const { renderer } = await renderTabBar(1);
    const tabs = getTabs(renderer);
    const texts = renderer.root.findAllByType(Text).map((n: { props: { children: unknown } }) => n.props.children);

    expect(texts).toContain('6');
    expect(texts).toContain('99+');
    expect(tabs[3].props['aria-label']).toBe('Inbox, 6 unread');
    expect(tabs[4].props['aria-label']).toBe('Visitors, 120 new');

    await act(async () => renderer.unmount());
  });

  test('gates private tabs behind the sign-up modal when logged out on web', async () => {
    mockIsWebLoggedOut = true;
    const { renderer, emit, navigate } = await renderTabBar(1);
    const inboxTab = getTabs(renderer)[3];

    await act(async () => { inboxTab.props.onPress(); });

    expect(mockShowSignUp).toHaveBeenCalledWith(true);
    expect(emit).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();

    await act(async () => renderer.unmount());
  });
});
