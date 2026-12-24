import type { ExpoConfig, ConfigContext } from "expo/config";

// All secrets / ids come from EXPO_PUBLIC_* env vars (see .env.example). Placeholders keep the build working.
const env = (k: string, fallback: string) => process.env[k] || fallback;

// Google's published test app ids: safe placeholders until the real AdMob apps exist (open question #13).
const ADMOB_ANDROID_APP_ID = env("EXPO_PUBLIC_ADMOB_ANDROID_APP_ID", "ca-app-pub-3940256099942544~3347511713");
const ADMOB_IOS_APP_ID = env("EXPO_PUBLIC_ADMOB_IOS_APP_ID", "ca-app-pub-3940256099942544~1458002511");
const BUNDLE_ID = env("EXPO_PUBLIC_BUNDLE_ID", "sg.catapultmathathletes.app");

// Committed public web config of the Firebase project (primary-math-sg, shared with the question bank editor;
// written by backend/scripts/setup-project.mjs). The app itself never opens Firestore (all data via the backend).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const WEB: Partial<Record<"apiKey" | "authDomain" | "projectId" | "storageBucket" | "messagingSenderId" | "appId" | "databaseId" | "googleWebClientId", string>> = (() => {
  try { return require("./firebase.web.json"); } catch { return {}; }
})();
// Backend API base URL (the Netlify site), written by backend/scripts/deploy-netlify.mjs.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const BACKEND: { url?: string } = (() => { try { return require("./backend.json"); } catch { return {}; } })();

// iOS Google sign-in (expo-auth-session) needs an iOS OAuth client; the native library's plugin then needs its reversed
// id as URL scheme. Without an iOS client the plugin is left out (Android needs no plugin: it autolinks).
const GOOGLE_IOS_CLIENT_ID = env("EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID", "");
const GOOGLE_IOS_URL_SCHEME = GOOGLE_IOS_CLIENT_ID ? `com.googleusercontent.apps.${GOOGLE_IOS_CLIENT_ID.replace(/\.apps\.googleusercontent\.com$/, "")}` : "";

