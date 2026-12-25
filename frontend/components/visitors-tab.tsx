import {
  Platform,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { Pressable } from './pressable';
import { LogoActivityIndicator } from './logo/logo-activity-indicator';
import { memo, useCallback, useState, useRef } from 'react';
import { DefaultText } from './default-text';
import { TopNavBar } from './top-nav-bar';
import { useScrollbar } from './navigation/scroll-bar-hooks';
import { Avatar } from './avatar';
import { commonStyles } from '../styles';
import { VerificationBadge } from './verification-badge';
import { useFocusEffect } from '@react-navigation/native';
import { useSkipped } from '../hide-and-block/hide-and-block';
import { useAppTheme } from '../app-theme/app-theme';
import { usePressableAnimation } from '../animation/animation';
import { ButtonGroup } from './button-group';
import Animated from 'react-native-reanimated';
import { notify } from '../events/events';
import format from 'date-fns/format'
import isThisYear from 'date-fns/isThisYear'
import isToday from 'date-fns/isToday'
import isYesterday from 'date-fns/isYesterday'
import { ReportModalInitialData } from './modal/report-modal';
import { ReportFlag } from './report-flag';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faGhost } from '@fortawesome/free-solid-svg-icons/faGhost';
import { useTooltip } from './tooltip';
import { happenedInLast7Days } from '../util/util';
import { useProfileLink } from '../navigation/use-profile-link';
import {
  DataItem,
  SectionKey,
  markVisitorChecked,
  markVisitorsChecked,
  suppressYouVisitedReorder,
  useLastVisitedAt,
  useVisitorDataItem,
  useVisitorKeys,
} from '../chat/application-layer/hooks/visitors';

const friendlyTimestamp = (date: Date): string => {
  if (isToday(date)) {
    // Format as 'hh:mm'
    return 'Today, ' + format(date, 'h:mm aaa')
  } else if (isYesterday(date)) {
    // Format as 'hh:mm'
    return 'Yesterday, ' + format(date, 'h:mm aaa')
  } else if (happenedInLast7Days(date)) {
    // Format as 'eeee' (day of the week)
    return format(date, 'eeee, h:mm aaa')
  } else if (isThisYear(date)) {
    // Format as 'd MMM' (date and month)
    return format(date, 'd MMM, h:mm aaa')
  } else {
    // Format as 'd MMM yyyy' (date, month and year)
    return format(date, 'd MMM yyyy, h:mm aaa')
  }
};


const sectionFromKey = (itemKey: string): SectionKey =>
  itemKey.startsWith('you_visited-') ? 'you_visited' : 'visited_you';

const VisitorsItem = ({ itemKey }: { itemKey: string }) => {
  const dataItem = useVisitorDataItem(itemKey);

  if (!dataItem) {
    return null;
  }

  return (
    <VisitorsItemContent dataItem={dataItem} section={sectionFromKey(itemKey)} />
  );
};

