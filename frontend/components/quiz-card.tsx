import {
  Animated,
  Dimensions,
  View,
  StyleProp,
  TextStyle,
  ViewStyle,
} from 'react-native';
import {
  Ref,
  memo,
  useCallback,
  useState,
} from 'react';
import { StatelessCheckBox } from './check-box';
import { BaseQuizCard, BaseQuizCardRef, Direction } from './base-quiz-card';
import { DefaultText } from './default-text';
import { LinearGradient } from 'expo-linear-gradient';
import X from "react-native-feather/lib/X";
import Check from "react-native-feather/lib/Check";
import FastForward from "react-native-feather/lib/FastForward";
import { Skeleton } from './skeleton';
import {
  nextAnswer,
  setAnswerPublicly,
  toggleAnswer,
  useViewerAnswer,
} from '../api/answer';
import { Logo14 } from './logo';
import { useAppTheme } from '../app-theme/app-theme';
import { ReplyButton } from './reply-button';
import Reanimated from 'react-native-reanimated';
import { AnimatedPressable, hoverColorFor, hoverTransition, useHover } from './hover';
import { formatCount } from '../util/util';
import {
  SearchFilterAnswer,
  setSearchFilterAnswer,
  useSearchFilters,
} from '../events/search-filters';

const cardBorders = {
  borderRadius: 20,
  shadowColor: '#000',
  shadowOffset: {
    width: 0,
    height: 6,
  },
  shadowOpacity: 0.1,
  shadowRadius: 16,
  elevation: 4,
};

const cardPadding = {
  paddingLeft: 12,
  paddingRight: 12,
  paddingTop: 6,
  paddingBottom: 14,
};

const LeftComponent = ({count}: {count: number}) => {
  return (
    <View
      style={{
        position: 'absolute',
        right: 0,
        top: '20%',
        backgroundColor: '#475569',
        paddingTop: 10,
        paddingBottom: 10,
        paddingLeft: 20,
        paddingRight: 20,
        borderRadius: 24,
        alignItems: 'center',
      }}
    >
      <DefaultText
        style={{
          fontSize: 18,
          fontFamily: 'TruenoBold',
          color: 'white',
        }}
      >
        {formatCount(count)} said
      </DefaultText>
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <DefaultText
          style={{
            fontSize: 44,
            fontFamily: 'TruenoBold',
            color: 'white',
          }}
        >
          NO{' '}
        </DefaultText>
        <X
          stroke="white"
          strokeWidth={4}
          width={36}
          height={36}
        />
      </View>
    </View>
  );
};

const RightComponent = ({count}: {count: number}) => {
  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        top: '20%',
        backgroundColor: '#e11d74',
        paddingTop: 10,
        paddingBottom: 10,
        paddingLeft: 20,
        paddingRight: 20,
        borderRadius: 24,
        alignItems: 'center',
      }}
    >
      <DefaultText
        style={{
          fontSize: 18,
          fontFamily: 'TruenoBold',
          color: 'white',
        }}
      >
        {formatCount(count)} said
      </DefaultText>
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <DefaultText style={{
          fontSize: 44,
          fontFamily: 'TruenoBold',
          color: 'white',
        }}>
          YES{' '}
        </DefaultText>
        <Check
          stroke="white"
          strokeWidth={4}
          width={36}
          height={36}
        />
      </View>
    </View>
  );
};

const DownComponent = memo(() => {
  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'flex-start',
      }}
    >
      <View
        style={{
          backgroundColor: '#334155',
          paddingLeft: 20,
          paddingRight: 20,
          paddingVertical: 8,
          alignItems: 'center',
          flexDirection: 'row',
          borderRadius: 999,
        }}
      >
        <DefaultText style={{
          fontSize: 42,
          fontFamily: 'TruenoBold',
          color: 'white',
        }}>
          SKIP{' '}
        </DefaultText>
        <FastForward
          stroke="white"
          strokeWidth={4}
          width={34}
          height={34}
        />
      </View>
    </View>
  );
});

