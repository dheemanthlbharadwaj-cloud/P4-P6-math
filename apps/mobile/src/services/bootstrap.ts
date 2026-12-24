import type { AccountState, BootstrapProfileResponse, UserProfile } from "@p6/shared";
import { api, ApiError } from "./api";
import { applyBalances } from "./balances";
import { useReferral } from "../store/referral";
import { gradeChangedElsewhere } from "../logic/grades";
import { startGradeFresh } from "./grade";
import { pullAndMerge, pushProfile, startCloudSync } from "./cloudSync";
import { useProfile } from "../store/profile";
import { useCosmetics } from "../store/cosmetics";
import { usePlayer } from "../store/player";
import { useFriends } from "../store/friends";
import { useProgress } from "../store/progress";
import { useStars } from "../store/stars";

/** Server-owned state always wins: stars, inventory, entitlement. */
function applyAccount(a: AccountState, friendCode: string) {
  useProfile.getState().set({ friendCode, starBalance: a.starBalance, monthlyStars: a.monthlyStars });
  useCosmetics.getState().grantOwned(a.ownedItems);
  useStars.getState().setServer({ totalStars: a.totalStars, claimedQuests: a.claimedQuests });
  usePlayer.getState().setSubscribed(a.subscribed); // RevenueCat (initPurchases) runs after and may override
}

/** Rebuild the local profile + look from the server copy (new device / reinstall). */
function adoptServerProfile(profile: UserProfile, a: AccountState) {
  useProfile.getState().set({
    fullName: profile.fullName, school: profile.school, grade: profile.grade, gradeChangedAt: profile.gradeChangedAt, topicsLearnt: profile.topicsLearnt,
    psleDate: profile.psleDate || useProfile.getState().psleDate, catName: profile.cat.name, onboarded: true,
  });
  useCosmetics.getState().grantOwned(a.ownedItems);
  useCosmetics.getState().setLook(a.equipped);
  useProgress.getState().ensureGrade(profile.grade, profile.topicsLearnt);
}

async function finishSync(res: BootstrapProfileResponse, profile: UserProfile) {
  applyAccount(res, profile.friendCode);
  useProfile.getState().set({ serverSynced: true });
  await pullAndMerge(profile.grade); // progress + wrong bookmarks, merged by max / union
  startCloudSync(); // from now on local changes are pushed
}

/**
 * Right after sign-in on a device that has no local profile: if the account already has one on the server, restore
 * everything (profile, stars, inventory, equipped look, entitlement, progress, wrong bookmarks).
 * "new" = no server profile, run onboarding; "offline" = could not tell, run onboarding (bootstrapServerProfile
 * adopts the server copy later if it turns out the account existed).
 */
export async function restoreAccount(): Promise<"restored" | "new" | "offline"> {
  try {
    const res = await api.bootstrapProfile({ restoreOnly: true });
    if (!res.profile) return "new";
    adoptServerProfile(res.profile, res);
    await finishSync(res, res.profile);
    return "restored";
  } catch {
    return "offline";
  }
}

/**
 * Create/refresh the server profile after onboarding (idempotent on the server). Silent offline.
 * First contact with an account that already existed (created=false, never synced here) adopts the server copy;
 * afterwards this device is the authority for profile fields + look, which are pushed back.
 */
export async function bootstrapServerProfile(): Promise<boolean> {
  const p = useProfile.getState();
  if (!p.onboarded) return false;
  try {
    const res = await api.bootstrapProfile({
      fullName: p.fullName, school: p.school, grade: p.grade, topicsLearnt: p.topicsLearnt, psleDate: p.psleDate, catName: p.catName,
      syncGrade: p.serverSynced, // a grade picked with the old toggle becomes the account's grade
    });
    const profile = res.profile!;
    if (!res.created && !p.serverSynced) adoptServerProfile(profile, res);
    else if (p.serverSynced && gradeChangedElsewhere(profile.gradeChangedAt, p.gradeChangedAt)) startGradeFresh(profile.grade, profile.gradeChangedAt);
    await finishSync(res, profile);
    if (res.created || p.serverSynced) void pushProfile();
    await redeemPendingReferral(res.created); // also retries a code left by an offline launch
    return true;
  } catch {
    return false;
  }
}

/** Redeem the friend code typed at sign-up, once. Network trouble keeps it for the next launch; any answer clears it. */
async function redeemPendingReferral(created: boolean) {
  const code = useReferral.getState().pendingCode;
  if (!code) return;
  try {
    const r = await api.redeemReferral({ friendCode: code });
    applyBalances(r);
    useReferral.getState().set({ pendingCode: "", notice: { kind: "welcome", stars: r.welcomeStars } });
    void refreshFriends(true);
  } catch (e) {
    if (e instanceof ApiError && e.transient) return; // retried on the next launch
    if (!created && e instanceof ApiError && e.code === "already-exists") { useReferral.getState().set({ pendingCode: "" }); return; }
    useReferral.getState().set({ pendingCode: "", notice: { kind: "failed" } });
  }
}

// Each getLeaderboard costs Firestore reads (free quota shared with the editor): at most one call in flight, and the
// periodic/background refreshes at most every FRIENDS_TTL_MS. A friend change passes force.
const FRIENDS_TTL_MS = 10 * 60_000;
let friendsAt = 0;
let friendsUid: string | null = null; // whose friends friendsAt refers to (another sign-in refreshes at once)
let friendsLoaded: unknown = null; // the list this refresh stored: replaced by anything else (a store reset) → refresh
let friendsInFlight: Promise<void> | null = null;

/** Refresh the friends cache used by the map and the race track (friends leaderboard). Hides gracefully on failure. */
export function refreshFriends(force = false): Promise<void> {
  if (friendsInFlight) return friendsInFlight;
  const uid = useProfile.getState().uid;
  const fresh = uid === friendsUid && useFriends.getState().friends === friendsLoaded && Date.now() - friendsAt < FRIENDS_TTL_MS;
  if (!force && fresh) return Promise.resolve();
  friendsInFlight = (async () => {
    try {
      const res = await api.getLeaderboard({ scope: "friends" });
      useFriends.getState().set(res.friends.filter((f) => f.uid !== res.selfUid), res.friendSpots ?? {});
      friendsLoaded = useFriends.getState().friends;
      friendsAt = Date.now();
      friendsUid = uid;
    } catch {
      /* offline: keep whatever we had */
    } finally {
      friendsInFlight = null;
    }
  })();
  return friendsInFlight;
}
