import {
  Linking,
  Platform,
  ScrollView,
  View,
  StyleSheet,
} from 'react-native';
import { LogoActivityIndicator } from './logo/logo-activity-indicator';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  ProfileInfo,
  getProfileInfo,
  patchProfileInfo,
  refreshProfileInfo,
  useProfileInfo,
} from '../events/profile-info';
import {
  NativeStackScreenProps,
  createNativeStackNavigator,
} from '@react-navigation/native-stack';
import {
  CompositeScreenProps,
  NavigationProp,
  ParamListBase,
  useNavigation,
} from '@react-navigation/native';
import type { ProfileParamList, RootParamList } from '../navigation/linking';
import { navigationContainerRef } from '../App';
import { ButtonForOption, ButtonForOptionProps } from './button/option';
import {
  showNotificationOffer,
  useCanOfferNotifications,
} from './modal/notification-offer-modal';
import { RestorePurchasesButton } from './restore-purchases-button';
import { restorePurchases } from '../purchases/purchases';
import { DuoliciousTopNavBar } from './top-nav-bar';
import { OptionScreen } from './option-screen';
import { Title } from './title';
import { DefaultLongTextInput } from './default-long-text-input';
import { DefaultTextInput } from './default-text-input';
import {
  OptionGroup,
  OptionGroupInputs,
  OptionGroupPhotos,
  basicsOptionGroups,
  cancelGoldOptionGroups,
  deactivationOptionGroups,
  deletionOptionGroups,
  generalSettingsOptionGroups,
  getCurrentValue,
  isOptionGroupButtons,
  isOptionGroupCheckChips,
  isOptionGroupSlider,
  isOptionGroupThemePicker,
  notificationSettingsOptionGroups,
  privacySettingsOptionGroups,
  themePickerOptionGroups,
  verificationOptionGroups,
} from '../data/option-groups';
import { Images } from './images/images';
import { DefaultText } from './default-text';
import { LinkText } from './link-text';
import { sessionToken, sessionPersonUuid } from '../kv-storage/session-token';
import { lastPath } from '../kv-storage/last-path';
import { resetUserScopedClientState } from '../navigation/reset-client-state';
import { api, japi, ApiResponse } from '../api/api';
import {
  getSignedInUser,
  setSignedInUser,
  useDerivedSignedInUser,
  useHasGold,
} from '../events/signed-in-user';
import { cmToFeetInchesStr } from '../units/units';
import { photoUri } from '../util/photos';
import * as _ from "lodash";
import { aboutQueue, nameQueue } from '../api/queue';
import {
  connectSpotify,
  disconnectSpotify,
} from '../api/spotify';
import { SpotifyArtists, SpotifyIcon } from './spotify-artists';
import { notify } from '../events/events';
import { ButtonWithCenteredText } from './button/centered-text';
import Ionicons from '@expo/vector-icons/Ionicons';
import { logout } from '../chat/application-layer';
import { DetailedVerificationBadges } from './verification-badge';
import { listenUpdatedVerification } from '../verification/verification';
import { AudioBio } from './audio-bio';
import { useScrollbar } from './navigation/scroll-bar-hooks';
import { WEB_VERSION } from '../env/env';
import { photoQueue } from '../api/queue';
import { showPointOfSale } from './modal/point-of-sale-modal';
import { showFeedbackModal } from './modal/feedback-modal';
import { useAppTheme, useAppThemePreference } from '../app-theme/app-theme';
import { LEGAL_LINKS, RED } from '../constants/constants';
import { faRightFromBracket } from '@fortawesome/free-solid-svg-icons/faRightFromBracket'
import { faDownload } from '@fortawesome/free-solid-svg-icons/faDownload'
import { faComment } from '@fortawesome/free-solid-svg-icons/faComment'
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { INVITE_URL } from '../env/env';
import { Pressable } from './pressable';
import { copyProfileLink, isMobile } from '../util/util';
import { useIsCompactWeb } from './navigation/web-layout';


type ProfileInfoPatchResponse = {
  url_slug?: string
  is_random?: boolean
};

type ExportDataTokenResponse = {
  token?: string
};

const formatHeight = (og: OptionGroup<OptionGroupInputs>): string | undefined => {
  if (!isOptionGroupSlider(og.input)) return '';

  const currentValue = getCurrentValue(og.input);
  const signedInUser = getSignedInUser();

  if (_.isNumber(currentValue)) {
    return signedInUser?.units === 'Imperial' ?
      cmToFeetInchesStr(currentValue) :
      `${currentValue} cm`;
  }
};