const QuizCard = ({
  children,
  noCount,
  yesCount,
  ...props
}: {
  children: string,
  noCount: number,
  yesCount: number,
  style?: ViewStyle,
  innerStyle?: ViewStyle,
  innerRef?: Ref<BaseQuizCardRef>,
  questionNumber?: number,
  topic?: string,
  answerPubliclyValue?: boolean,
  onChangeAnswerPublicly?: (value: boolean) => void,
  imageBackgroundStyle?: ViewStyle,
  nonInteractiveContainerStyle?: Animated.WithAnimatedObject<ViewStyle>,
  initialPosition?: Direction,
  preventSwipe?: Direction[],
  onSwipe?: (direction: Direction) => void,
  onSwipePrevented?: (direction: Direction) => void,
  onCardLeftScreen?: (direction: Direction) => void,
  'aria-hidden'?: boolean,
}) => {
  const {
    style,
    innerStyle,
    innerRef,
    questionNumber,
    topic,
    answerPubliclyValue = true,
    onChangeAnswerPublicly,
    imageBackgroundStyle,
    nonInteractiveContainerStyle,
    ...rest
  } = props;

  return (
    <BaseQuizCard
      ref={innerRef}
      containerStyle={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        ...style,
      }}
      leftComponent={<LeftComponent count={noCount}/>}
      rightComponent={<RightComponent count={yesCount}/>}
      downComponent={<DownComponent/>}
      swipeThreshold={75}
      {...rest}
    >
      <NonInteractiveQuizCard
        innerStyle={innerStyle}
        questionNumber={questionNumber}
        topic={topic}
        totalAnsweredCount={noCount + yesCount}
        answerPubliclyValue={answerPubliclyValue}
        onChangeAnswerPublicly={onChangeAnswerPublicly}
        imageBackgroundStyle={imageBackgroundStyle}
        containerStyle={nonInteractiveContainerStyle}
        showTutorial={true}
      >
        {children}
      </NonInteractiveQuizCard>
    </BaseQuizCard>
  );
};

