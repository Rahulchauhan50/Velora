import { type ReactNode, useEffect } from 'react';
import {
  Platform,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Reanimated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const AUTH_GRADIENT = ['#e11d74', '#c91867', '#9f1253'] as const;

const AmbientOrb = ({
  size,
  color,
  style,
  driftX,
  driftY,
  durationMs,
}: {
  size: number,
  color: string,
  style: ViewStyle,
  driftX: number,
  driftY: number,
  durationMs: number,
}) => {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);

  useEffect(() => {
    const easing = Easing.inOut(Easing.sin);
    tx.set(withRepeat(
      withSequence(
        withTiming(driftX, { duration: durationMs, easing }),
        withTiming(0, { duration: durationMs, easing }),
      ),
      -1,
      false,
    ));
    ty.set(withRepeat(
      withSequence(
        withTiming(driftY, { duration: durationMs + 900, easing }),
        withTiming(0, { duration: durationMs + 900, easing }),
      ),
      -1,
      false,
    ));
  }, [driftX, driftY, durationMs, tx, ty]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
    ],
  }));

  return (
    <Reanimated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        Platform.OS === 'web'
          ? ({ filter: 'blur(48px)' } as ViewStyle)
          : undefined,
        style,
        animStyle,
      ]}
    />
  );
};

const AuthBackdrop = ({
  children,
  style,
  fitContent = false,
}: {
  children?: ReactNode,
  style?: StyleProp<ViewStyle>,
  fitContent?: boolean,
}) => (
  <LinearGradient
    colors={[...AUTH_GRADIENT]}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    style={[
      {
        width: '100%',
        ...(fitContent ? { flexShrink: 0 } : { flex: 1, height: '100%' }),
        backgroundColor: '#c91867',
        overflow: 'hidden',
      },
      style,
    ]}
  >
    <AmbientOrb
      size={280}
      color="rgba(255, 228, 240, 0.16)"
      style={{ top: -90, right: -80 }}
      driftX={-18}
      driftY={22}
      durationMs={6200}
    />
    <AmbientOrb
      size={240}
      color="rgba(251, 207, 232, 0.14)"
      style={{ bottom: -70, left: -85 }}
      driftX={20}
      driftY={-18}
      durationMs={7400}
    />
    <AmbientOrb
      size={160}
      color="rgba(244, 114, 182, 0.2)"
      style={{ top: '40%', left: '55%' }}
      driftX={-14}
      driftY={-16}
      durationMs={5600}
    />
    {children}
  </LinearGradient>
);

const AuthReveal = ({
  delayMs = 0,
  offsetY = 18,
  style,
  children,
}: {
  delayMs?: number,
  offsetY?: number,
  style?: StyleProp<ViewStyle>,
  children: ReactNode,
}) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(offsetY);

  useEffect(() => {
    const timing = { duration: 380, easing: Easing.out(Easing.cubic) };
    opacity.set(withDelay(delayMs, withTiming(1, timing)));
    translateY.set(withDelay(delayMs, withTiming(0, timing)));
  }, [delayMs, opacity, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Reanimated.View style={[style, animStyle]}>
      {children}
    </Reanimated.View>
  );
};

const AuthCard = ({
  variant = 'solid',
  style,
  children,
}: {
  variant?: 'solid' | 'glass',
  style?: StyleProp<ViewStyle>,
  children: ReactNode,
}) => {
  const isGlass = variant === 'glass';

  return (
    <View
      style={[
        isGlass
          ? {
              borderRadius: 28,
              borderWidth: 1,
              borderColor: 'rgba(255, 255, 255, 0.28)',
              backgroundColor: 'rgba(255, 255, 255, 0.14)',
              padding: 20,
              shadowColor: '#4c0519',
              shadowOffset: { width: 0, height: 10 },
              shadowOpacity: 0.2,
              shadowRadius: 24,
              elevation: 6,
            }
          : {
              borderRadius: 26,
              backgroundColor: '#ffffff',
              padding: 22,
              shadowColor: '#4c0519',
              shadowOffset: { width: 0, height: 12 },
              shadowOpacity: 0.18,
              shadowRadius: 26,
              elevation: 8,
            },
        isGlass && Platform.OS === 'web'
          ? ({ backdropFilter: 'blur(18px)' } as ViewStyle)
          : undefined,
        style,
      ]}
    >
      {children}
    </View>
  );
};

const AuthPulseDot = ({ size = 8, color = '#4ade80' }: {
  size?: number,
  color?: string,
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  useEffect(() => {
    const easing = Easing.inOut(Easing.sin);
    scale.set(withRepeat(
      withSequence(
        withTiming(1.35, { duration: 1100, easing }),
        withTiming(1, { duration: 1100, easing }),
      ),
      -1,
      false,
    ));
    opacity.set(withRepeat(
      withSequence(
        withTiming(0.6, { duration: 1100, easing }),
        withTiming(1, { duration: 1100, easing }),
      ),
      -1,
      false,
    ));
  }, [scale, opacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Reanimated.View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        animStyle,
      ]}
    />
  );
};

export {
  AUTH_GRADIENT,
  AuthBackdrop,
  AuthCard,
  AuthPulseDot,
  AuthReveal,
};