const VisitorsItemContent = ({
  dataItem,
  section,
}: {
  dataItem: DataItem;
  section: SectionKey;
}) => {
  const { appTheme, appThemeName } = useAppTheme();

  const { isSkipped } = useSkipped(dataItem.person_uuid);
  const { backgroundStyle, pressProps, hoverProps } = usePressableAnimation();
  const onVisit = useCallback(() => {
    markVisitorChecked(dataItem.person_uuid);

    // Opening a profile straight from the "You Visited" list shouldn't yank it
    // to the top when you navigate back; suppress that one reorder.
    if (section === 'you_visited') {
      suppressYouVisitedReorder(dataItem.person_uuid);
    }
  }, [dataItem.person_uuid, section]);
  const profileLink = useProfileLink(
    dataItem.url_slug,
    dataItem.photo_blurhash,
    dataItem.verification_required_to_view,
    onVisit,
  );
  const { viewRef, props } = useTooltip('You were invisible');

  const onPressReport = useCallback(() => {
    const data: ReportModalInitialData = {
      name: dataItem.name,
      personUuid: dataItem.person_uuid,
      context: 'Visitors',
    };
    notify('open-report-modal', data);
  }, [dataItem.name, dataItem.person_uuid]);

  if (isSkipped) {
    return <></>;
  }

  return (
    <Pressable
      style={styles.pressableStyle}
      {...pressProps}
      {...profileLink}
      {...hoverProps}
    >
      <Animated.View style={[styles.cardBorders, appTheme.card, backgroundStyle]}>
        <Avatar
          size={68}
          percentage={dataItem.match_percentage}
          personUuid={dataItem.person_uuid}
          urlSlug={dataItem.url_slug}
          photoUuid={dataItem.photo_uuid}
          photoBlurhash={dataItem.photo_blurhash}
          verificationRequired={dataItem.verification_required_to_view}
          disableProfileNavigation={true}
        />
        <View style={{ flex: 1, gap: 3, paddingRight: 24 }}>
          <View
            style={{
              width: '100%',
              flexDirection: 'row',
              gap: 5,
              alignItems: 'center',
            }}
          >
            <DefaultText
              style={{
                fontWeight: '700',
                fontSize: 16,
                flexShrink: 1,
              }}
            >
              {dataItem.name}
            </DefaultText>
            {dataItem.is_verified &&
              <VerificationBadge size={15} />
            }
          </View>
          <DefaultText style={{ color: appTheme.hintColor, fontSize: 13 }}>
            {
              [
                dataItem.age,
                dataItem.gender,
              ]
                .filter(Boolean)
                .join(' · ')
            }
          </DefaultText>
          {dataItem.location &&
            <DefaultText
              numberOfLines={1}
              style={{ color: appTheme.hintColor, fontSize: 13 }}
            >
              {dataItem.location}
            </DefaultText>
          }
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              marginTop: 6,
            }}
          >
            <DefaultText
              style={{
                color: appTheme.hintColor,
                fontSize: 12,
                fontWeight: '600',
              }}
            >
              {friendlyTimestamp(new Date(dataItem.time))}
            </DefaultText>
            {dataItem.is_new &&
              <View
                accessible
                role="img"
                aria-label="New"
                style={{
                  backgroundColor: appThemeName === 'dark'
                    ? 'rgba(225, 29, 116, 0.24)'
                    : 'rgba(225, 29, 116, 0.1)',
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 999,
                }}
              >
                <DefaultText
                  style={{
                    color: appTheme.brandColor,
                    fontSize: 11,
                    fontWeight: '700',
                  }}
                >
                  New
                </DefaultText>
              </View>
            }
            {dataItem.was_invisible &&
              <View
                ref={viewRef}
                {...props}
              >
                <FontAwesomeIcon
                  icon={faGhost}
                  size={16}
                  style={{ color: appTheme.brandColor }}
                />
              </View>
            }
          </View>
        </View>
        <ReportFlag
          onPress={onPressReport}
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
          }}
        />
      </Animated.View>
    </Pressable>
  );
};

const VisitorsItemMemo = memo(VisitorsItem);

const RenderItem = ({ item }: { item: string }) => {
  return <VisitorsItemMemo itemKey={item} />
};

const keyExtractor = (id: string) => id;