const NonInteractiveQuizCard = ({children, ...props}: {
  children: string,
  extraChildren?: React.ReactNode,
  containerStyle?: Animated.WithAnimatedObject<ViewStyle>,
  innerStyle?: ViewStyle,
  fontSize?: number,
  maxFontSize?: number,
  answerPubliclyValue?: boolean,
  onChangeAnswerPublicly?: (value: boolean) => void,
  questionNumber?: number,
  topic?: string,
  totalAnsweredCount?: number,
  imageBackgroundStyle?: ViewStyle,
  showAnswerPubliclyCheckBox?: boolean,
  showTutorial?: boolean,
  onPressReply?: () => void,
}) => {
  const {
    extraChildren,
    containerStyle,
    innerStyle,
    fontSize,
    maxFontSize,
    answerPubliclyValue,
    onChangeAnswerPublicly,
    questionNumber,
    topic,
    totalAnsweredCount,
    imageBackgroundStyle,
    showAnswerPubliclyCheckBox = true,
    showTutorial = false,
    onPressReply,
  } = props;

  const isInteractiveCard = !extraChildren && !onPressReply;

  const { appTheme, appThemeName } = useAppTheme();

  const adjustedFontSize = (() => {
    const defaultFontSize = 26;

    const windowArea =
      Math.min(600, Dimensions.get('window').width) *
      Dimensions.get('window').height;

    // Window scale factor
    const w1 = Math.min(1, windowArea / 502750 + 250 / 2171);

    // Text length scale factor
    const w2 = Math.min(1, - children.length / 1000 + 12 / 10);

    const scaledFontSize = Math.round(defaultFontSize * w1 * w2);

    if (fontSize) {
      return fontSize;
    } else if (maxFontSize === undefined) {
      return scaledFontSize;
    } else if (scaledFontSize > maxFontSize) {
      return maxFontSize;
    } else {
      return scaledFontSize;
    }
  })();

  return (
    <Animated.View
      style={{
        display: 'flex',
        height: '100%',
        width: '100%',
        ...cardPadding,
        backgroundColor: 'transparent',
        ...containerStyle,
      }}
    >
      <View
        style={{
          overflow: 'visible',
          flexGrow: 1,
          backgroundColor: appTheme.quizCardBackgroundColor,
          borderWidth: 1,
          borderColor: appTheme.interactiveBorderColor,
          ...cardBorders,
        }}
      >
        <View
          style={{
            width: '100%',
            height: '100%',
            flexGrow: 1,
            overflow: 'hidden',
            borderRadius: cardBorders.borderRadius - 1,
            ...imageBackgroundStyle,
            ...innerStyle,
          }}
        >
          <LinearGradient
            pointerEvents="none"
            colors={appThemeName === 'dark'
              ? ['rgba(225, 29, 116, 0.14)', 'rgba(225, 29, 116, 0)']
              : ['#fff0f7', 'rgba(255, 240, 247, 0)']}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 110,
            }}
          />
          {isInteractiveCard &&
            <DefaultText
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: 44,
                left: 16,
                fontFamily: 'TruenoBold',
                fontSize: 88,
                lineHeight: 88,
                color: appThemeName === 'dark'
                  ? 'rgba(225, 29, 116, 0.10)'
                  : 'rgba(225, 29, 116, 0.08)',
              }}
            >
              “
            </DefaultText>
          }
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: '100%',
              paddingTop: 16,
              paddingHorizontal: 18,
              alignItems: 'center',
              gap: 10,
            }}
          >
            {questionNumber && topic &&
              <View
                style={{
                  backgroundColor: appThemeName === 'dark'
                    ? 'rgba(225, 29, 116, 0.24)'
                    : 'rgba(225, 29, 116, 0.09)',
                  borderRadius: 999,
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                }}
              >
                <DefaultText
                  style={{
                    color: appTheme.quizCardColor,
                    fontSize: 13,
                    fontWeight: '600',
                  }}
                >
                  Q{questionNumber} · {topic}
                </DefaultText>
              </View>
            }
            {questionNumber && topic &&
              <View
                style={{
                  flexDirection: 'row',
                  gap: 4,
                  alignItems: 'center',
                  opacity: 0.72,
                }}
              >
                <DefaultText
                  style={{
                    fontFamily: 'TruenoBold',
                    fontSize: 13,
                    color: appTheme.quizCardColor,
                  }}
                >
                  Amoura
                </DefaultText>
                <Logo14
                  size={20}
                  color={appTheme.quizCardColor}
                  rectSize={0.3}
                />
              </View>
            }
          </View>
          <View
            style={{
              marginHorizontal: 26,
              marginVertical: 18,
              flexGrow: 1,
              justifyContent: 'center',
              minWidth: 150,
            }}
          >
            <DefaultText
              style={{
                fontSize: adjustedFontSize,
                lineHeight: Math.round(adjustedFontSize * 1.38),
                fontFamily: 'Trueno',
                textAlign: 'center',
                color: appTheme.secondaryColor,
              }}
            >
              {showTutorial && questionNumber === 1 &&
                <DefaultText style={{fontSize: adjustedFontSize * 0.8}}>
                  👋 Welcome to Amoura Q&A, where we pick your brain in the
                  quest to unearth your perfect match! Let's start with an easy
                  one:
                  {'\n\n'}
                </DefaultText>
              }
              {showTutorial && questionNumber === 2 &&
                <DefaultText style={{fontSize: adjustedFontSize * 0.8}}>
                  Best. Answer. Ever! We'll use that to improve your matches
                  here{'\u00A0'}☝️, and when you search{'\u00A0'}🔎.
                  {'\n\n'}
                </DefaultText>
              }
              {showTutorial && questionNumber === 3 &&
                <DefaultText style={{fontSize: adjustedFontSize * 0.8}}>
                  You're on a roll! Next question...
                  {'\n\n'}
                </DefaultText>
              }
              {showTutorial && questionNumber === 4 &&
                <DefaultText style={{fontSize: adjustedFontSize * 0.8}}>
                  Some questions seem pretty silly, but we promise they help us
                  figure out who's right for you. Our smartypants AI told us so.
                  {'\n\n'}
                </DefaultText>
              }
              {showTutorial && questionNumber === 5 &&
                <DefaultText style={{fontSize: adjustedFontSize * 0.8}}>
                  ...But if a question is too silly (or controversial, or you're
                  just on the fence), then you can always skip by swiping down.
                  {'\n\n'}
                </DefaultText>
              }
              {showTutorial && questionNumber === 6 &&
                <DefaultText style={{fontSize: adjustedFontSize * 0.8}}>
                  If you've got an extra-spicy hot take, you can also answer
                  privately. Just uncheck "answer publicly". We'll keep your
                  answer hidden, but still use it to sort the folders from the
                  scrunchers.
                  {'\n\n'}
                </DefaultText>
              }
              {showTutorial && questionNumber === 7 &&
                <DefaultText style={{fontSize: adjustedFontSize * 0.8}}>
                  Looks like you've got the hang of it.  We're gonna zip it and
                  let you find your match{'\u00A0'}💑. Happy swiping!
                  {'\n\n'}
                </DefaultText>
              }
              {children}
              {showTutorial && questionNumber === 1 &&
                <DefaultText style={{fontSize: adjustedFontSize * 0.8}}>
                  {'\n\n'}
                  Drag this card left for "no", or right for "yes"
                </DefaultText>
              }
              {showTutorial && questionNumber === 2 &&
                <DefaultText style={{fontSize: adjustedFontSize * 0.8}}>
                  {'\n\n'}
                  (Left is "no", right is "yes")
                </DefaultText>
              }
              {showTutorial && questionNumber === 3 &&
                <DefaultText style={{fontSize: adjustedFontSize * 0.8}}>
                  {'\n\n'}
                  (As always, 👈 = no, yes = 👉)
                </DefaultText>
              }
            </DefaultText>
          </View>
          {isInteractiveCard &&
            <View
              style={{
                alignItems: 'center',
                gap: 10,
                marginBottom: 10,
              }}
            >
              {totalAnsweredCount !== undefined && totalAnsweredCount > 0 &&
                <View
                  style={{
                    backgroundColor: appThemeName === 'dark'
                      ? 'rgba(255, 255, 255, 0.06)'
                      : 'rgba(225, 29, 116, 0.07)',
                    borderRadius: 999,
                    paddingHorizontal: 12,
                    paddingVertical: 4,
                  }}
                >
                  <DefaultText
                    style={{
                      fontSize: 12,
                      fontWeight: '600',
                      color: appTheme.hintColor,
                    }}
                  >
                    {formatCount(totalAnsweredCount)} answered
                  </DefaultText>
                </View>
              }
              <View
                pointerEvents="none"
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <DefaultText style={{ fontSize: 12, fontWeight: '600', color: appTheme.hintColor }}>
                  ← No
                </DefaultText>
                <DefaultText style={{ fontSize: 12, color: appTheme.hintColor }}>
                  ·
                </DefaultText>
                <DefaultText style={{ fontSize: 12, fontWeight: '600', color: appTheme.hintColor }}>
                  ↓ Skip
                </DefaultText>
                <DefaultText style={{ fontSize: 12, color: appTheme.hintColor }}>
                  ·
                </DefaultText>
                <DefaultText style={{ fontSize: 12, fontWeight: '600', color: appTheme.brandColor }}>
                  Yes →
                </DefaultText>
              </View>
            </View>
          }
          {showAnswerPubliclyCheckBox &&
            <View
              style={{
                alignSelf: 'center',
                borderWidth: 1,
                borderColor: appTheme.interactiveBorderColor,
                backgroundColor: appThemeName === 'dark'
                  ? 'rgba(255, 255, 255, 0.04)'
                  : 'rgba(225, 29, 116, 0.03)',
                borderRadius: 999,
                paddingHorizontal: 14,
                paddingVertical: 6,
                marginBottom: isInteractiveCard ? 18 : 22,
              }}
            >
              <StatelessCheckBox
                value={answerPubliclyValue ?? true}
                labelPosition="left"
                containerStyle={{
                  marginTop: 0,
                  marginBottom: 0,
                  marginRight: 0,
                }}
                onValueChange={onChangeAnswerPublicly ?? (() => {})}
              >
                Answer Publicly
              </StatelessCheckBox>
            </View>
          }
          {extraChildren}
          {onPressReply &&
            <View style={{ paddingRight: 10, paddingBottom: 14 }}>
              <ReplyButton onPress={onPressReply} />
            </View>
          }
        </View>
      </View>
    </Animated.View>
  );
};

