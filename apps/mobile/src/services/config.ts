import Constants from "expo-constants";

interface Extra {
  firebase: { apiKey: string; authDomain: string; projectId: string; storageBucket: string; messagingSenderId: string; appId: string };
  revenueCat: { ios: string; android: string };
  admob: { rewardedAndroid: string; rewardedIos: string; bannerAndroid: string; bannerIos: string };
  appEnv: string;
  auth: { googleWebClientId: string; googleIosClientId: string; googleAndroidClientId: string };
  referralBaseUrl: string;
  emulators: { host: string } | null;
  backendUrl: string;
}

const raw = (Constants.expoConfig?.extra ?? {}) as Extra;
// The web export serialises `emulators: null` as {}: only a host means emulators are on.
export const extra: Extra = { ...raw, emulators: raw.emulators?.host ? raw.emulators : null };
export const isFirebaseConfigured = (!!extra.firebase?.apiKey && extra.firebase.apiKey !== "PLACEHOLDER") || !!extra.emulators;
/** A store build (EXPO_PUBLIC_APP_ENV=production): no test ads, and nothing that needs keys the build does not have. */
export const isRelease = extra.appEnv === "production";
