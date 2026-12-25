import {
  ImageBackground as RNImageBackground,
  ImageResizeMode,
  ImageSourcePropType,
  Platform,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import { Pressable } from './pressable';
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { DefaultText } from './default-text';
import { noSelect } from '../styles';
import { photoUri } from '../util/photos';
import Ionicons from '@expo/vector-icons/Ionicons';
import { listen } from '../events/events';
import X from "react-native-feather/lib/X";
import { PageItem } from './search-tab';
import {
  ImageBackground as ExpoImageBackground,
  ImageBackgroundProps,
} from 'expo-image';
import { VerificationBadge } from './verification-badge';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import { faLock } from '@fortawesome/free-solid-svg-icons/faLock'
import { useOnline } from '../chat/application-layer/hooks/online';
import { useSkipped } from '../hide-and-block/hide-and-block';
import { OnlineIndicator } from './online-indicator';
import * as _ from 'lodash';
import { useAppTheme } from '../app-theme/app-theme';
import { useProfileLink } from '../navigation/use-profile-link';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useHover } from './hover';

// This component wouldn't need to exist if expo-image (and expo itself (and the
// JS eco system generally)) wasn't buggy trash. This fixes an issue on
// in expo on Android where the images flicker when being loaded in a flat list.
// The React Native ImageBackground implementation doesn't have that issue, but
// it also doesn't support blurhashes, so we need to combine them if we want to
// have blurhashes and (the appearance of) bug-free operation
const ImageBackground = (
  props: Omit<ImageBackgroundProps, 'onLoad'> & { onLoad?: () => void },
) => {
  if (Platform.OS !== 'android') {
    return <ExpoImageBackground {...props} />;
  }

  const {
    children,
    placeholder,
    source,
    style,
    transition,
    contentFit,
    onLoad,
  } = props;

  const resizeMode: ImageResizeMode =
    contentFit === 'cover' ? 'cover' :
    contentFit === 'fill' ? 'stretch' :
    'contain';

  const fadeDuration =
    typeof transition === 'number' ? transition : transition?.duration;

  const rnSource: ImageSourcePropType | undefined =
    typeof source === 'number' ? source :
    (!!source && typeof source === 'object' && 'uri' in source &&
      typeof source.uri === 'string') ? { uri: source.uri } :
    undefined;

  return (
    <ExpoImageBackground
      placeholder={placeholder}
      transition={transition}
      style={style}
      contentFit={contentFit}
      placeholderContentFit={contentFit}
    >
      <RNImageBackground
        source={rnSource}
        style={{
          width: '100%',
          height: '100%',
        }}
        resizeMode={resizeMode}
        fadeDuration={fadeDuration}
        onLoad={onLoad}
      >
        {children}
      </RNImageBackground>
    </ExpoImageBackground>
  );
};

const PhotoOrSkeleton_ = ({
  resolution,
  photoUuid,
  photoBlurhash,
  forceExpoImage = false,
  onLoad,
  ...rest
}: {
  resolution: number,
  photoUuid: string | undefined | null,
  photoBlurhash: string | undefined | null,
  photoExtraExts?: string[] | null,
  showGradient?: boolean,
  forceExpoImage?: boolean,
  style?: StyleProp<ViewStyle>,
  onLoad?: () => void,
}) => {
  const {
    photoExtraExts = [],
    showGradient = true,
  } = rest;

  const { appTheme } = useAppTheme();

  const uri = photoUri(photoUuid, resolution, photoExtraExts);

  // This is a workaround for an issue where images that are only blurhashes
  // appear as blank. I'm guessing the root cause is another issue I vaguely
  // remember in React Native, where animations can be blocked by the rendering
  // of a flat list.
  const transition = !photoUuid ? { duration: 0, effect: null } : 150;

  // `ImageBackground` is a workaround that breaks gifs on prospect profiles in
  // order to fix flickering while scrolling through the search tab. That
  // workaround is to avoid using `ImageBackground` from `expo-image`
  // (AKA `ExpoImageBackground`) `expo-image` is one of the buggiest pieces of
  // software I've used in my life, though it comes with more features than
  // vanilla React Native.
  const ImageBackground_ = useMemo(
    () => forceExpoImage ? ExpoImageBackground : ImageBackground,
    [forceExpoImage]
  );

  return (
    <ImageBackground_
      source={uri && { uri: uri }}
      placeholder={photoBlurhash && { blurhash: photoBlurhash }}
      transition={transition}
      style={{
          width: '100%',
          aspectRatio: 1,
          backgroundColor: photoUuid ? undefined : appTheme.avatarBackgroundColor,
          ...noSelect,
      }}
      contentFit="cover"
      placeholderContentFit="cover"
      onLoad={onLoad}
      recyclingKey={photoUuid}
    >
      <LinearGradient
        colors={showGradient ? [
          'transparent',
          'rgba(0, 0, 0, 0.72)',
        ] : [
          'transparent',
          'transparent',
        ]}
        locations={[
          0.45,
          1.0,
        ]}
        style={{
          height: '100%',
          justifyContent: 'center',
          alignItems: 'center',
          ...noSelect,
        }}
        dither={false}
      >
        {photoUuid === null && photoBlurhash === null &&
          <Ionicons
            style={{ fontSize: 100, color: appTheme.avatarColor }}
            name={'person'}
          />
        }
      </LinearGradient>
    </ImageBackground_>
  );
};

