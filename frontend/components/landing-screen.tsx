import { useEffect, useRef, useState } from 'react';
import {
  Image,
  Linking,
  Platform,
  ScrollView,
  Text,
  View,
  type ImageSourcePropType,
  type ViewStyle,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import Reanimated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Pressable } from './pressable';
import { DefaultText } from './default-text';
import { Logo16 } from './logo';
import { AuthBackdrop, AuthPulseDot, AuthReveal } from './auth-ui';
import { showSignUpFor } from './modal/sign-up-modal';
import { hoverTransition, useHover } from './hover';

const MAYA_PHOTO = require('../assets/landing/maya.jpg') as ImageSourcePropType;
const ELENA_PHOTO = require('../assets/landing/elena.jpg') as ImageSourcePropType;
const NINA_PHOTO = require('../assets/landing/nina.jpg') as ImageSourcePropType;
const AMARA_PHOTO = require('../assets/landing/amara.jpg') as ImageSourcePropType;

const FEATURES = [
  {
    icon: 'sparkles-outline' as const,
    title: 'Personality-First Q&A',
    body: 'Answer quick, playful prompts that calculate transparent compatibility scores — no guesswork.',
  },
  {
    icon: 'chatbubbles-outline' as const,
    title: 'Free Messaging, Always',
    body: 'Send thoughtful intros and reply freely with zero paywalls, coins, or hidden chat unlocks.',
  },
  {
    icon: 'people-outline' as const,
    title: 'Clubs & Shared Vibes',
    body: 'Bond over real passions — from Coffee Nerds and Foodies to Weekend Hikers and Sci-Fi Readers.',
  },
  {
    icon: 'shield-checkmark-outline' as const,
    title: 'Verified & Transparent',
    body: 'Optional AI face, age, and gender checks plus open-source matching so you know what is real.',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Answer quick prompts',
    body: 'Pick the questions that matter to you and build a profile that reflects your personality.',
  },
  {
    num: '02',
    title: 'See your best matches',
    body: 'Browse curated compatibility percentages and join clubs packed with like-minded singles.',
  },
  {
    num: '03',
    title: 'Start a real conversation',
    body: 'Break the ice with a note on their bio or shared Q&A answers — completely free.',
  },
];

const CLUBS = [
  { name: 'Coffee Nerds', icon: 'cafe-outline' as const },
  { name: 'Foodies', icon: 'restaurant-outline' as const },
  { name: 'Weekend Hikers', icon: 'trail-sign-outline' as const },
  { name: 'Sci-Fi Readers', icon: 'planet-outline' as const },
  { name: 'Art & Design', icon: 'color-palette-outline' as const },
  { name: 'Night Owls', icon: 'moon-outline' as const },
];

const MEMBER_NOTES = [
  {
    photo: MAYA_PHOTO,
    name: 'Maya',
    meta: '82% Match · Coffee Nerds',
    quote: '“We matched on almost every values prompt and ended up spending three hours talking over pour-overs.”',
  },
  {
    photo: ELENA_PHOTO,
    name: 'Elena',
    meta: '77% Match · Weekend Hikers',
    quote: '“No awkward swiping marathons. Seeing why we matched gave me an instant conversation starter.”',
  },
  {
    photo: AMARA_PHOTO,
    name: 'Amara',
    meta: '76% Match · Foodies',
    quote: '“Clubs made the app feel warm and human from day one — like meeting friends before the first date.”',
  },
];

const FOOTER_LINKS = [
  { label: 'Terms', url: 'https://duolicious.app/terms' },
  { label: 'Privacy', url: 'https://duolicious.app/privacy' },
  { label: 'Guidelines', url: 'https://duolicious.app/guidelines' },
  { label: 'FAQ', url: 'https://duolicious.app/faq' },
  { label: 'GitHub', url: 'https://github.com/duolicious/duolicious' },
];