const asSettingLabel = (
  value: ReturnType<typeof getCurrentValue>,
): string | undefined => {
  if (Array.isArray(value)) return value.join(', ') || undefined;
  return typeof value === 'string' ? value : undefined;
};

const enqueueAbout = async (about: string, cb: (response: ApiResponse<ProfileInfoPatchResponse>) => void) => {
  aboutQueue.addTask(
    async () => cb(await japi<ProfileInfoPatchResponse>('patch', '/profile-info', { about }))
  );
};

const enqueueName = async (name: string, cb: (response: ApiResponse<ProfileInfoPatchResponse>) => void) => {
  nameQueue.addTask(
    async () => cb(await japi<ProfileInfoPatchResponse>('patch', '/profile-info', { name }))
  );
};

const Stack = createNativeStackNavigator();

const ProfileTab = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="Profile Tab"
        component={ProfileTab_}
        options={{ title: 'Profile' }}
      />
      <Stack.Screen
        name="Profile Option Screen"
        component={OptionScreen}
        options={{ title: 'Settings' }}
      />
    </Stack.Navigator>
  );
};

const Images_ = ({data}: {data: ProfileInfo}) => {
  const input: OptionGroupPhotos = useMemo(() => {
    return {
      photos: {
        submit: async (position, cropperOutput) => {
          const requester = async () => await japi(
            'patch',
            '/profile-info',
            {
              base64_file: {
                position,
                base64: cropperOutput.originalBase64,
                top: cropperOutput.top,
                left: cropperOutput.left,
              },
            },
            {
              timeout: 2 * 60 * 1000, // 2 minutes
              showValidationToast: true,
            }
          );

          const response = await photoQueue.addTask(requester);

          return response.ok;
        },
        delete: async (filename) => (await japi(
          'delete',
          '/profile-info',
          { files: [filename] }
        )).ok,
        getUri: (position: string, resolution: string) => {
          const photoUuid: string | null = (
            data?.photo ?? {})[position] ?? null;

          const extraExts: string[] = (
            data?.photo_extra_exts ?? {})[position] ?? [];

          return photoUri(photoUuid, resolution, extraExts);
        },
        getBlurhash: (position: string) => {
          const photoBlurhash = (data?.photo_blurhash ?? {})[position] ?? null;
          if (photoBlurhash) {
            return photoBlurhash;
          } else {
            return null;
          }
        },
      }
    };
  }, [data]);

  const { appTheme } = useAppTheme();

  return (
    <SectionCard style={{ marginTop: 0 }}>
      <Images input={input} style={{ zIndex: 999 }}/>
      <DefaultText
        style={{
          color: appTheme.hintColor,
          fontSize: 12,
          textAlign: 'center',
          marginTop: 10,
        }}
      >
        Hold and drag photos to reorder
      </DefaultText>
    </SectionCard>
  );
};

type ProfileTabScreenProps = CompositeScreenProps<
  NativeStackScreenProps<ProfileParamList, 'Profile Tab'>,
  NativeStackScreenProps<RootParamList>
>;

const SectionCard = ({
  children,
  style,
}: {
  children: React.ReactNode
  style?: import('react-native').ViewStyle
}) => {
  const { appTheme } = useAppTheme();

  return (
    <View
      style={{
        backgroundColor: appTheme.primaryColor,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: appTheme.interactiveBorderColor,
        padding: 16,
        marginTop: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 2,
        ...style,
      }}
    >
      {children}
    </View>
  );
};