const PhotoOrSkeleton = memo(PhotoOrSkeleton_);

const ProfileCard = ({
  item,
  numColumns,
  cardWidth,
  surfaceColor,
  index = 0,
}: {
  item: PageItem,
  numColumns: number,
  cardWidth: number,
  surfaceColor?: string,
  index?: number,
}) => {
  const {
    name: name,
    age: age,
    match_percentage: matchPercentage,
    profile_photo_uuid: photoUuid,
    profile_photo_blurhash: photoBlurhash,
    prospect_uuid: personUuid,
    url_slug: urlSlug,
    person_messaged_prospect: personMessagedProspect,
    prospect_messaged_person: prospectMessagedPerson,
    verified: verified,
    verification_required_to_view: verificationRequired,
  } = item;

  const { appTheme } = useAppTheme();

  const { isSkipped, wasPostSkipFiredInThisSession } = useSkipped(personUuid);

  const { status: onlineStatus } = useOnline(personUuid);

  const { hovered, hoverProps } = useHover();
  const enterOpacity = useSharedValue(0);
  const enterY = useSharedValue(16);
  const pressScale = useSharedValue(1);
  const photoScale = useSharedValue(1);

  useEffect(() => {
    const delayMs = Math.min(index, 8) * 45;
    const timing = { duration: 360, easing: Easing.out(Easing.cubic) };
    enterOpacity.set(withDelay(delayMs, withTiming(1, timing)));
    enterY.set(withDelay(delayMs, withTiming(0, timing)));
  }, [index, enterOpacity, enterY]);

  useEffect(() => {
    photoScale.set(withTiming(hovered ? 1.05 : 1, { duration: 240 }));
  }, [hovered, photoScale]);

  const cardAnimStyle = useAnimatedStyle(() => ({
    opacity: enterOpacity.value,
    transform: [{ translateY: enterY.value }, { scale: pressScale.value }],
  }));

  const photoAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: photoScale.value }],
  }));

  const [
    personMessagedProspectState,
    setPersonMessagedProspectState,
  ] = useState(personMessagedProspect);
  const [
    prospectMessagedPersonState,
    setProspectMessagedPersonState,
  ] = useState(prospectMessagedPerson);

  const profileLink = useProfileLink(
    urlSlug, photoBlurhash, verificationRequired);

  const onMessageFrom = useCallback(
    () => {
      setProspectMessagedPersonState(true);
      // eslint-disable-next-line react-hooks/immutability
      item.prospect_messaged_person = true;
    },
    [setProspectMessagedPersonState, item]
  );

  const onMessageTo = useCallback(
    () => {
      setPersonMessagedProspectState(true);
      // eslint-disable-next-line react-hooks/immutability
      item.person_messaged_prospect = true;
    },
    [setPersonMessagedProspectState, item]
  );

  useEffect(
    () => listen(`message-from-${personUuid}`, onMessageFrom),
    [personUuid, onMessageFrom]
  );

  useEffect(
    () => listen(`message-to-${personUuid}`, onMessageTo),
    [personUuid, onMessageTo]
  );

  const roundedMatch = Math.round(matchPercentage);
  const isHighMatch = roundedMatch >= 75;
  const showChatPill =
    onlineStatus === 'offline' &&
    (prospectMessagedPersonState || personMessagedProspectState);

  return (
    <Animated.View
      style={[
        {
          flex: 1 / numColumns,
          aspectRatio: 1,
        },
        cardAnimStyle,
      ]}
    >
      <Pressable
        style={{
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          borderRadius: 18,
          borderWidth: 1,
          borderColor: appTheme.interactiveBorderColor,
          backgroundColor: appTheme.avatarBackgroundColor,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 12,
          elevation: 3,
        }}
        onPressIn={() => pressScale.set(withSpring(0.96, { damping: 18, stiffness: 320 }))}
        onPressOut={() => pressScale.set(withSpring(1, { damping: 16, stiffness: 280 }))}
        {...hoverProps}
        {...profileLink}
      >
        <View
          style={{
            width: '100%',
            height: '100%',
            overflow: 'hidden',
          }}
        >
          <Animated.View style={[{ width: '100%', height: '100%' }, photoAnimStyle]}>
            <PhotoOrSkeleton
              resolution={450}
              photoUuid={photoUuid}
              photoBlurhash={photoBlurhash}
            />
          </Animated.View>
          <View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                top: 10,
                left: 10,
                paddingHorizontal: 9,
                paddingVertical: 4,
                borderRadius: 999,
                backgroundColor: isHighMatch
                  ? 'rgba(225, 29, 116, 0.90)'
                  : 'rgba(15, 23, 42, 0.62)',
                borderWidth: 1,
                borderColor: 'rgba(255, 255, 255, 0.24)',
              },
              Platform.OS === 'web'
                ? ({ backdropFilter: 'blur(8px)' } as ViewStyle)
                : undefined,
            ]}
          >
            <DefaultText
              style={{
                fontSize: sizeForCardWidth(cardWidth, 10, 12),
                fontWeight: '700',
                color: '#ffffff',
              }}
            >
              {roundedMatch}% Match
            </DefaultText>
          </View>
          <UserDetails
            name={name}
            age={age}
            verified={verified}
            cardWidth={cardWidth}
          />
          {showChatPill &&
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                bottom: 10,
                right: 10,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 3,
                paddingHorizontal: 6,
                paddingVertical: 3,
                borderRadius: 999,
                backgroundColor: 'rgba(0, 0, 0, 0.45)',
              }}
            >
              {prospectMessagedPersonState &&
                <Ionicons
                  style={{ fontSize: 13, color: 'white' }}
                  name="chatbubble"
                />
              }
              {personMessagedProspectState &&
                <View style={{ transform: [{ scaleX: -1 }] }}>
                  <Ionicons
                    style={{ fontSize: 13, color: 'white' }}
                    name="chatbubble"
                  />
                </View>
              }
            </View>
          }
        </View>
        <OnlineIndicator
          personUuid={personUuid}
          size={18}
          borderWidth={3}
          ringColor={surfaceColor ?? appTheme.primaryColor}
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
          }}
        />
        {isSkipped && wasPostSkipFiredInThisSession &&
          <View
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: appTheme.primaryColor,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <X
              stroke="#e11d74"
              strokeWidth={3}
              height={48}
              width={48}
            />
          </View>
        }
        {verificationRequired &&
          <View
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <View role="img" aria-label="Locked">
              <FontAwesomeIcon
                icon={faLock}
                size={sizeForCardWidth(cardWidth, 18, 30)}
                style={{color: 'white'}}
              />
            </View>
            <DefaultText
              style={{
                color: 'white',
                fontWeight: '900',
                fontSize: sizeForCardWidth(cardWidth, 14, 22),
                textAlign: 'center',
                padding: sizeForCardWidth(cardWidth, 4, 10),
              }}
            >
              Verification Required
            </DefaultText>
            <DefaultText
              style={{
                fontSize: sizeForCardWidth(cardWidth, 10, 12),
                color: '#fff',
                textAlign: 'center',
                paddingHorizontal: sizeForCardWidth(cardWidth, 4, 10),
              }}
            >
              This person only lets people with
              verified {verificationRequired} see them
            </DefaultText>
          </View>
        }
      </Pressable>
    </Animated.View>
  );
};

const sizeForCardWidth = (cardWidth: number, min: number, max: number) =>
  min + (max - min) * _.clamp((cardWidth - 140) / (180 - 140), 0, 1);

const UserDetails = ({name, age, verified, cardWidth, ...rest}: {
  name: string,
  age: number,
  verified: boolean,
  cardWidth: number,
  containerStyle?: ViewStyle,
}) => {
  const {
    containerStyle,
  } = rest;

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: '100%',
        paddingHorizontal: 12,
        paddingBottom: 11,
        paddingRight: 44,
        ...containerStyle,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          gap: sizeForCardWidth(cardWidth, 5, 7),
          alignItems: 'center',
        }}
      >
        <DefaultText
          numberOfLines={1}
          style={{
            fontSize: sizeForCardWidth(cardWidth, 15, 18),
            fontWeight: '700',
            color: 'white',
            overflow: 'hidden',
            flexShrink: 1,
          }}
        >
          {name}{age && `, ${age}`}
        </DefaultText>
        {verified &&
          <VerificationBadge
            size={sizeForCardWidth(cardWidth, 14, 17)}
          />
        }
      </View>
    </View>
  );
};

export {
  PhotoOrSkeleton,
  ProfileCard,
};
