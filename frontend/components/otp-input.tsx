import { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  NativeSyntheticEvent,
  TextInput,
  TextInputKeyPressEventData,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Reanimated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {
  DefaultTextInput,
} from './default-text-input';
import { DefaultText } from './default-text';
import { otpDestination } from '../App';
import { isMobile } from '../util/util';

type Props = {
  codeLength: number,
  submit: () => void,
  onChangeOtp: (string: string) => void,
  isInvalid?: boolean,
};

const clamp = (min: number, max: number) => (x: number) => {
  return Math.min(Math.max(x, min), max);
};

const OtpDigitBox = ({
  digit,
  isFocused,
  isInvalid,
  autoFocus,
  innerRef,
  onFocus,
  onBlur,
  onChangeText,
  onKeyPress,
  onSubmitEditing,
}: {
  digit: string,
  isFocused: boolean,
  isInvalid: boolean,
  autoFocus: boolean,
  innerRef: (e: TextInput | null) => void,
  onFocus: () => void,
  onBlur: () => void,
  onChangeText: (text: string) => void,
  onKeyPress: (e: NativeSyntheticEvent<TextInputKeyPressEventData>) => void,
  onSubmitEditing?: () => void,
}) => {
  const scale = useSharedValue(1);
  const prevDigit = useRef(digit);

  useEffect(() => {
    if (digit && digit !== prevDigit.current) {
      scale.set(withSequence(
        withTiming(1.09, { duration: 90 }),
        withSpring(1, { damping: 14, stiffness: 320 }),
      ));
    }
    prevDigit.current = digit;
  }, [digit, scale]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const borderColor = isInvalid
    ? '#e11d3c'
    : isFocused
    ? '#e11d74'
    : digit
    ? '#f472b6'
    : '#e2e8f0';

  const backgroundColor = isInvalid
    ? '#fff1f2'
    : isFocused
    ? '#fff5f9'
    : digit
    ? '#fdf2f8'
    : '#f8fafc';

  return (
    <Reanimated.View style={animStyle}>
      <DefaultTextInput
        placeholder=""
        autoFocus={autoFocus}
        innerRef={innerRef}
        onFocus={onFocus}
        onBlur={onBlur}
        onChangeText={onChangeText}
        onKeyPress={onKeyPress}
        onSubmitEditing={onSubmitEditing}
        value={digit}
        inputMode="numeric"
        keyboardType="number-pad"
        style={{
          padding: 0,
          width: 44,
          height: 56,
          marginLeft: 0,
          marginRight: 0,
          borderRadius: 14,
          fontSize: 23,
          color: '#0f172a',
          backgroundColor,
          borderColor,
          borderWidth: isFocused ? 2 : 1.5,
          fontFamily: 'MontserratSemiBold',
          textAlign: 'center',
          shadowColor: '#e11d74',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isFocused ? 0.22 : 0,
          shadowRadius: 8,
        }}
      />
    </Reanimated.View>
  );
};

const OtpInput = (props: Props) => {
  type State = StateElement[]
  type StateElement = {
    digit: string,
    isFocused: boolean,
  };

  const isInvalid = props.isInvalid ?? false;
  const [state, setState] = useState<State>(
    Array(props.codeLength).fill(undefined).map(() => ({
      digit: '',
      isFocused: false,
    }))
  );
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const shakeX = useSharedValue(0);

  useEffect(() => {
    if (!isInvalid) return;
    shakeX.set(withSequence(
      withTiming(-10, { duration: 45 }),
      withTiming(10, { duration: 55 }),
      withTiming(-7, { duration: 50 }),
      withTiming(7, { duration: 50 }),
      withTiming(-3, { duration: 45 }),
      withTiming(0, { duration: 45 }),
    ));
  }, [isInvalid, shakeX]);

  const rowAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const copyStateObj = (stateObj: State) => {
    return stateObj.map(digitState => ({...digitState}));
  };

  const setDigit = (i: number, digit: string) => {
    setState(state => {
      const stateCopy = copyStateObj(state);
      stateCopy[i].digit = digit;
      return stateCopy;
    });
  };

  const setIsFocused = (i: number, isFocused: boolean) => {
    setState(state => {
      const stateCopy = copyStateObj(state);
      stateCopy[i].isFocused = isFocused;
      return stateCopy;
    });
  };

  const clampedInputRefsIndex = (x: number) => {
    return clamp(0, inputRefs.current.length - 1)(x);
  };

  const moveFocusToIndex = (i: number) => {
    inputRefs.current[clampedInputRefsIndex(i)]?.focus()
  };

  const onKeyPress = (i: number) => ({nativeEvent: {key: keyValue}}: NativeSyntheticEvent<TextInputKeyPressEventData>) => {
    if (keyValue === 'Backspace' && state[i].digit === '') {
      const clampedI = clampedInputRefsIndex(i - 1);
      setDigit(clampedI, '');
      moveFocusToIndex(clampedI);
    }
  };

  const onChangeText = (i: number) => (changedText: string) => {
    if (/[^0-9]/g.test(changedText)) {
      setState(state => [...state]);
      return;
    }

    // Update fields such that they only ever have one digit
    const stateCopy_ = copyStateObj(state);

    const previousDigit = state[i].digit;

    stateCopy_[i].digit = previousDigit && changedText.length === 2
      ? changedText.replace(previousDigit, '')
      : changedText;

    const inputValues = stateCopy_.map(digitState => digitState.digit);

    const joinedInputValues = inputValues.join('');

    const updatedDigits = Array(props.codeLength).fill('').map((_, i) =>
      joinedInputValues[i] || ''
    );

    const updatedDigitsString = updatedDigits.join('');

    const updatedDigitStates = Array(props.codeLength).fill(undefined).map(
      (_, i) => ({
        digit: updatedDigits[i],
        isFocused: state[i].isFocused,
      })
    );

    setState(updatedDigitStates);

    // Move focus
    moveFocusToIndex(joinedInputValues.length);

    // Provide OTP to callback
    props.onChangeOtp(updatedDigitsString);

    // Submit if the OTP is complete
    if (updatedDigitsString.length === props.codeLength) {
      Keyboard.dismiss();
      props.submit();
    }
  };

  const onFocus = (i: number) => () => {
    setIsFocused(i, true);
  };

  const onBlur = (i: number) => () => {
    setIsFocused(i, false);
  };

  return (
    <View
      style={{
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          paddingVertical: 6,
          paddingHorizontal: 14,
          borderRadius: 999,
          backgroundColor: '#fdf2f8',
          borderWidth: 1,
          borderColor: '#fbcfe8',
          marginBottom: 18,
          maxWidth: '100%',
        }}
      >
        <Ionicons name="mail-outline" size={14} color="#be125f" />
        <DefaultText
          numberOfLines={1}
          style={{
            color: '#be125f',
            fontSize: 13,
            fontWeight: '600',
            flexShrink: 1,
          }}
        >
          Sent to {otpDestination.value}
        </DefaultText>
      </View>
      <Reanimated.View
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          },
          rowAnimStyle,
        ]}
      >
        {state.map((digitState, i) =>
          <OtpDigitBox
            key={i}
            digit={digitState.digit}
            isFocused={digitState.isFocused}
            isInvalid={isInvalid}
            autoFocus={i === 0}
            innerRef={(e: TextInput | null) => { inputRefs.current[i] = e; }}
            onFocus={onFocus(i)}
            onBlur={onBlur(i)}
            onChangeText={onChangeText(i)}
            onKeyPress={onKeyPress(i)}
            onSubmitEditing={isMobile() ? undefined : () => props.submit()}
          />
        )}
      </Reanimated.View>
    </View>
  );
};

export {
  OtpInput,
};