const LandingPillButton = ({
  label,
  variant = 'primary',
  onPress,
  size = 'md',
}: {
  label: string,
  variant?: 'primary' | 'white' | 'glass' | 'ghost',
  onPress: () => void,
  size?: 'sm' | 'md',
}) => {
  const { hovered, hoverProps } = useHover();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isSmall = size === 'sm';
  const bg = variant === 'primary'
    ? (hovered ? '#be125f' : '#e11d74')
    : variant === 'white'
    ? (hovered ? '#fff5f9' : '#ffffff')
    : variant === 'glass'
    ? (hovered ? 'rgba(255, 255, 255, 0.28)' : 'rgba(255, 255, 255, 0.18)')
    : (hovered ? '#fce7f3' : 'transparent');

  const color = variant === 'primary'
    ? '#ffffff'
    : variant === 'white'
    ? '#be125f'
    : variant === 'glass'
    ? '#ffffff'
    : '#334155';

  const borderColor = variant === 'glass'
    ? 'rgba(255, 255, 255, 0.42)'
    : variant === 'ghost'
    ? '#e2e8f0'
    : 'transparent';

  return (
    <Pressable
      role="button"
      onPress={onPress}
      onPressIn={() => scale.set(withSpring(0.95, { damping: 18, stiffness: 360 }))}
      onPressOut={() => scale.set(withSpring(1, { damping: 16, stiffness: 300 }))}
      style={{ borderRadius: 999 }}
      {...hoverProps}
    >
      <Reanimated.View
        style={[
          {
            borderRadius: 999,
            backgroundColor: bg,
            borderWidth: variant === 'glass' || variant === 'ghost' ? 1 : 0,
            borderColor,
            paddingHorizontal: isSmall ? 18 : 28,
            paddingVertical: isSmall ? 9 : 14,
            alignItems: 'center',
            justifyContent: 'center',
            ...(variant === 'primary' || variant === 'white'
              ? {
                  shadowColor: '#4c0519',
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: variant === 'white' ? 0.2 : 0.18,
                  shadowRadius: 14,
                  elevation: 4,
                }
              : undefined),
          },
          hoverTransition(['backgroundColor']),
          animStyle,
        ]}
      >
        <DefaultText
          style={{
            color,
            fontSize: isSmall ? 14 : 16,
            fontWeight: '700',
          }}
        >
          {label}
        </DefaultText>
      </Reanimated.View>
    </Pressable>
  );
};

const FloatingMatchCard = ({
  photo,
  name,
  age,
  match,
  city,
  style,
  driftY,
  durationMs,
}: {
  photo: ImageSourcePropType,
  name: string,
  age: number,
  match: string,
  city: string,
  style?: ViewStyle,
  driftY: number,
  durationMs: number,
}) => {
  const ty = useSharedValue(0);

  useEffect(() => {
    const easing = Easing.inOut(Easing.sin);
    ty.set(withRepeat(
      withSequence(
        withTiming(driftY, { duration: durationMs, easing }),
        withTiming(0, { duration: durationMs, easing }),
      ),
      -1,
      false,
    ));
  }, [driftY, durationMs, ty]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: ty.value }],
  }));

  return (
    <Reanimated.View
      style={[
        {
          position: 'absolute',
          borderRadius: 24,
          overflow: 'hidden',
          backgroundColor: '#1f1620',
          borderWidth: 2,
          borderColor: 'rgba(255, 255, 255, 0.72)',
          shadowColor: '#4c0519',
          shadowOffset: { width: 0, height: 18 },
          shadowOpacity: 0.32,
          shadowRadius: 28,
          elevation: 10,
        },
        style,
        animStyle,
      ]}
    >
      <Image
        source={photo}
        resizeMode="cover"
        style={{ width: '100%', height: '100%' }}
      />
      <LinearGradient
        colors={['rgba(0,0,0,0)', 'rgba(15,23,42,0.82)']}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '46%',
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: 10,
          left: 10,
          paddingHorizontal: 9,
          paddingVertical: 4,
          borderRadius: 999,
          backgroundColor: '#e11d74',
        }}
      >
        <DefaultText style={{ color: '#ffffff', fontSize: 11, fontWeight: '800' }}>
          {match}
        </DefaultText>
      </View>
      <View style={{ position: 'absolute', left: 12, right: 12, bottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <DefaultText style={{ color: '#ffffff', fontSize: 16, fontWeight: '800' }}>
            {name}, {age}
          </DefaultText>
          <Ionicons name="checkmark-circle" size={16} color="#38bdf8" />
        </View>
        <DefaultText style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12 }}>
          {city}
        </DefaultText>
      </View>
    </Reanimated.View>
  );
};