const VisitorsTab = () => {
  const { appTheme } = useAppTheme();
  const {
    onLayout,
    onContentSizeChange,
    onScroll,
    showsVerticalScrollIndicator,
    observeListRef,
  } = useScrollbar('visitors');

  const [sectionIndex, setSectionIndex] = useState(0);

  const visitedYouKeys = useVisitorKeys('visited_you');
  const youVisitedKeys = useVisitorKeys('you_visited');
  const keys = sectionIndex === 0 ? visitedYouKeys : youVisitedKeys;
  const lastVisitedAt = useLastVisitedAt();
  const lastMarkedCheckAt = useRef<string>(null);

  const maybeMarkVisitorsChecked = useCallback(() => {
    if (!lastVisitedAt) {
      return;
    }

    if (lastVisitedAt === lastMarkedCheckAt.current) {
      return;
    }

    markVisitorsChecked(lastVisitedAt);

    lastMarkedCheckAt.current = lastVisitedAt;
  }, [lastVisitedAt]);

  const focusEffect = useCallback(() => {
    maybeMarkVisitorsChecked();

    return maybeMarkVisitorsChecked
  }, [maybeMarkVisitorsChecked])

  useFocusEffect(focusEffect);

  const emptyText = sectionIndex === 0 ? (
    "Nobody’s visited your profile yet. Try answering more Q&A questions or " +
    "updating your profile"
  ) : (
    "You haven’t visited anybody’s profile recently"
  );

  const endText = sectionIndex === 0 ? (
    "That’s everybody who’s visited you recently"
  ) : (
    "That’s everybody you’ve visited recently"
  );

  return (
    <View style={styles.safeAreaView}>
      <TopNavBar
        style={{
          borderBottomWidth: 1,
          borderBottomColor: appTheme.interactiveBorderColor,
        }}
      >
        <DefaultText
          style={{
            fontWeight: '700',
            fontSize: 19,
          }}
        >
          Visitors
        </DefaultText>
      </TopNavBar>
      {!keys &&
        <View style={{height: '100%', justifyContent: 'center', alignItems: 'center'}}>
          <LogoActivityIndicator size="large" color={appTheme.brandColor} />
        </View>
      }
      {!!keys &&
        <View style={styles.flatListContainer} onLayout={onLayout}>
          <Animated.FlatList<string>
            ref={observeListRef}
            data={keys}
            ListHeaderComponent={
              <ButtonGroup
                buttons={[
                  'Visited You',
                  'You Visited',
                ]}
                selectedIndex={sectionIndex}
                onPress={setSectionIndex}
                containerStyle={{
                  marginTop: 4,
                  marginBottom: 4,
                  marginLeft: 4,
                  marginRight: 4,
                }}
              />
            }
            ListEmptyComponent={
              <DefaultText style={styles.emptyText}>
                {emptyText}
              </DefaultText>
            }
            ListFooterComponent={
              keys.length > 0 ?
                <DefaultText style={styles.endText}>{endText}</DefaultText> :
                null
            }
            renderItem={RenderItem}
            keyExtractor={keyExtractor}
            windowSize={11}
            onContentSizeChange={onContentSizeChange}
            onScroll={onScroll}
            showsVerticalScrollIndicator={showsVerticalScrollIndicator}
            style={listStyle}
            contentContainerStyle={styles.listContentContainerStyle}
          />
        </View>
      }
    </View>
  );
};

const listStyle: ViewStyle & { overflowAnchor?: 'none' } =
  Platform.OS === 'web' ? { overflowAnchor: 'none' } : {};

const styles = StyleSheet.create({
  listContentContainerStyle: {
    paddingTop: 12,
    paddingLeft: 12,
    paddingRight: 12,
    paddingBottom: 24,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
  safeAreaView: {
    flex: 1
  },
  cardBorders: {
    ...commonStyles.cardBorders,
    borderRadius: 20,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 14,
    padding: 14,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  pressableStyle: {
    marginTop: 12,
    width: '100%',
  },
  flatListContainer: {
    flex: 1,
  },
  emptyText: {
    fontFamily: 'Trueno',
    margin: '20%',
    textAlign: 'center',
  },
  endText: {
    fontFamily: 'TruenoBold',
    fontSize: 16,
    textAlign: 'center',
    alignSelf: 'center',
    marginTop: 30,
    marginBottom: 30,
    marginLeft: '15%',
    marginRight: '15%',
  }
});

export {
  VisitorsTab,
};
