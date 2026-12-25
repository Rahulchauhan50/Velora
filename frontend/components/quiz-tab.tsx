import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  useRef,
} from 'react';
import {
  ButtonWithCenteredText,
  ButtonWithCenteredTextApi,
} from './button/centered-text';
import { DefaultText } from './default-text';
import { useAppTheme } from '../app-theme/app-theme';
import { ApiInterface, QuizCardStack } from './quiz-card-stack';
import Check from "react-native-feather/lib/Check";
import FastForward from "react-native-feather/lib/FastForward";
import Rewind from "react-native-feather/lib/Rewind";
import X from "react-native-feather/lib/X";

interface UndoNoYesSkipApi {
  setIsUndoEnabled(value: boolean): void
  setIsSwipeEnabled(value: boolean): void
  doYesPressAnimation(): void
  doNoPressAnimation(): void
  doSkipPressAnimation(): void
}

const QuizTab = () => {
  const { appThemeName } = useAppTheme();
  const stackRef = useRef<ApiInterface | undefined>(undefined);

  const inputElementsRef = useRef<UndoNoYesSkipApi | undefined>(undefined);

  const onPressUndo      = () => { stackRef.current?.undo() };
  const onPressNo        = () => { stackRef.current?.no() };
  const onPressYes       = () => { stackRef.current?.yes() };
  const onPressSkip      = () => { stackRef.current?.skip() };

  const onTopCardChanged = () => {
    inputElementsRef.current?.setIsUndoEnabled(
      !!(stackRef.current && stackRef.current.canUndo())
    );

    inputElementsRef.current?.setIsSwipeEnabled(
      !!(stackRef.current && stackRef.current.canSwipe())
    );
  };

  const onSwipe = (direction: string) => {
    if (inputElementsRef.current === undefined) return;
    if (stackRef.current === undefined) return;
    if (!stackRef.current.canSwipe()) return;

    if (direction === 'left' ) inputElementsRef.current.doNoPressAnimation();
    if (direction === 'right') inputElementsRef.current.doYesPressAnimation();
    if (direction === 'down' ) inputElementsRef.current.doSkipPressAnimation();
  };

  return (
    <LinearGradient
      colors={appThemeName === 'dark'
        ? ['#16121a', '#241423', '#1a141f']
        : ['#fff5f9', '#fce7f3', '#fdf2f8']}
      style={styles.safeAreaView}
    >
      <SafeAreaView style={styles.safeAreaView} edges={['top', 'left', 'right']}>
        <View style={styles.safeAreaView}>
          <QuizCardStack
            innerRef={stackRef}
            onTopCardChanged={onTopCardChanged}
            onSwipe={onSwipe}
          />
          <UndoNoYesSkip
            innerRef={inputElementsRef}
            onPressNo={onPressNo}
            onPressYes={onPressYes}
            onPressSkip={onPressSkip}
            onPressUndo={onPressUndo}
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const UndoNoYesSkip = (props: {
  innerRef: React.MutableRefObject<UndoNoYesSkipApi | undefined>,
  onPressUndo: () => void,
  onPressNo: () => void,
  onPressYes: () => void,
  onPressSkip: () => void,
  style?: ViewStyle,
}) => {
  const undoButtonRef = useRef<ButtonWithCenteredTextApi | undefined>(undefined);
  const noButtonRef = useRef<ButtonWithCenteredTextApi | undefined>(undefined);
  const yesButtonRef = useRef<ButtonWithCenteredTextApi | undefined>(undefined);
  const skipButtonRef = useRef<ButtonWithCenteredTextApi | undefined>(undefined);

  const {
    innerRef,
    onPressUndo,
    onPressNo,
    onPressYes,
    onPressSkip,
  } = props;

  class Api implements UndoNoYesSkipApi {
    setIsUndoEnabled(value: boolean) {
      if (undoButtonRef.current) undoButtonRef.current.isEnabled(value);
    }

    setIsSwipeEnabled(value: boolean) {
      if (noButtonRef.current) noButtonRef.current.isEnabled(value);
      if (yesButtonRef.current) yesButtonRef.current.isEnabled(value);
      if (skipButtonRef.current) skipButtonRef.current.isEnabled(value);
    }

    doYesPressAnimation() {
      if (yesButtonRef.current) {
        yesButtonRef.current.doPressAnimation();
      }
    }

    doNoPressAnimation() {
      if (noButtonRef.current) {
        noButtonRef.current.doPressAnimation();
      }
    }

    doSkipPressAnimation() {
      if (skipButtonRef.current) {
        skipButtonRef.current.doPressAnimation();
      }
    }
  };

  const { appTheme, appThemeName } = useAppTheme();

  innerRef.current = new Api();

  const secondaryButtonStyle = {
    width: 48,
    height: 48,
    aspectRatio: 1,
    marginTop: 0,
    marginBottom: 0,
  };

  const primaryButtonStyle = {
    width: 62,
    height: 62,
    aspectRatio: 1,
    marginTop: 0,
    marginBottom: 0,
  };

  const actionItemStyle = {
    alignItems: 'center' as const,
    gap: 5,
    minWidth: 58,
  };

  const secondaryLabelStyle = {
    fontSize: 11,
    fontWeight: '600' as const,
    color: appTheme.hintColor,
  };

  const noColor = '#475569';
  const yesColor = '#e11d74';

  return (
    <View
      pointerEvents="box-none"
      style={{
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
        paddingTop: 6,
        paddingBottom: 14,
        paddingHorizontal: 18,
        alignItems: 'center',
        zIndex: 1000,
        ...props.style,
      }}
    >
      <View
        style={{
          width: '100%',
          maxWidth: 380,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          paddingVertical: 10,
          paddingHorizontal: 12,
          borderRadius: 28,
          backgroundColor: appThemeName === 'dark'
            ? 'rgba(26, 26, 30, 0.94)'
            : 'rgba(255, 255, 255, 0.96)',
          borderWidth: 1,
          borderColor: appTheme.interactiveBorderColor,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: appThemeName === 'dark' ? 0.45 : 0.12,
          shadowRadius: 16,
          elevation: 8,
        }}
      >
        <View style={actionItemStyle}>
          <ButtonWithCenteredText
            innerRef={undoButtonRef}
            accessibilityLabel="Undo"
            containerStyle={secondaryButtonStyle}
            secondary={true}
            onPress={onPressUndo}
            backgroundColor={appTheme.inputColor}
            borderColor={appTheme.interactiveBorderColor}
            borderWidth={1}
            growOnHover={true}
            extraChildren={
              <Rewind
                stroke={appTheme.secondaryColor}
                strokeWidth={2.5}
                height={20}
                width={20}
                style={{ marginLeft: -2 }}
              />
            }
          />
          <DefaultText style={secondaryLabelStyle}>Undo</DefaultText>
        </View>
        <View style={actionItemStyle}>
          <ButtonWithCenteredText
            innerRef={noButtonRef}
            accessibilityLabel="No"
            containerStyle={primaryButtonStyle}
            onPress={onPressNo}
            backgroundColor={noColor}
            borderColor={noColor}
            borderWidth={0}
            growOnHover={true}
            extraChildren={
              <X
                stroke="white"
                strokeWidth={3.5}
                width={28}
                height={28}
              />
            }
          />
          <DefaultText style={{ fontSize: 11, fontWeight: '700', color: noColor }}>
            No
          </DefaultText>
        </View>
        <View style={actionItemStyle}>
          <ButtonWithCenteredText
            innerRef={yesButtonRef}
            accessibilityLabel="Yes"
            containerStyle={primaryButtonStyle}
            onPress={onPressYes}
            backgroundColor={yesColor}
            borderColor={yesColor}
            borderWidth={0}
            growOnHover={true}
            extraChildren={
              <Check
                stroke="white"
                strokeWidth={3.5}
                width={28}
                height={28}
              />
            }
          />
          <DefaultText style={{ fontSize: 11, fontWeight: '700', color: yesColor }}>
            Yes
          </DefaultText>
        </View>
        <View style={actionItemStyle}>
          <ButtonWithCenteredText
            innerRef={skipButtonRef}
            accessibilityLabel="Skip"
            containerStyle={secondaryButtonStyle}
            secondary={true}
            onPress={onPressSkip}
            backgroundColor={appTheme.inputColor}
            borderColor={appTheme.interactiveBorderColor}
            borderWidth={1}
            growOnHover={true}
            extraChildren={
              <FastForward
                stroke={appTheme.secondaryColor}
                strokeWidth={2.5}
                height={20}
                width={20}
                style={{ marginRight: -2 }}
              />
            }
          />
          <DefaultText style={secondaryLabelStyle}>Skip</DefaultText>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  safeAreaView: {
    flex: 1,
    overflow: 'hidden',
  }
});

export {
  QuizTab,
}