const EAS_PROJECT_ID = "ea8a1c9d-c3dd-4cac-903d-78956443efe9"; // expo.dev project catapult-math-athletes

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "Catapult Mathletes",
  slug: "catapult-math-athletes",
  scheme: "p6math",
  version: "1.0.0",
  orientation: "default",
  userInterfaceStyle: "light",
  // Placeholder icon from the cat art (assets/ui/app-icon.png, adaptive-icon.png): replace the files to change it.
  icon: "./assets/ui/app-icon.png",
  owner: "dheems-team", // expo.dev account that owns the EAS project
  // Over-the-air updates (EAS Update): a phone downloads new JS/assets on launch and uses them on the next launch.
  // Updates only reach builds with the same runtimeVersion (= app version): bump `version` when native code changes
  // (new native module, permissions, icon, app.config plugins), then ship a new APK.
  runtimeVersion: { policy: "appVersion" },
  updates: {
    url: `https://u.expo.dev/${EAS_PROJECT_ID}`,
    checkAutomatically: "ON_LOAD",
    fallbackToCacheTimeout: 0,
    // Local (non-EAS) builds name their channel here; EAS builds set it from eas.json.
    requestHeaders: { "expo-channel-name": env("EXPO_PUBLIC_APP_ENV", "") === "production" ? "production" : "preview" },
  },
  ios: {
    bundleIdentifier: BUNDLE_ID,
    supportsTablet: true,
    usesAppleSignIn: true,
    config: { usesNonExemptEncryption: false },
  },
  android: {
    package: BUNDLE_ID,
    // Raise for every APK. The app `version` (= runtimeVersion) stays while no native code changes, so earlier APKs of the
    // same version keep taking over-the-air updates. 7 = 1.0.0, the first Play Store build (24 Dec 2026). Before: 2 = 0.3.0 with the Topics picker, format hints, re-cut figures; 3 = P3-P6 grades (7 Dec 2026); 4 = Google sign-in error codes shown; 5 = faster start, Google flow reset, open-all-levels dev tool.
    versionCode: 7,
    adaptiveIcon: { foregroundImage: "./assets/ui/adaptive-icon.png", backgroundColor: "#12aecf" },
    // Children's app (Google Play Families policy): only internet + vibration; nothing the app doesn't use.
    blockedPermissions: [
      "android.permission.READ_EXTERNAL_STORAGE", "android.permission.WRITE_EXTERNAL_STORAGE",
      "android.permission.SYSTEM_ALERT_WINDOW", "android.permission.RECORD_AUDIO", "android.permission.CAMERA",
      // Google Play Families policy: a children's app must not read the advertising id.
      "com.google.android.gms.permission.AD_ID", "android.permission.ACCESS_ADSERVICES_AD_ID",
      "android.permission.ACCESS_ADSERVICES_ATTRIBUTION", "android.permission.ACCESS_ADSERVICES_TOPICS",
    ],
  },
  plugins: [
    "expo-router",
    ["expo-splash-screen", { image: "./assets/ui/adaptive-icon.png", imageWidth: 220, backgroundColor: "#fff7ea" }],
    "expo-apple-authentication",
    // Local notifications only (no push). POST_NOTIFICATIONS comes from the library's own manifest (Android 13+ asks at
    // run time). Channel "reminders" is created in code. Brand colour for the small icon tint.
    ["expo-notifications", { color: "#12aecf" }],
    ...(GOOGLE_IOS_URL_SCHEME ? [["@react-native-google-signin/google-signin", { iosUrlScheme: GOOGLE_IOS_URL_SCHEME }] as [string, object]] : []),
    [
      "expo-build-properties",
      {
        android: { minSdkVersion: 24 },
        ios: { deploymentTarget: "16.4" },
      },
    ],
    [
      "react-native-google-mobile-ads",
      {
        androidAppId: ADMOB_ANDROID_APP_ID,
        iosAppId: ADMOB_IOS_APP_ID,
        // Child-directed app: no ATT prompt, no tracking.
        delayAppMeasurementInit: true,
      },
    ],
  ],
  experiments: { typedRoutes: false },
  extra: {
    // The student app's Firebase web config (not secret): firebase.web.json, written by backend/scripts/setup-project.mjs
    // once the project exists; EXPO_PUBLIC_FIREBASE_* env vars override it.
    firebase: {
      apiKey: env("EXPO_PUBLIC_FIREBASE_API_KEY", WEB.apiKey ?? "PLACEHOLDER"),
      authDomain: env("EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN", WEB.authDomain ?? "p6-math-game.firebaseapp.com"),
      projectId: env("EXPO_PUBLIC_FIREBASE_PROJECT_ID", WEB.projectId ?? "p6-math-game"),
      storageBucket: env("EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET", WEB.storageBucket ?? "p6-math-game.appspot.com"),
      messagingSenderId: env("EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID", WEB.messagingSenderId ?? "0"),
      appId: env("EXPO_PUBLIC_FIREBASE_APP_ID", WEB.appId ?? "PLACEHOLDER"),
    },
    // Local Firebase emulators (testing): EXPO_PUBLIC_USE_EMULATORS=1, host EXPO_PUBLIC_EMULATOR_HOST (default 127.0.0.1).
    emulators: env("EXPO_PUBLIC_USE_EMULATORS", "") === "1" ? { host: env("EXPO_PUBLIC_EMULATOR_HOST", "127.0.0.1") } : null,
    // Backend API (POST <url>/api/<name>); with the emulators, the local dev server (backend/netlify/dev-server.mjs).
    backendUrl: env("EXPO_PUBLIC_BACKEND_URL", env("EXPO_PUBLIC_USE_EMULATORS", "") === "1" ? `http://${env("EXPO_PUBLIC_EMULATOR_HOST", "127.0.0.1")}:8888` : BACKEND.url ?? ""),
    revenueCat: {
      ios: env("EXPO_PUBLIC_REVENUECAT_IOS_KEY", ""),
      android: env("EXPO_PUBLIC_REVENUECAT_ANDROID_KEY", ""),
    },
    admob: {
      rewardedAndroid: env("EXPO_PUBLIC_ADMOB_REWARDED_ANDROID", ""),
      rewardedIos: env("EXPO_PUBLIC_ADMOB_REWARDED_IOS", ""),
      bannerAndroid: env("EXPO_PUBLIC_ADMOB_BANNER_ANDROID", ""),
      bannerIos: env("EXPO_PUBLIC_ADMOB_BANNER_IOS", ""),
    },
    appEnv: env("EXPO_PUBLIC_APP_ENV", ""),
    auth: {
      // TODO(owner): OAuth client ids from the Firebase/Google Cloud console.
      googleWebClientId: env("EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID", WEB.googleWebClientId ?? ""),
      googleIosClientId: GOOGLE_IOS_CLIENT_ID,
      // Android OAuth client (package + release SHA-1); native sign-in itself uses the web client id.
      googleAndroidClientId: env("EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID", "762269301954-dcr7c8vg19ravbjq0mnbdcun8sqno3fj.apps.googleusercontent.com"),
    },
    eas: { projectId: EAS_PROJECT_ID },
    referralBaseUrl: env("EXPO_PUBLIC_REFERRAL_BASE_URL", "https://catapult-mathletes.web.app/"),
  },
});