const HeroCollage = ({ compact }: { compact: boolean }) => (
  <View
    style={{
      width: compact ? 320 : 410,
      height: compact ? 320 : 400,
      alignSelf: 'center',
      position: 'relative',
    }}
  >
    <FloatingMatchCard
      photo={ELENA_PHOTO}
      name="Elena"
      age={41}
      match="77%"
      city="New York"
      driftY={-10}
      durationMs={3900}
      style={{
        width: compact ? 148 : 190,
        height: compact ? 196 : 252,
        top: compact ? 38 : 48,
        left: compact ? 0 : 8,
        transform: [{ rotate: '-8deg' }],
      }}
    />
    <FloatingMatchCard
      photo={AMARA_PHOTO}
      name="Amara"
      age={39}
      match="76%"
      city="Philadelphia"
      driftY={9}
      durationMs={4300}
      style={{
        width: compact ? 148 : 190,
        height: compact ? 196 : 252,
        top: compact ? 42 : 52,
        right: compact ? 0 : 8,
        transform: [{ rotate: '8deg' }],
      }}
    />
    <FloatingMatchCard
      photo={NINA_PHOTO}
      name="Nina"
      age={42}
      match="82% Match"
      city="San Francisco"
      driftY={-8}
      durationMs={3400}
      style={{
        width: compact ? 182 : 226,
        height: compact ? 242 : 302,
        top: compact ? 16 : 20,
        left: compact ? 69 : 92,
      }}
    />
    <AuthReveal
      delayMs={260}
      offsetY={16}
      style={{
        position: 'absolute',
        bottom: compact ? 22 : 30,
        alignSelf: 'center',
        left: compact ? 48 : 88,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          paddingVertical: 10,
          paddingHorizontal: 16,
          borderRadius: 999,
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          shadowColor: '#4c0519',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.24,
          shadowRadius: 20,
          elevation: 8,
        }}
      >
        <Ionicons name="heart" size={16} color="#e11d74" />
        <DefaultText style={{ color: '#0f172a', fontSize: 13, fontWeight: '700' }}>
          It’s a match! · 82%
        </DefaultText>
      </View>
    </AuthReveal>
  </View>
);

