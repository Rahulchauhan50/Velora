import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Platform,
  View,
  type LayoutChangeEvent,
  type ViewStyle,
} from 'react-native';
import Reanimated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Pressable } from '../pressable';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { DefaultText } from '../default-text';
import { useInboxStats } from '../../chat/application-layer/hooks/inbox-stats';
import { useNumVisitors } from '../../chat/application-layer/hooks/visitors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LabelToIcon } from './util';
import { useAppTheme } from '../../app-theme/app-theme';
import { useIsWebLoggedOut } from '../../events/signed-in-user';
import { showSignUp } from '../modal/sign-up-modal';
import { PUBLIC_TAB_NAMES } from './public-tabs';
import { hoverTransition, useHover } from '../hover';

type TabBarOptions = {
  title?: string;
  tabBarLabel?: BottomTabBarProps['descriptors'][string]['options']['tabBarLabel'];
  tabBarAccessibilityLabel?: string;
  tabBarButtonTestID?: string;
};

type TabBarProps = {
  state: Pick<BottomTabBarProps['state'], 'index' | 'routes'>;
  descriptors: Record<string, { options: TabBarOptions }>;
  navigation: {
    emit: (event: {
      type: 'tabPress';
      target: string;
      canPreventDefault: true;
    }) => { defaultPrevented: boolean };
    navigate: (args: { name: string; params: undefined; merge: true }) => void;
  };
};

const TAB_BAR_HEIGHT = 62;
const PILL_HEIGHT = 30;
const PILL_TOP = 7;
const PILL_MAX_WIDTH = 56;
const PILL_MIN_WIDTH = 40;
const PILL_SPRING = { damping: 20, stiffness: 280, mass: 0.8 };
const PRESS_SPRING = { damping: 16, stiffness: 360 };
const POP_SPRING = { damping: 12, stiffness: 320 };

const tabPalette = (isDark: boolean) => ({
  barBg: isDark ? 'rgba(24, 24, 28, 0.92)' : 'rgba(255, 255, 255, 0.92)',
  barSolidBg: isDark ? '#18181c' : '#ffffff',
  borderTopColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#f3d6e4',
  pillBg: isDark ? '#3a1f2d' : '#fce7f3',
  activeIconColor: isDark ? '#f9a8d4' : '#e11d74',
  activeLabelColor: isDark ? '#f9a8d4' : '#be125f',
  inactiveColor: isDark ? '#a1a1aa' : '#64748b',
  hoverBg: isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(225, 29, 116, 0.07)',
});

const getTabAriaLabel = (
  label: string,
  explicit: string | undefined,
  isFocused: boolean,
  numUnread: number,
  numVisitors: number,
) => {
  if (explicit) return explicit;
  if (label === 'Inbox' && numUnread > 0) return `${label}, ${numUnread} unread`;
  if (label === 'Visitors' && !isFocused && numVisitors > 0) {
    return `${label}, ${numVisitors} new`;
  }
  return label;
};

const Tab = ({ navigation, state, route, descriptors, index, numUnread, numVisitors }: {
  navigation: TabBarProps['navigation']
  state: TabBarProps['state']
  route: TabBarProps['state']['routes'][number]
  descriptors: TabBarProps['descriptors']
  index: number
  numUnread: number
  numVisitors: number
}) => {
  const { appThemeName } = useAppTheme();
  const isWebLoggedOut = useIsWebLoggedOut();
  const { hovered, hoverProps } = useHover();

  const palette = tabPalette(appThemeName === 'dark');

  const { options } = descriptors[route.key];
  const label =
    typeof options.tabBarLabel === 'string'
      ? options.tabBarLabel
      : options.title !== undefined
      ? options.title
      : route.name;

  const isFocused = state.index === index;

  const pressScale = useSharedValue(1);
  const iconPop = useSharedValue(1);
  const iconLift = useSharedValue(isFocused ? -1 : 0);
  const prevFocused = useRef(isFocused);

  useEffect(() => {
    iconLift.set(withTiming(isFocused ? -1 : 0, {
      duration: 180,
      easing: Easing.out(Easing.cubic),
    }));
    if (isFocused && !prevFocused.current) {
      iconPop.set(withSequence(
        withTiming(1.12, { duration: 110, easing: Easing.out(Easing.cubic) }),
        withSpring(1, POP_SPRING),
      ));
    }
    prevFocused.current = isFocused;
  }, [isFocused, iconLift, iconPop]);

  const onPressIn = useCallback(() => {
    pressScale.set(withSpring(0.9, PRESS_SPRING));
  }, [pressScale]);

  const onPressOut = useCallback(() => {
    pressScale.set(withSpring(1, PRESS_SPRING));
  }, [pressScale]);

  const pressAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  const iconAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: iconLift.value },
      { scale: iconPop.value },
    ],
  }));

  const onPress = () => {
    if (isWebLoggedOut && !PUBLIC_TAB_NAMES.includes(route.name)) {
      showSignUp(true);
      return;
    }

    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });

    if (!isFocused && !event.defaultPrevented) {
      // The `merge: true` option makes sure that the params inside the tab screen are preserved
      navigation.navigate({ name: route.name, params: undefined, merge: true });
    }
  };

  const indicatorBorderColor = isFocused ? palette.pillBg : palette.barSolidBg;
  const activeColor = isFocused ? palette.activeIconColor : palette.inactiveColor;

  return (
    <Pressable
      key={route.key}
      role={Platform.OS === 'ios' ? 'button' : 'tab'}
      aria-selected={isFocused}
      aria-label={getTabAriaLabel(
        label,
        options.tabBarAccessibilityLabel,
        isFocused,
        numUnread,
        numVisitors,
      )}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={{
        flex: 1,
        height: '100%',
      }}
      {...hoverProps}
    >
      <Reanimated.View
        testID={options.tabBarButtonTestID}
        style={[
          {
            width: '100%',
            height: '100%',
            paddingTop: PILL_TOP,
            paddingBottom: 6,
            alignItems: 'center',
            justifyContent: 'flex-start',
            flexDirection: 'column',
            overflow: 'visible',
          },
          pressAnimStyle,
        ]}
      >
        <Reanimated.View
          style={[
            {
              height: PILL_HEIGHT,
              minWidth: PILL_MIN_WIDTH,
              paddingHorizontal: 10,
              borderRadius: 999,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: !isFocused && hovered ? palette.hoverBg : 'transparent',
              overflow: 'visible',
            },
            hoverTransition(['backgroundColor']),
            iconAnimStyle,
          ]}
        >
          <LabelToIcon
            label={label}
            isFocused={isFocused}
            numUnread={numUnread}
            color={activeColor}
            backgroundColor={indicatorBorderColor}
            indicatorColor="#ffffff"
            indicatorBackgroundColor="#e11d74"
            indicatorBorderColor={indicatorBorderColor}
          />
        </Reanimated.View>
        <DefaultText
          numberOfLines={1}
          style={{
            marginTop: 2,
            textAlign: 'center',
            fontFamily: isFocused ? 'MontserratBold' : 'MontserratRegular',
            fontSize: 10.5,
            letterSpacing: 0.1,
            color: isFocused ? palette.activeLabelColor : palette.inactiveColor,
          }}
        >
          {label}
        </DefaultText>
      </Reanimated.View>
    </Pressable>
  );
};