const ProfileTab_ = ({navigation}: ProfileTabScreenProps) => {
  const { appTheme } = useAppTheme();
  const hasGold = useHasGold();
  const data = useProfileInfo();

  useEffect(() => {
    refreshProfileInfo();
  }, [hasGold]);

  const {
    onLayout,
    onContentSizeChange,
    onScroll,
    showsVerticalScrollIndicator,
    observeListRef,
  } = useScrollbar('profile');

  return (
    <View style={styles.safeAreaView}>
      <DuoliciousTopNavBar
        style={{
          borderBottomWidth: 1,
          borderBottomColor: appTheme.interactiveBorderColor,
        }}
      />
      {data &&
        <ScrollView
          ref={observeListRef}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingTop: 14,
            paddingLeft: 12,
            paddingRight: 12,
            paddingBottom: 28,
            maxWidth: 600,
            width: '100%',
            alignSelf: 'center',
          }}
          onLayout={onLayout}
          onContentSizeChange={onContentSizeChange}
          onScroll={onScroll}
          showsVerticalScrollIndicator={showsVerticalScrollIndicator}
        >
          <Images_ data={data}/>
          <Options navigation={navigation} data={data}/>
          <Feedback/>
          <AboutDuolicious/>
        </ScrollView>
      }
      {!data &&
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            flexGrow: 1,
          }}
        >
          <LogoActivityIndicator size="large" color={appTheme.brandColor} />
        </View>
      }
    </View>
  );
};

const DisplayNameAndAboutPerson = ({data}: {data: ProfileInfo}) => {
  const [initialName] = useState<string>(data.name ?? '');
  const name = data.name ?? '';
  const { appTheme } = useAppTheme();

  type State
    = 'unchanged'
    | 'saving...'
    | 'saved'
    | 'error'
    | 'too rude'
    | 'needs gold'
    | 'spam'
    | 'too short'
    | 'too long';

  const [nameState, setNameState] = useState<State>('unchanged');

  const nameSlug = data.url_slug;

  // The slug that needed a random suffix because the name collided.
  // Tracked separately from `nameState` because a successful rename is always
  // `'saved'` (r.ok), so the random case can't be a state of its own.
  const [takenSlug, setTakenSlug] = useState<string | null>(null);

  const [aboutState, setAboutState] = useState<State>('unchanged');

  const errorStates: State[] = [
    'error',
    'too short',
    'too long',
    'too rude',
    'needs gold',
    'spam',
  ];

  const responseHandler =
    (stateSetter: (state: State) => void) =>
    (r: ApiResponse<ProfileInfoPatchResponse>): boolean =>
  {
    if (r.json?.url_slug) {
      setTakenSlug(r.json.is_random ? r.json.url_slug : null);
    }

    if (r.ok && r.validationErrors === null) {
      stateSetter('saved');
      return true;
    } else if (r.validationErrors === null) {
      stateSetter('error');
    } else if (r.validationErrors[0] === 'Too rude') {
      stateSetter('too rude');
    } else if (r.validationErrors[0] === 'Spam') {
      stateSetter('spam');
    } else if (r.text === 'Requires gold') {
      showPointOfSale('display-name');
      stateSetter('needs gold');
    } else {
      stateSetter('error');
    }

    return false;
  };

  const debouncedOnChangeNameText = useMemo(
    () => _.debounce(enqueueName, 1000),
    []
  );

  const debouncedOnChangeAboutText = useMemo(
    () => _.debounce(enqueueAbout, 1000),
    []
  );

  const onChangeNameText = useCallback(async (name: string) => {
    setNameState('saving...');

    const handleResponse = (r: ApiResponse<ProfileInfoPatchResponse>) => {
      if (name.length <  1) { setNameState('too short'); return; }
      if (name.length > 64) { setNameState('too long'); return; }

      if (responseHandler(setNameState)(r)) {
        patchProfileInfo({ name, url_slug: r.json?.url_slug });
        notify<string>('updated-name', name);
      }
    };

    await debouncedOnChangeNameText(name, handleResponse);
  }, []);

  const onChangeAboutText = useCallback(async (about: string) => {
    setAboutState('saving...');

    const handleResponse = responseHandler(setAboutState);

    await debouncedOnChangeAboutText(about, handleResponse);
  }, []);

  return (
    <View>
      <Title style={styles.sectionTitleFirst}>
        Display Name {}
        {nameState !== 'unchanged' &&
          <DefaultText
            style={{
              fontSize: 14,
              fontWeight: (
                errorStates.includes(nameState) ? '700' : '400'),
              color: (
                errorStates.includes(nameState) ? RED : '#777'),
            }}
          >
            ({nameState})
          </DefaultText>
        }
      </Title>
      <DefaultTextInput
        defaultValue={initialName}
        onChangeText={onChangeNameText}
        style={{
          borderWidth: 1,
          borderColor: appTheme.interactiveBorderColor,
          borderRadius: 12,
          marginLeft: 0,
          marginRight: 0,
        }}
      />
      {!!nameSlug &&
        <Pressable role="button" onPress={() => copyProfileLink(nameSlug)}>
          <DefaultText
            style={{
              fontSize: 13,
              color: appTheme.hintColor,
              marginTop: 8,
              textAlign: 'center',
            }}
          >
            {`Changing your display name changes your profile link\xa0–\xa0Your `}
            link is {}
            <DefaultText
              style={{ fontWeight: 700, color: appTheme.brandColor }}
              disableTheme={true}
            >
              {INVITE_URL}/p/{nameSlug}
            </DefaultText>
            {takenSlug === nameSlug && ` (${name} is taken)`}
          </DefaultText>
        </Pressable>
      }

      <Title style={{ marginTop: 20, marginBottom: 8, fontSize: 16 }}>
        About {name} {}
        {aboutState !== 'unchanged' &&
          <DefaultText
            style={{
              fontSize: 14,
              fontWeight: (
                errorStates.includes(aboutState) ? '700' : '400'),
              color: (
                errorStates.includes(aboutState) ? RED : '#777'),
            }}
          >
            ({aboutState})
          </DefaultText>
        }
      </Title>
      <DefaultLongTextInput
        defaultValue={data?.about ?? ''}
        onChangeText={onChangeAboutText}
        numberOfLines={8}
        style={{
          borderWidth: 1,
          borderColor: appTheme.interactiveBorderColor,
          borderRadius: 12,
          height: 180,
        }}
      />
    </View>
  );
};