// Exported so layouts around AnswerIcons (like the feed's facepile row) can
// size themselves against it
const ANSWER_ICON_SIZE = 26;

const AnswerIcon = ({
  answer,
  selected,
  enabled,
  onPress = undefined
}: {
  answer: string,
  selected: boolean,
  enabled: boolean,
  onPress?: () => void
}) => {
  const { appThemeName, appTheme } = useAppTheme();
  const { hovered, hoverProps } = useHover();
  const isHovered = hovered && enabled && !!onPress;

  const backgroundColor = (() => {
    if (selected === false) return appThemeName === 'dark' ? 'black' : appTheme.primaryColor;
    if (enabled) return '#e11d74';
    return '#f9a8d4';
  })();

  const checkColor = (() => {
    if (selected) return 'white';
    if (enabled) return appThemeName === 'dark' ? 'white' : 'black';
    return '#bcbcbc';
  })();

  const style: ViewStyle = {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
    backgroundColor: isHovered
      ? hoverColorFor(backgroundColor, appTheme)
      : backgroundColor,
    borderColor: selected === false || !enabled ? '#bbb' : 'black',
    borderWidth: 1,
    borderRadius: 999,
    overflow: 'visible',
    width: ANSWER_ICON_SIZE,
    height: ANSWER_ICON_SIZE,
    transform: [{ scale: isHovered ? 1.06 : 1 }],
  };
  const transition = hoverTransition(['backgroundColor', 'transform']);

  const icon = answer === 'yes'
    ? <Check stroke={checkColor} width={18} height={18} />
    : <X stroke={checkColor} width={18} height={18} />;

  if (!onPress) {
    return <Reanimated.View style={[style, transition]}>{icon}</Reanimated.View>;
  }

  return (
    <AnimatedPressable
      style={[style, transition]}
      onPress={onPress}
      {...hoverProps}
      role="button"
      aria-label={answer === 'yes' ? 'Yes' : 'No'}
      aria-pressed={selected}
    >
      {icon}
    </AnimatedPressable>
  );
};

