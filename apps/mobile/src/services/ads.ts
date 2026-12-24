// Rewarded ads (child-directed). The native module is optional: in Expo Go / web / tests it is absent and we
// fall back to a mock reward so the app and screens keep working.
import { Platform } from "react-native";
import { extra, isRelease } from "./config";

type AdsModule = typeof import("react-native-google-mobile-ads");
let mod: AdsModule | null | undefined;

function ads(): AdsModule | null {
  if (mod !== undefined) return mod;
  if (Platform.OS === "web") return (mod = null);
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require("react-native-google-mobile-ads") as AdsModule;
  } catch {
    mod = null;
  }
  return mod;
}

type AdKind = "rewarded" | "banner";
/** The ad unit to use, or null when there is none. Google's test units only in development and tester (preview) builds: a store
 *  build without its own AdMob ids shows no ads at all. */
export function adUnit(kind: AdKind): string | null {
  const m = ads();
  if (!m) return null;
  const ios = Platform.OS === "ios";
  const own = kind === "banner" ? (ios ? extra.admob?.bannerIos : extra.admob?.bannerAndroid) : (ios ? extra.admob?.rewardedIos : extra.admob?.rewardedAndroid);
  if (!__DEV__ && own) return own;
  if (isRelease) return null;
  return kind === "banner" ? m.TestIds.ADAPTIVE_BANNER : m.TestIds.REWARDED;
}
/** Can this build offer the heart reward? (Expo Go / tests without the native module use a mock.) */
export const rewardedReady = () => (ads() ? !!adUnit("rewarded") : !isRelease);

let starting: Promise<void> | undefined;
/** Child-directed settings first, then the SDK. Shared by every caller: no ad is asked for before it has finished. */
export function initAds(): Promise<void> {
  const m = ads();
  if (!m || (!adUnit("rewarded") && !adUnit("banner"))) return Promise.resolve();
  starting ??= (async () => {
    try {
      await m.default().setRequestConfiguration({
        tagForChildDirectedTreatment: true,
        tagForUnderAgeOfConsent: true,
        maxAdContentRating: m.MaxAdContentRating.G,
      });
      await m.default().initialize();
    } catch (e) {
      console.warn("Ads init failed", e);
    }
  })();
  return starting;
}

export interface AdResult {
  rewarded: boolean;
  reason?: "unavailable" | "load-failed" | "dismissed";
  mocked?: boolean;
}

/** Load and show one rewarded ad. Resolves once the ad is closed. Never throws. */
export async function showRewardedAd(): Promise<AdResult> {
  const m = ads();
  if (!rewardedReady()) return { rewarded: false, reason: "unavailable" };
  if (!m) {
    await new Promise((r) => setTimeout(r, 800));
    return { rewarded: true, mocked: true };
  }
  await initAds();
  const unit = adUnit("rewarded")!;
  return new Promise<AdResult>((resolve) => {
    let earned = false;
    let settled = false;
    let loadTimer: ReturnType<typeof setTimeout> | undefined;
    const done = (r: AdResult) => {
      if (settled) return;
      settled = true;
      if (loadTimer) clearTimeout(loadTimer);
      unsubs.forEach((u) => u());
      resolve(r);
    };
    const ad = m.RewardedAd.createForAdRequest(unit, { requestNonPersonalizedAdsOnly: true });
    const unsubs = [
      ad.addAdEventListener(m.RewardedAdEventType.LOADED, () => {
        if (loadTimer) clearTimeout(loadTimer); // the 20 s limit is for loading only, not for watching the ad
        ad.show().catch(() => done({ rewarded: false, reason: "load-failed" }));
      }),
      ad.addAdEventListener(m.RewardedAdEventType.EARNED_REWARD, () => {
        earned = true;
      }),
      ad.addAdEventListener(m.AdEventType.CLOSED, () => done(earned ? { rewarded: true } : { rewarded: false, reason: "dismissed" })),
      ad.addAdEventListener(m.AdEventType.ERROR, () => done({ rewarded: false, reason: "load-failed" })),
    ];
    ad.load();
    loadTimer = setTimeout(() => done({ rewarded: false, reason: "load-failed" }), 20_000);
  });
}