const MusicHint = ({ children }: { children: string }) => (
  <DefaultText
    style={{
      color: '#999',
      textAlign: 'center',
      marginRight: 10,
      marginLeft: 10,
    }}
  >
    {children}
  </DefaultText>
);

const MusicSection = ({data}: {data: ProfileInfo}) => {
  const [isLoading, setIsLoading] = useState(false);

  const isConnected = data.spotify_connected === true;
  const artists = data.spotify_artists ?? [];

  const toggle = useCallback(async () => {
    setIsLoading(true);
    await (isConnected ? disconnectSpotify() : connectSpotify());
    setIsLoading(false);
  }, [isConnected]);

  return (
    <View>
      {isConnected && artists.length > 0 &&
        <View style={{ marginTop: 5, marginBottom: 5 }}>
          <SpotifyArtists artists={artists}/>
        </View>
      }
      {isConnected && artists.length === 0 &&
        <MusicHint>
          {data.spotify_artists_synced
            ? 'Spotify hasn’t got enough listening history to pick your top artists yet'
            : 'Your top Spotify artists will show up here once we’ve fetched them'}
        </MusicHint>
      }
      <ButtonWithCenteredText
        onPress={toggle}
        loading={isLoading}
        icon={<SpotifyIcon size={22} color="white"/>}
      >
        {isConnected ? 'Disconnect Spotify' : 'Connect Spotify'}
      </ButtonWithCenteredText>
      {!isConnected &&
        <MusicHint>Show your top Spotify artists on your profile</MusicHint>
      }
    </View>
  );
};

const optionGroupToDataKey = (og: OptionGroup<OptionGroupInputs>) =>
  og.title.toLowerCase().replaceAll(' ', '_');

const OptionButton = (props: ButtonForOptionProps) => {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();

  return <ButtonForOption
    navigation={navigation}
    navigationScreen="Profile Option Screen"
    {...props}
  />;
};

const PushNotificationsIcon = ({ color = 'black' }: { color?: string }) =>
  <Ionicons style={{ fontSize: 16, color }} name="notifications" />;

const offerPushNotifications = () => showNotificationOffer({
  title: 'Know when someone messages you',
  message: 'Messages can arrive at any time.',
});