const AnswerIconGroup = ({
  answer,
  enabled,
  onPress = undefined
}: {
  answer: boolean | null,
  enabled: boolean,
  onPress?: (value: boolean) => void,
}) => {
  const onPressYes = useCallback(() => onPress && onPress(true),  [onPress]);
  const onPressNo  = useCallback(() => onPress && onPress(false), [onPress]);

  const readOnlyProps = onPress ? {} : {
    accessible: true,
    role: 'img' as const,
    'aria-label':
      answer === true ? 'Yes' : answer === false ? 'No' : 'Not answered',
  };

  return (
    <View
      {...readOnlyProps}
      style={{
        flexDirection: 'row',
        gap: 15,
      }}
    >
      <AnswerIcon
        answer="no"
        selected={answer === false}
        enabled={enabled}
        onPress={onPress && onPressNo}
      />
      <AnswerIcon
        answer="yes"
        selected={answer === true}
        enabled={enabled}
        onPress={onPress && onPressYes}
      />
    </View>
  );
};

const AnsweredQuizCard = ({
  children,
  questionNumber,
  topic,
  user1,
  answer1,
  user2,
  onPressReply,
}: {
  children: string,
  questionNumber: number
  topic: string,
  user1: string,
  answer1: boolean | null,
  user2: string,
  onPressReply?: () => void,
}) => {
  const viewerAnswer = useViewerAnswer(questionNumber);

  const textColor = (() => {
    if (viewerAnswer.answer === null)
      return '#666';
    if (answer1 === viewerAnswer.answer) {
      return '#5a5';
    } else {
      return '#e57';
    }
  })();

  const textStyle: StyleProp<TextStyle> = {
    fontWeight: '500',
    color: textColor,
    maxWidth: 120,
  };

  const onPressAnswerIconGroup = useCallback((pressedButton: boolean) => {
    toggleAnswer(questionNumber, pressedButton);
  }, [questionNumber]);

  const onChangeAnswerPublicly = useCallback((public_: boolean) => {
    setAnswerPublicly(questionNumber, public_);
  }, [questionNumber]);

  const extraChildren = (
    <View
      style={{
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        paddingBottom: 20,
        paddingLeft: 20,
        paddingRight: 20,
      }}
    >
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          marginRight: 30,
        }}
      >
        <DefaultText style={textStyle} numberOfLines={1} >
          {user1}
        </DefaultText>
        <DefaultText style={[textStyle, { marginRight: 5 }]}>
          :
        </DefaultText>
        <AnswerIconGroup answer={answer1} enabled={false}/>
      </View>
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
        }}
      >
        <DefaultText style={{ fontWeight: '500', marginRight: 5, color: '#666' }}>
          {user2}:
        </DefaultText>
        <AnswerIconGroup
          answer={viewerAnswer.answer}
          enabled={true}
          onPress={onPressAnswerIconGroup}
        />
      </View>
    </View>
  );

  return (
    <NonInteractiveQuizCard
      answerPubliclyValue={viewerAnswer.public_}
      onChangeAnswerPublicly={onChangeAnswerPublicly}
      questionNumber={questionNumber}
      topic={topic}
      containerStyle={{
        height: undefined,
        width: undefined,
        paddingLeft: 15,
        paddingRight: 15,
      }}
      innerStyle={{
        flexGrow: undefined,
        height: undefined,
        width: '100%',
      }}
      maxFontSize={18}
      extraChildren={extraChildren}
      onPressReply={onPressReply}
    >
      {children}
    </NonInteractiveQuizCard>
  );
};

