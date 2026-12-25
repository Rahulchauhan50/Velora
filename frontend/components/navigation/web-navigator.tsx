import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useState } from 'react';
import {
  createNavigatorFactory,
  type DefaultNavigatorOptions,
  type ParamListBase,
  type TabActionHelpers,
  type TabNavigationState,
  TabRouter,
  type TabRouterOptions,
  useNavigationBuilder,
} from '@react-navigation/native';
import {
  CONTENT_COLUMN_STYLE,
  LEFT_PANE_STYLE,
  RIGHT_PANE_STYLE,
  useHasRightPane,
  useIsCompactWeb,
} from './web-layout';
import { COLUMN_MAX_WIDTH } from '../../constants/constants';
import { WebBar } from './web-bar';
import { TabBar } from './tab-bar';
import { Scrollbar } from './scroll-bar';
import { RightPanel } from './right-panel';

// Props accepted by the view
type TabNavigationConfig = {
  tabBarStyle: StyleProp<ViewStyle>;
  contentStyle: StyleProp<ViewStyle>;
};

// Supported screen options
type TabNavigationOptions = {
  title?: string;
  tabBarLabel?: string;
  tabBarAccessibilityLabel?: string;
  tabBarButtonTestID?: string;
};

// Map of event name and the type of data (in event.data)
//
// canPreventDefault: true adds the defaultPrevented property to the
// emitted events.
type TabNavigationEventMap = {
  tabPress: {
    data: { isAlreadyFocused?: boolean } | undefined;
    canPreventDefault: true;
  };
};

type WebNavigatorBuilder = ReturnType<
  typeof useNavigationBuilder<
    TabNavigationState<ParamListBase>,
    TabRouterOptions,
    TabActionHelpers<ParamListBase>,
    TabNavigationOptions,
    TabNavigationEventMap
  >
>;

type WebBarProps = {
  state: WebNavigatorBuilder['state'];
  navigation: WebNavigatorBuilder['navigation'];
  descriptors: WebNavigatorBuilder['descriptors'];
  tabBarStyle: StyleProp<ViewStyle>;
};

// The props accepted by the component is a combination of 3 things
type Props<Navigation> = DefaultNavigatorOptions<
  ParamListBase,
  string | undefined,
  TabNavigationState<ParamListBase>,
  TabNavigationOptions,
  TabNavigationEventMap,
  Navigation
> &
  TabRouterOptions &
  TabNavigationConfig;

function WebNavigator<Navigation>({
  id,
  initialRouteName,
  children,
  layout,
  screenListeners,
  screenOptions,
  screenLayout,
  backBehavior,
  tabBarStyle,
}: Props<Navigation>) {
  const { state, navigation, descriptors, NavigationContent } =
    useNavigationBuilder<
      TabNavigationState<ParamListBase>,
      TabRouterOptions,
      TabActionHelpers<ParamListBase>,
      TabNavigationOptions,
      TabNavigationEventMap
    >(TabRouter, {
      id,
      initialRouteName,
      children,
      layout,
      screenListeners,
      screenOptions,
      screenLayout,
      backBehavior,
    });

  const isCompact = useIsCompactWeb();
  const hasRightPane = useHasRightPane() && !isCompact;

  const focusedRouteKey = state.routes[state.index].key;

  const [loadedRouteKeys, setLoadedRouteKeys] = useState([focusedRouteKey]);

  if (!loadedRouteKeys.includes(focusedRouteKey)) {
    setLoadedRouteKeys([...loadedRouteKeys, focusedRouteKey]);
  }

  return (
    <NavigationContent>
      <View
        style={{
          flexDirection: isCompact ? 'column' : 'row',
          flex: 1,
          justifyContent: 'center',
        }}
      >
        {!isCompact &&
          <View style={[LEFT_PANE_STYLE, { height: '100%' }]}>
            <WebBar
              state={state}
              navigation={navigation}
              tabBarStyle={tabBarStyle}
              descriptors={descriptors}
            />
          </View>
        }
        <View
          style={
            isCompact
              ? {
                  flex: 1,
                  width: '100%',
                  maxWidth: COLUMN_MAX_WIDTH,
                  alignSelf: 'center',
                }
              : [CONTENT_COLUMN_STYLE, { height: '100%' }]
          }
        >
          {state.routes.map((route, i) => {
            const isFocused = i === state.index;

            if (
              !isFocused &&
              !loadedRouteKeys.includes(route.key) &&
              !state.preloadedRouteKeys.includes(route.key)
            ) {
              return null;
            }

            return (
              <View
                key={route.key}
                style={[
                  StyleSheet.absoluteFill,
                  {
                    paddingHorizontal: isCompact ? 0 : 20,
                    display: isFocused ? 'flex' : 'none',
                    borderRightWidth: isCompact ? 0 : 1,
                    borderColor: 'black',
                  },
                ]}
              >
                {descriptors[route.key].render()}
              </View>
            );
          })}
        </View>
        {hasRightPane &&
          <View style={[RIGHT_PANE_STYLE, { height: '100%' }]}>
            <RightPanel routeName={state.routes[state.index]?.name}/>
          </View>
        }
        {isCompact &&
          <TabBar
            state={state}
            navigation={navigation}
            descriptors={descriptors}
          />
        }
        <Scrollbar/>
      </View>
    </NavigationContent>
  );
};

function createWebNavigator(config?: unknown) {
  return createNavigatorFactory(WebNavigator)(config);
}

export {
  createWebNavigator,
  WebBarProps,
};