const TabBar = ({state, descriptors, navigation}: TabBarProps) => {
  const { appThemeName } = useAppTheme();
  const insets = useSafeAreaInsets();
  const isDark = appThemeName === 'dark';
  const palette = tabPalette(isDark);

  const stats = useInboxStats();
  const numUnread =
    (stats?.numUnreadChats ?? 0) +
    (stats?.numUnreadIntros ?? 0);
  const numVisitors = useNumVisitors();

  const [trackWidth, setTrackWidth] = useState(0);
  const hasMeasured = useRef(false);
  const pillX = useSharedValue(0);

  const routeCount = Math.max(state.routes.length, 1);
  const tabWidth = trackWidth / routeCount;
  const pillWidth = tabWidth > 0
    ? Math.max(PILL_MIN_WIDTH, Math.min(tabWidth - 8, PILL_MAX_WIDTH))
    : 0;

  useEffect(() => {
    if (tabWidth <= 0) return;
    const targetX = state.index * tabWidth + (tabWidth - pillWidth) / 2;
    if (!hasMeasured.current) {
      hasMeasured.current = true;
      pillX.set(targetX);
      return;
    }
    pillX.set(withSpring(targetX, PILL_SPRING));
  }, [state.index, tabWidth, pillWidth, pillX]);

  const onTrackLayout = useCallback((e: LayoutChangeEvent) => {
    const nextWidth = e.nativeEvent.layout.width;
    if (nextWidth !== trackWidth) {
      setTrackWidth(nextWidth);
    }
  }, [trackWidth]);

  const pillAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillX.value }],
  }));

  return (
    <View
      style={[
        {
          justifyContent: 'center',
          alignItems: 'center',
          height: TAB_BAR_HEIGHT + insets.bottom,
          paddingBottom: insets.bottom,
          width: '100%',
          overflow: 'visible',
          backgroundColor: palette.barBg,
          borderTopWidth: 1,
          borderTopColor: palette.borderTopColor,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: isDark ? 0.35 : 0.06,
          shadowRadius: 16,
          elevation: 8,
        },
        Platform.OS === 'web'
          ? ({ backdropFilter: 'blur(16px)' } as ViewStyle)
          : undefined,
      ]}
    >
      <View
        role="tablist"
        onLayout={onTrackLayout}
        style={{
          position: 'relative',
          flexDirection: 'row',
          height: '100%',
          width: '100%',
          maxWidth: 600,
          overflow: 'visible',
        }}
      >
        {pillWidth > 0 &&
          <Reanimated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                top: PILL_TOP,
                left: 0,
                width: pillWidth,
                height: PILL_HEIGHT,
                borderRadius: 999,
                backgroundColor: palette.pillBg,
              },
              pillAnimStyle,
            ]}
          />
        }
        {state.routes.map((route, index) =>
          <Tab
            key={route.key}
            navigation={navigation}
            state={state}
            route={route}
            descriptors={descriptors}
            index={index}
            numUnread={numUnread}
            numVisitors={numVisitors}
          />
        )}
      </View>
    </View>
  );
};

export {
  TAB_BAR_HEIGHT,
  TabBar,
};