const SearchQuizCard = ({ item }: { item: SearchFilterAnswer }) => {
  const stored = useSearchFilters()?.answer?.find(
    (a) => a.question_id === item.question_id);

  const [acceptUnanswered, setAcceptUnanswered] = useState(
    item.accept_unanswered);

  const current = stored ?? {
    ...item,
    answer: null,
    accept_unanswered: acceptUnanswered,
  };

  const onPressAnswer = (pressedButton: boolean) => {
    setSearchFilterAnswer({
      ...current,
      answer: nextAnswer(current.answer, pressedButton),
    });
  };

  const onPressCheckBox = (accept_unanswered: boolean) => {
    setAcceptUnanswered(accept_unanswered);
    setSearchFilterAnswer({ ...current, accept_unanswered });
  };

  const extraChildren = (
    <View
      style={{
        width: '100%',
        paddingLeft: 20,
        paddingRight: 20,
      }}
    >
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'space-between',
          flexDirection: 'row',
          flexWrap: 'wrap',
          paddingBottom: 20,
        }}
      >
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
          }}
        >
          <DefaultText
            style={{
              fontWeight: '500',
              color: '#666'
            }}
          >
            Answer: </DefaultText>
          <AnswerIconGroup
            answer={current.answer}
            enabled={true}
            onPress={onPressAnswer}
          />
        </View>
        <StatelessCheckBox
          value={current.accept_unanswered}
          labelPosition="left"
          containerStyle={{
            marginTop: 0,
            marginBottom: 0,
            marginRight: 0,
            marginLeft: 0,
          }}
          onValueChange={onPressCheckBox}
        >
          <DefaultText
            style={{
              fontWeight: '500',
              color: '#666'
            }}
          >
            Accept unanswered
          </DefaultText>
        </StatelessCheckBox>
      </View>
    </View>
  );

  return (
    <NonInteractiveQuizCard
      questionNumber={item.question_id}
      topic={item.topic}
      containerStyle={{
        height: undefined,
        width: undefined,
        paddingLeft: 0,
        paddingRight: 0,
      }}
      innerStyle={{
        flexGrow: undefined,
        height: undefined,
        width: '100%',
      }}
      fontSize={18}
      extraChildren={extraChildren}
      showAnswerPubliclyCheckBox={false}
    >
      {item.question}
    </NonInteractiveQuizCard>
  );
};

const SkeletonQuizCard = (props: {innerStyle?: ViewStyle}) => {
  return (
    <Animated.View
      style={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        ...cardPadding,
        ...props.innerStyle,
      }}
    >
      <Skeleton style={cardBorders} />
    </Animated.View>
  );
};

const NoMoreCards = () => {
  return (
    <View
      style={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        paddingLeft: 10,
        paddingRight: 10,
        paddingTop: 5,
        paddingBottom: 5,
      }}
    >
      <DefaultText
        style={{
          fontFamily: 'TruenoBold',
          fontSize: 22,
          textAlign: 'center',
          padding: '20%',
        }}
      >
        Those are all the questions we’ve got for now
      </DefaultText>
    </View>
  );
};

export {
  ANSWER_ICON_SIZE,
  AnswerIcon,
  AnsweredQuizCard,
  NoMoreCards,
  NonInteractiveQuizCard,
  QuizCard,
  SearchQuizCard,
  SkeletonQuizCard,
}