const Options = ({ navigation, data }: {
  navigation: ProfileTabScreenProps['navigation'],
  data: ProfileInfo,
}) => {
  const [isLoadingSignOut, setIsLoadingSignOut] = useState(false);
  const [dataExportStatus, setDataExportStatus] = useState<
    'error' | 'loading' | 'ok'
  >('ok');
  const units = useDerivedSignedInUser((signedInUser) => signedInUser?.units);
  const appThemePreference = useAppThemePreference();

  const withCurrent = (
    og: OptionGroup<OptionGroupInputs>,
  ): OptionGroup<OptionGroupInputs> => {
    if (isOptionGroupThemePicker(og.input)) {
      return _.merge({}, og, { input: { themePicker: {
        currentTitleColor: data?.theme?.title_color,
        currentBodyColor: data?.theme?.body_color,
        currentBackgroundColor: data?.theme?.background_color,
      } } });
    }
    if (og.title === 'Dark Mode' && isOptionGroupButtons(og.input)) {
      return _.merge({}, og, { input: { buttons: {
        currentValue: {
          dark: 'On',
          light: 'Off',
          system: 'Same as device',
        }[appThemePreference],
      } } });
    }
    if (og.title === 'Height' && isOptionGroupSlider(og.input)) {
      const isImperial = units === 'Imperial';
      return _.merge({}, og, { input: { slider: {
        currentValue: data?.height,
        unitsLabel: isImperial ? '' : 'cm',
        valueRewriter: isImperial ? cmToFeetInchesStr : undefined,
      } } });
    }
    const value = data?.[optionGroupToDataKey(og)];
    if (value === undefined) return og;
    if (isOptionGroupCheckChips(og.input) && Array.isArray(value)) {
      return _.merge({}, og, { input: { checkChips: {
        values: og.input.checkChips.values.map((v) => ({
          ...v,
          checked: value.includes(v.label),
        })),
      } } });
    }
    const inputKey = Object.keys(og.input)[0];
    return _.merge({}, og, { input: { [inputKey]: { currentValue: value } } });
  };

  const _basicsOptionGroups = basicsOptionGroups.map(withCurrent);
  const _generalSettingsOptionGroups = generalSettingsOptionGroups.map(withCurrent);
  const _notificationSettingsOptionGroups = notificationSettingsOptionGroups.map(withCurrent);
  const canOfferNotifications = useCanOfferNotifications();
  const _privacySettingsOptionGroups = privacySettingsOptionGroups.map(withCurrent);
  const _themePickerOptionGroups = themePickerOptionGroups.map(withCurrent);

  const _visiblePrivacySettingsOptionGroups =
    data?.public_profile === 'Yes'
      ? _privacySettingsOptionGroups.filter(
          (og) =>
            og.title !== 'Verification Level' &&
            og.title !== 'Hide Me From Strangers')
      : _privacySettingsOptionGroups;

  useEffect(() => {
    return listenUpdatedVerification((v) => {
      if (!v) return;

      const prev = getProfileInfo();
      if (!prev) return;

      const patch: Record<string, unknown> = {};

      if (v.photos !== undefined)
        patch.photo_verification = {
          ...prev.photo_verification,
          ...v.photos,
        };

      if (v.gender !== undefined) patch.verified_gender = v.gender;
      if (v.age !== undefined) patch.verified_age = v.age;
      if (v.ethnicity !== undefined) patch.verified_ethnicity = v.ethnicity;

      if (Object.keys(patch).length > 0) patchProfileInfo(patch);
    });
  }, []);

  const signOut = useCallback(async () => {
    setIsLoadingSignOut(true);
    await logout();
    if ((await api('post', '/sign-out')).ok) {
      await sessionPersonUuid(null);
      await sessionToken(null);
      // Drop the persisted route so the next sign-in (potentially as a
      // different user on the same browser) starts at the default screen
      // rather than wherever this user happened to be.
      await lastPath(null);
      resetUserScopedClientState();
      setSignedInUser(undefined);
      navigationContainerRef.reset({ routes: [ { name: 'Welcome' } ] });
    }
    setIsLoadingSignOut(false);
  }, []);

  const exportData = useCallback(async () => {
    setDataExportStatus('loading');

    const token: string | undefined = (
      await api<ExportDataTokenResponse>('get', '/export-data-token'))?.json?.token;


    if (!token) {
      setDataExportStatus('error');
      return;
    }

    await Linking.openURL(`https://duolicious.app/export-data/?token=${token}`);

    setDataExportStatus('ok');
  }, []);

  const isCompletelyVerified = (
    Object.values(data?.photo_verification ?? {}).every(Boolean) &&
    (data?.verified_gender ?? false) &&
    (data?.verified_age ?? false) &&
    (data?.verified_ethnicity ?? false)
  );

  return (
    <View>
      <SectionCard>
        <Title style={styles.sectionTitleFirst}>Verification</Title>
        <DetailedVerificationBadges
          photos={Object.values(data?.photo_verification ?? {}).some(Boolean)}
          gender={data?.verified_gender ?? false}
          age={data?.verified_age ?? false}
          ethnicity={data?.verified_ethnicity ?? false}
          style={{ marginBottom: 12 }}
        />
        {!isCompletelyVerified && <>
            <OptionButton
              setting=""
              optionGroups={verificationOptionGroups}
              showSkipButton={false}
            />
            <DefaultText
              style={{
                color: '#999',
                fontSize: 12,
                textAlign: 'center',
                marginTop: 8,
                marginRight: 8,
                marginLeft: 8,
              }}
            >
              Pro tip: If you want to verify your photos, make sure they show your
              face before starting
            </DefaultText>
          </>
        }
      </SectionCard>

      <SectionCard>
        <DisplayNameAndAboutPerson data={data} />
      </SectionCard>

      <SectionCard>
        <Title style={styles.sectionTitleFirst}>Voice Bio</Title>
        {data.audio_bio_max_seconds !== undefined &&
          <AudioBio
            initialSavedRecordingUuid={data.audio_bio ?? null}
            maxDuration={data.audio_bio_max_seconds}
          />
        }
      </SectionCard>

      <SectionCard>
        <Title style={styles.sectionTitleFirst}>Basics</Title>
        {
          _basicsOptionGroups.map((og, i) =>
            <OptionButton
              key={i}
              setting={
                og.title === 'Height' ?
                  formatHeight(og) :
                  asSettingLabel(getCurrentValue(_basicsOptionGroups[i].input))
              }
              optionGroups={_basicsOptionGroups.slice(i)}
            />
          )
        }
      </SectionCard>

      {(data.spotify_tester === true || data.spotify_connected === true) &&
        <SectionCard>
          <Title style={styles.sectionTitleFirst}>Music</Title>
          <MusicSection data={data}/>
        </SectionCard>
      }

      <SectionCard>
        <Title style={styles.sectionTitleFirst}>Themes</Title>
        {
          _themePickerOptionGroups.map((og, i) =>
            <OptionButton
              key={i}
              setting={
                og.title === 'Profile Theme'
                  ? ""
                  : asSettingLabel(getCurrentValue(og.input))
              }
              showSkipButton={og.title !== 'Profile Theme'}
              optionGroups={_themePickerOptionGroups.slice(i)}
            />
          )
        }
      </SectionCard>

      <ButtonWithCenteredText
        onPress={() => {
          if (!data?.url_slug) return;
          navigation.navigate(
            'Prospect Profile Screen',
            {
              screen: 'Prospect Profile',
              params: { personUuid: data.url_slug },
            }
          );
        }}
        containerStyle={{
          marginTop: 18,
          marginBottom: 4,
        }}
        extraChildren={
         <View style={{
           position: 'absolute',
           top: 0,
           right: 15,
           height: '100%',
           justifyContent: 'center',
           }}>
          <Ionicons style={{
              fontSize: 20,
              color: 'white',
          }} name="chevron-forward"/>
        </View>
        }
      >
        Preview Your Profile
      </ButtonWithCenteredText>

      <SectionCard>
        <Title style={styles.sectionTitleFirst}>Notification Settings</Title>
        {
          _notificationSettingsOptionGroups.map((og, i) =>
            <OptionButton
              key={i}
              setting={asSettingLabel(getCurrentValue(og.input))}
              optionGroups={_notificationSettingsOptionGroups.slice(i)}
            />
          )
        }
        {canOfferNotifications &&
          <ButtonForOption
            onPress={offerPushNotifications}
            label="Push Notifications"
            setting="Off"
            icon={PushNotificationsIcon}
          />
        }
        <Title style={styles.sectionTitleInner}>Privacy Settings</Title>
        {
          _visiblePrivacySettingsOptionGroups.map((og, i) =>
            <OptionButton
              key={i}
              setting={asSettingLabel(getCurrentValue(og.input))}
              // Pass the FULL privacy list (not the filtered visible one) so the
              // wizard cascade after submitting Public Profile can include or
              // skip Verification Level / Hide Me From Strangers based on the
              // just-submitted value. OptionScreen._onSubmitSuccess does the
              // conditional filtering at advance time.
              optionGroups={_privacySettingsOptionGroups.slice(
                _privacySettingsOptionGroups.indexOf(og))}
            />
          )
        }

        <Title style={styles.sectionTitleInner}>General Settings</Title>
        {
          _generalSettingsOptionGroups.map((og, i) =>
            <OptionButton
              key={i}
              setting={asSettingLabel(getCurrentValue(og.input))}
              optionGroups={_generalSettingsOptionGroups.slice(i)}
            />
          )
        }
      </SectionCard>

      {data.paypal_subscription &&
        <SectionCard>
          <Title style={styles.sectionTitleFirst}>Gold Subscription</Title>
          {data.paypal_subscription.can_cancel
            ? <OptionButton optionGroups={cancelGoldOptionGroups} setting="" showSkipButton={false}/>
            : <>
                <DefaultText style={{ color: '#999' }}>
                  Your Gold subscription is cancelled. Gold ends on {}
                  {new Date(data.paypal_subscription.paid_until).toLocaleDateString(undefined, { dateStyle: 'long' })}.
                </DefaultText>
                <ButtonForOption
                  onPress={() => showPointOfSale('read-receipts')}
                  label="Keep Gold"
                  setting=""
                />
              </>
          }
        </SectionCard>
      }

      <SectionCard>
        <Title style={styles.sectionTitleFirst}>Account</Title>
        <ButtonForOption
          onPress={signOut}
          label="Sign Out"
          setting=""
          loading={isLoadingSignOut}
          showChevron={false}
          icon={
            ({ color = 'black' }) => (
              <FontAwesomeIcon
                icon={faRightFromBracket}
                size={14}
                style={{ color }}
              />
            )
          }
        />
        {restorePurchases &&
          <RestorePurchasesButton restorePurchases={restorePurchases} />
        }
        <ButtonForOption
          onPress={exportData}
          label="Export My Data"
          setting={dataExportStatus === 'error' ? 'Try again later' : ''}
          loading={dataExportStatus === 'loading'}
          icon={
            ({ color = 'black' }) => (
              <FontAwesomeIcon
                icon={faDownload}
                size={14}
                style={{ color }}
              />
            )
          }
        />
        <OptionButton optionGroups={deactivationOptionGroups} setting="" showSkipButton={false}/>
        <OptionButton optionGroups={deletionOptionGroups} setting=""/>
      </SectionCard>
    </View>
  );
};

