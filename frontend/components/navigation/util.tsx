import { useEffect, useRef } from 'react';
import { Platform, View } from 'react-native';
import Reanimated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { QAndADevice } from '../q-and-a-device';
import { Gold } from '../badges';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useHasGold } from '../../events/signed-in-user';
import { isMobile } from '../../util/util';
import { DefaultText } from '../default-text';
import { useNumVisitors } from '../../chat/application-layer/hooks/visitors';

const BADGE_SPRING = { damping: 12, stiffness: 320 };

const NumberBadge = ({ num, left, borderColor, backgroundColor, color }: {
  num: number
  left: number
  borderColor: string
  backgroundColor: string
  color: string
}) => {
  const cappedNum = Math.min(num, 99);
  const maybePlus = num > 99 ? '+' : '';
  const scale = useSharedValue(1);
  const prevNum = useRef(0);

  useEffect(() => {
    if (num > prevNum.current) {
      scale.set(withSequence(
        withTiming(0.7, { duration: 0 }),
        withTiming(1.18, { duration: 120, easing: Easing.out(Easing.cubic) }),
        withSpring(1, BADGE_SPRING),
      ));
    }
    prevNum.current = num;
  }, [num, scale]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (num <= 0) {
    return null;
  }

  return (
    <Reanimated.View
      style={[
        {
          position: 'absolute',
          top: -5,
          left,
          minWidth: 18,
          height: 18,
          borderRadius: 999,
          paddingLeft: 4,
          // Android doesn't center the child DefaultText element properly
          // for some reason, so here's a hack.
          paddingRight: Platform.OS === 'android' ? 3 : 4,
          borderWidth: 2,
          borderColor,
          backgroundColor,
          justifyContent: 'center',
          alignItems: 'center',
        },
        animStyle,
      ]}
    >
      <DefaultText
        style={{
          textAlign: 'center',
          fontFamily: 'TruenoBold',
          fontSize: 10,
          lineHeight: 12,
          color,
        }}
        ellipsizeMode="clip"
        numberOfLines={1}
      >
        {`${cappedNum}${maybePlus}`}
      </DefaultText>
    </Reanimated.View>
  );
};

const LabelToIcon = ({
  label,
  isFocused,
  numUnread,
  indicatorColor,
  indicatorBackgroundColor,
  indicatorBorderColor,
  color,
  backgroundColor,
  fontSize = 20,
}: {
  label: string
  isFocused: boolean
  numUnread: number
  indicatorColor: string
  indicatorBackgroundColor: string
  indicatorBorderColor: string
  color: string
  backgroundColor: string
  fontSize?: number
}) => {
  const hasGold = useHasGold();
  const numVisitors = useNumVisitors();

  const searchIcon =
    isFocused ? 'search' : 'search-outline';
  const inboxIcon =
    isFocused ? 'chatbubbles' : 'chatbubbles-outline';
  const visitorsIcon =
    isFocused ? 'people' : 'people-outline';
  const feedIcon =
    isFocused ? 'planet' : 'planet-outline';
  const profileIcon =
    isFocused ? 'person' : 'person-outline';

  const height = fontSize + 2;

  const iconStyle = {
    fontSize: fontSize,
    color: color,
    height,
  };

  return (
    <>
      {label === 'Q&A' &&
        <QAndADevice
          color={color}
          height={height}
          isBold={isFocused}
          backgroundColor={backgroundColor}
        />
      }
      {label === 'Search' &&
        <Ionicons style={{...iconStyle}} name={searchIcon}/>
      }
      {label === 'Visitors' &&
        <View>
          <Ionicons style={{...iconStyle}} name={visitorsIcon}/>
          {!isFocused &&
            <NumberBadge
              num={numVisitors}
              left={Math.round(fontSize * 0.85)}
              borderColor={indicatorBorderColor}
              backgroundColor={indicatorBackgroundColor}
              color={indicatorColor}
            />
          }
        </View>
      }
      {label === 'Feed' &&
        <Ionicons style={{...iconStyle}} name={feedIcon}/>
      }
      {label === 'Inbox' &&
        <View>
          <Ionicons style={{...iconStyle}} name={inboxIcon}/>
          <NumberBadge
            num={numUnread}
            left={Math.round(fontSize * 0.85)}
            borderColor={indicatorBorderColor}
            backgroundColor={indicatorBackgroundColor}
            color={indicatorColor}
          />
        </View>
      }
      {label === 'Profile' &&
        <View>
          {hasGold &&
            <Gold
              style={{
                position: 'absolute',
                top: -4,
                right: -14,
                backgroundColor: 'transparent',
              }}
              color={color}
              doAnimate={false}
              enableTooltip={!isMobile()}
            />
          }
          <Ionicons style={{...iconStyle}} name={profileIcon}/>
        </View>
      }
    </>
  );
};

export {
  LabelToIcon,
}