const LandingScreen = ({ numActiveUsers }: { numActiveUsers?: number }) => {
  const { width } = useWindowDimensions();
  const isWide = width >= 920;
  const isTablet = width >= 680;
  const scrollRef = useRef<ScrollView>(null);
  const [sectionOffsets, setSectionOffsets] = useState<Record<string, number>>({});

  const registerSection = (key: string) => (y: number) => {
    setSectionOffsets((prev) => (prev[key] === y ? prev : { ...prev, [key]: y }));
  };

  const scrollToSection = (key: string) => {
    const y = sectionOffsets[key];
    if (y !== undefined) {
      scrollRef.current?.scrollTo({ y: Math.max(0, y - 76), animated: true });
    }
  };

  const openJoin = () => showSignUpFor('join');
  const openSignIn = () => showSignUpFor('signIn');

  const memberLabel = numActiveUsers && numActiveUsers > 0
    ? `${numActiveUsers.toLocaleString()} active members · Free forever`
    : 'Free forever · Personality-first dating';

  return (
    <View style={{ flex: 1, backgroundColor: '#fff5f9' }}>
      {/* Sticky Frosted Marketing Header (Zero App Nav) */}
      <View
        style={[
          {
            height: 68,
            width: '100%',
            backgroundColor: 'rgba(255, 255, 255, 0.92)',
            borderBottomWidth: 1,
            borderBottomColor: '#f3d6e4',
            zIndex: 50,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: isTablet ? 28 : 16,
          },
          Platform.OS === 'web'
            ? ({ backdropFilter: 'blur(16px)' } as ViewStyle)
            : undefined,
        ]}
      >
        <View
          style={{
            width: '100%',
            maxWidth: 1120,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Logo16 size={30} color="#e11d74" rectSize={0.3} />
            <Text
              selectable={false}
              style={{
                fontFamily: 'TruenoBold',
                fontSize: 21,
                letterSpacing: -0.4,
                color: '#be125f',
              }}
            >
              Amoura
            </Text>
          </View>
          {isTablet && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 26 }}>
              {[
                { key: 'features', label: 'Features' },
                { key: 'how', label: 'How it works' },
                { key: 'clubs', label: 'Clubs' },
              ].map((item) => (
                <Pressable
                  key={item.key}
                  role="button"
                  onPress={() => scrollToSection(item.key)}
                >
                  <DefaultText style={{ color: '#475569', fontSize: 14, fontWeight: '600' }}>
                    {item.label}
                  </DefaultText>
                </Pressable>
              ))}
            </View>
          )}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <LandingPillButton label="Sign in" variant="ghost" size="sm" onPress={openSignIn} />
            <LandingPillButton label="Join free" variant="primary" size="sm" onPress={openJoin} />
          </View>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 0 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Banner */}
        <AuthBackdrop fitContent style={{ width: '100%' }}>
          <View
            style={{
              width: '100%',
              maxWidth: 1120,
              alignSelf: 'center',
              paddingHorizontal: isTablet ? 28 : 20,
              paddingTop: isWide ? 64 : 40,
              paddingBottom: isWide ? 68 : 44,
              flexDirection: isWide ? 'row' : 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: isWide ? 40 : 34,
            }}
          >
            <View
              style={{
                flex: isWide ? 1 : undefined,
                width: isWide ? undefined : '100%',
                alignItems: isWide ? 'flex-start' : 'center',
              }}
            >
              <AuthReveal delayMs={0} offsetY={-8}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    paddingVertical: 7,
                    paddingHorizontal: 14,
                    borderRadius: 999,
                    backgroundColor: 'rgba(255, 255, 255, 0.18)',
                    borderWidth: 1,
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                    marginBottom: 20,
                  }}
                >
                  <AuthPulseDot />
                  <DefaultText style={{ color: '#ffffff', fontSize: 12.5, fontWeight: '600' }}>
                    {memberLabel}
                  </DefaultText>
                </View>
              </AuthReveal>
              <AuthReveal delayMs={80}>
                <DefaultText
                  style={{
                    color: '#ffffff',
                    fontSize: isWide ? 48 : 34,
                    lineHeight: isWide ? 54 : 40,
                    letterSpacing: -1,
                    fontWeight: '900',
                    textAlign: isWide ? 'left' : 'center',
                    maxWidth: 520,
                  }}
                >
                  Meet someone who actually gets you.
                </DefaultText>
              </AuthReveal>
              <AuthReveal delayMs={140}>
                <DefaultText
                  style={{
                    marginTop: 16,
                    color: 'rgba(255, 255, 255, 0.92)',
                    fontSize: isWide ? 18 : 16,
                    lineHeight: isWide ? 27 : 24,
                    textAlign: isWide ? 'left' : 'center',
                    maxWidth: 460,
                  }}
                >
                  Skip endless swiping. Match over shared values, playful Q&A,
                  and cozy interest clubs — with free messaging always.
                </DefaultText>
              </AuthReveal>
              <AuthReveal delayMs={200}>
                <View
                  style={{
                    marginTop: 26,
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    justifyContent: isWide ? 'flex-start' : 'center',
                    gap: 12,
                  }}
                >
                  <LandingPillButton label="Join free" variant="white" onPress={openJoin} />
                  <LandingPillButton label="Sign in" variant="glass" onPress={openSignIn} />
                </View>
              </AuthReveal>
              <AuthReveal delayMs={260}>
                <DefaultText
                  style={{
                    marginTop: 18,
                    color: 'rgba(255, 255, 255, 0.8)',
                    fontSize: 12.5,
                    textAlign: isWide ? 'left' : 'center',
                  }}
                >
                  Free messaging · AI face verification · Open source
                </DefaultText>
              </AuthReveal>
            </View>
            <AuthReveal delayMs={160} offsetY={24}>
              <HeroCollage compact={!isWide} />
            </AuthReveal>
          </View>
        </AuthBackdrop>

        {/* Feature Bento Grid */}
        <View
          onLayout={(e) => registerSection('features')(e.nativeEvent.layout.y)}
          style={{
            width: '100%',
            maxWidth: 1120,
            alignSelf: 'center',
            paddingHorizontal: isTablet ? 28 : 20,
            paddingTop: 64,
            paddingBottom: 24,
          }}
        >
          <AuthReveal>
            <DefaultText
              style={{
                color: '#e11d74',
                fontSize: 12,
                fontWeight: '800',
                letterSpacing: 1,
                textTransform: 'uppercase',
                textAlign: 'center',
              }}
            >
              Why Amoura
            </DefaultText>
            <DefaultText
              style={{
                marginTop: 8,
                color: '#0f172a',
                fontSize: isTablet ? 34 : 26,
                letterSpacing: -0.6,
                fontWeight: '900',
                textAlign: 'center',
              }}
            >
              Built for real sparks, not doom-scrolling
            </DefaultText>
          </AuthReveal>
          <View
            style={{
              marginTop: 32,
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            {FEATURES.map((feat, i) => (
              <AuthReveal
                key={feat.title}
                delayMs={i * 70}
                style={{
                  width: isTablet ? '48.5%' : '100%',
                  flexGrow: 1,
                }}
              >
                <View
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: 24,
                    padding: 24,
                    borderWidth: 1,
                    borderColor: '#f3d6e4',
                    shadowColor: '#831843',
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: 0.06,
                    shadowRadius: 20,
                    elevation: 2,
                    height: '100%',
                  }}
                >
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 16,
                      backgroundColor: '#fce7f3',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 16,
                    }}
                  >
                    <Ionicons name={feat.icon} size={24} color="#e11d74" />
                  </View>
                  <DefaultText style={{ color: '#0f172a', fontSize: 18, fontWeight: '800' }}>
                    {feat.title}
                  </DefaultText>
                  <DefaultText
                    style={{
                      marginTop: 8,
                      color: '#475569',
                      fontSize: 14.5,
                      lineHeight: 22,
                    }}
                  >
                    {feat.body}
                  </DefaultText>
                </View>
              </AuthReveal>
            ))}
          </View>
        </View>

        {/* How It Works */}
        <View
          onLayout={(e) => registerSection('how')(e.nativeEvent.layout.y)}
          style={{
            width: '100%',
            maxWidth: 1120,
            alignSelf: 'center',
            paddingHorizontal: isTablet ? 28 : 20,
            paddingTop: 56,
            paddingBottom: 28,
          }}
        >
          <AuthReveal>
            <DefaultText
              style={{
                color: '#0f172a',
                fontSize: isTablet ? 32 : 25,
                letterSpacing: -0.6,
                fontWeight: '900',
                textAlign: 'center',
              }}
            >
              How it works
            </DefaultText>
          </AuthReveal>
          <View
            style={{
              marginTop: 28,
              flexDirection: isTablet ? 'row' : 'column',
              gap: 16,
            }}
          >
            {STEPS.map((step, i) => (
              <AuthReveal
                key={step.num}
                delayMs={i * 90}
                style={{ flex: 1 }}
              >
                <View
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: 24,
                    padding: 24,
                    borderWidth: 1,
                    borderColor: '#f3d6e4',
                    height: '100%',
                  }}
                >
                  <View
                    style={{
                      alignSelf: 'flex-start',
                      paddingHorizontal: 12,
                      paddingVertical: 5,
                      borderRadius: 999,
                      backgroundColor: '#fdf2f8',
                      borderWidth: 1,
                      borderColor: '#fbcfe8',
                      marginBottom: 14,
                    }}
                  >
                    <DefaultText style={{ color: '#be125f', fontSize: 12, fontWeight: '800' }}>
                      STEP {step.num}
                    </DefaultText>
                  </View>
                  <DefaultText style={{ color: '#0f172a', fontSize: 17, fontWeight: '800' }}>
                    {step.title}
                  </DefaultText>
                  <DefaultText
                    style={{
                      marginTop: 8,
                      color: '#475569',
                      fontSize: 14,
                      lineHeight: 21,
                    }}
                  >
                    {step.body}
                  </DefaultText>
                </View>
              </AuthReveal>
            ))}
          </View>
        </View>

        {/* Clubs Promo Banner */}
        <View
          onLayout={(e) => registerSection('clubs')(e.nativeEvent.layout.y)}
          style={{
            width: '100%',
            maxWidth: 1120,
            alignSelf: 'center',
            paddingHorizontal: isTablet ? 28 : 20,
            paddingTop: 32,
            paddingBottom: 24,
          }}
        >
          <AuthReveal>
            <LinearGradient
              colors={['#fce7f3', '#ffffff']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                borderRadius: 28,
                padding: isTablet ? 36 : 24,
                borderWidth: 1,
                borderColor: '#fbcfe8',
                flexDirection: isWide ? 'row' : 'column',
                alignItems: isWide ? 'center' : 'flex-start',
                justifyContent: 'space-between',
                gap: 24,
              }}
            >
              <View style={{ flex: isWide ? 1 : undefined }}>
                <DefaultText
                  style={{
                    color: '#be125f',
                    fontSize: 12,
                    fontWeight: '800',
                    letterSpacing: 1,
                    textTransform: 'uppercase',
                  }}
                >
                  Interest Clubs
                </DefaultText>
                <DefaultText
                  style={{
                    marginTop: 6,
                    color: '#0f172a',
                    fontSize: isTablet ? 28 : 22,
                    letterSpacing: -0.5,
                    fontWeight: '900',
                  }}
                >
                  Find your corner of Amoura
                </DefaultText>
                <DefaultText
                  style={{
                    marginTop: 8,
                    color: '#475569',
                    fontSize: 14.5,
                    lineHeight: 22,
                    maxWidth: 460,
                  }}
                >
                  Jump into cozy communities built around what you already love
                  doing on weekends.
                </DefaultText>
                <View
                  style={{
                    marginTop: 18,
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    gap: 8,
                  }}
                >
                  {CLUBS.map((club) => (
                    <View
                      key={club.name}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 6,
                        paddingHorizontal: 13,
                        paddingVertical: 8,
                        borderRadius: 999,
                        backgroundColor: '#ffffff',
                        borderWidth: 1,
                        borderColor: '#fbcfe8',
                      }}
                    >
                      <Ionicons name={club.icon} size={15} color="#e11d74" />
                      <DefaultText style={{ color: '#0f172a', fontSize: 13, fontWeight: '600' }}>
                        {club.name}
                      </DefaultText>
                    </View>
                  ))}
                </View>
              </View>
              <LandingPillButton label="Join a club" variant="primary" onPress={openJoin} />
            </LinearGradient>
          </AuthReveal>
        </View>

        {/* Illustrative Quote Cards */}
        <View
          style={{
            width: '100%',
            maxWidth: 1120,
            alignSelf: 'center',
            paddingHorizontal: isTablet ? 28 : 20,
            paddingTop: 40,
            paddingBottom: 24,
          }}
        >
          <AuthReveal>
            <DefaultText
              style={{
                color: '#0f172a',
                fontSize: isTablet ? 30 : 24,
                letterSpacing: -0.5,
                fontWeight: '900',
                textAlign: 'center',
              }}
            >
              Stories that started with a prompt
            </DefaultText>
            <DefaultText
              style={{
                marginTop: 6,
                color: '#64748b',
                fontSize: 13,
                textAlign: 'center',
              }}
            >
              Illustrative sample stories from our community
            </DefaultText>
          </AuthReveal>
          <View
            style={{
              marginTop: 26,
              flexDirection: isTablet ? 'row' : 'column',
              gap: 16,
            }}
          >
            {MEMBER_NOTES.map((item, i) => (
              <AuthReveal key={item.name} delayMs={i * 80} style={{ flex: 1 }}>
                <View
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: 22,
                    padding: 22,
                    borderWidth: 1,
                    borderColor: '#f3d6e4',
                    height: '100%',
                    justifyContent: 'space-between',
                    gap: 18,
                  }}
                >
                  <DefaultText style={{ color: '#334155', fontSize: 14.5, lineHeight: 22 }}>
                    {item.quote}
                  </DefaultText>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Image
                      source={item.photo}
                      style={{ width: 42, height: 42, borderRadius: 21 }}
                    />
                    <View style={{ flex: 1 }}>
                      <DefaultText style={{ color: '#0f172a', fontSize: 14, fontWeight: '800' }}>
                        {item.name}
                      </DefaultText>
                      <DefaultText style={{ color: '#be125f', fontSize: 12, fontWeight: '600' }}>
                        {item.meta}
                      </DefaultText>
                    </View>
                  </View>
                </View>
              </AuthReveal>
            ))}
          </View>
        </View>

        {/* Closing CTA Banner */}
        <View
          style={{
            width: '100%',
            maxWidth: 1120,
            alignSelf: 'center',
            paddingHorizontal: isTablet ? 28 : 20,
            paddingTop: 32,
            paddingBottom: 56,
          }}
        >
          <AuthReveal>
            <AuthBackdrop
              fitContent
              style={{
                borderRadius: 28,
                paddingVertical: isTablet ? 52 : 36,
                paddingHorizontal: 24,
                alignItems: 'center',
              }}
            >
              <DefaultText
                style={{
                  color: '#ffffff',
                  fontSize: isTablet ? 34 : 26,
                  letterSpacing: -0.6,
                  fontWeight: '900',
                  textAlign: 'center',
                }}
              >
                Ready to spark something real?
              </DefaultText>
              <DefaultText
                style={{
                  marginTop: 10,
                  color: 'rgba(255, 255, 255, 0.9)',
                  fontSize: 15.5,
                  textAlign: 'center',
                  maxWidth: 460,
                }}
              >
                Create your free account in under a minute and meet matches who
                actually share your mindset.
              </DefaultText>
              <View
                style={{
                  marginTop: 24,
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: 12,
                }}
              >
                <LandingPillButton label="Join free" variant="white" onPress={openJoin} />
                <LandingPillButton label="Sign in" variant="glass" onPress={openSignIn} />
              </View>
            </AuthBackdrop>
          </AuthReveal>
        </View>

        {/* Clean Minimal Footer */}
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: '#f3d6e4',
            backgroundColor: '#ffffff',
            paddingVertical: 28,
            paddingHorizontal: isTablet ? 28 : 20,
          }}
        >
          <View
            style={{
              width: '100%',
              maxWidth: 1120,
              alignSelf: 'center',
              flexDirection: isTablet ? 'row' : 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Logo16 size={24} color="#e11d74" rectSize={0.3} />
              <DefaultText style={{ color: '#0f172a', fontWeight: '800', fontSize: 15 }}>
                Amoura
              </DefaultText>
              <DefaultText style={{ color: '#94a3b8', fontSize: 12.5 }}>
                · Open source dating
              </DefaultText>
            </View>
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 18,
              }}
            >
              {FOOTER_LINKS.map((link) => (
                <Pressable
                  key={link.label}
                  role="link"
                  onPress={() => Linking.openURL(link.url)}
                >
                  <DefaultText style={{ color: '#64748b', fontSize: 13, fontWeight: '600' }}>
                    {link.label}
                  </DefaultText>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export { LandingScreen };