const Feedback = () => (
  <SectionCard>
    <Title style={styles.sectionTitleFirst}>Feedback</Title>
    <ButtonForOption
      onPress={showFeedbackModal}
      label="Send Feedback"
      setting=""
      icon={
        ({ color = 'black' }) => (
          <FontAwesomeIcon
            icon={faComment}
            size={14}
            style={{ color }}
          />
        )
      }
    />
  </SectionCard>
);

const AboutDuolicious = () => {
  const isCompactWeb = useIsCompactWeb();

  return (
    <View
      style={{
        marginBottom: 60,
      }}
    >
      <Title style={{
        marginTop: 60,
        textAlign: 'center',
        color: '#999'
      }}>
        About
      </Title>
      <DefaultText
        style={{
          textAlign: 'center',
          color: '#999',
        }}
      >
        Amoura is free software licensed under the AGPLv3. The source code
        used to make Amoura is available {}
        <LinkText
          href="https://github.com/duolicious/duolicious"
          style={styles.aboutLink}
        >
          here
        </LinkText>
        .
      </DefaultText>

      {(isMobile() || isCompactWeb) &&
        <View
          style={{
            marginTop: 25,
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            rowGap: 8,
            columnGap: 16,
          }}
        >
          {LEGAL_LINKS.map(([label, path]) =>
            <LinkText
              key={path}
              href={`https://duolicious.app${path}`}
              style={styles.aboutLink}
            >
              {label}
            </LinkText>
          )}
        </View>
      }

      {Platform.OS === 'web' &&
        <DefaultText
          style={{
            marginTop: 25,
            textAlign: 'center',
            color: '#999',
          }}
        >
          Amoura Web Version {WEB_VERSION}
        </DefaultText>
      }
    </View>
  );
};

const styles = StyleSheet.create({
  safeAreaView: {
    flex: 1,
  },
  sectionTitleFirst: {
    marginTop: 0,
    marginBottom: 10,
    fontSize: 16,
  },
  sectionTitleInner: {
    marginTop: 22,
    marginBottom: 8,
    fontSize: 16,
  },
  aboutLink: {
    fontWeight: '600',
    color: '#e11d74',
  },
});

export {
  ProfileTab,
};
