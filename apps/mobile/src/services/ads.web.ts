// Web build of the ads service: AdMob has no web SDK and its package imports React Native internals that do not
// exist on web, so Metro picks this file instead of ads.ts for web. Same API, mock reward.

export interface AdResult {
  rewarded: boolean;
  reason?: "unavailable" | "load-failed" | "dismissed";
  mocked?: boolean;
}

/** The heart reward is offered on the web too (mock). */
export const rewardedReady = () => true;

export async function initAds(): Promise<void> {}

export async function showRewardedAd(): Promise<AdResult> {
  await new Promise((r) => setTimeout(r, 800));
  return { rewarded: true, mocked: true };
}
