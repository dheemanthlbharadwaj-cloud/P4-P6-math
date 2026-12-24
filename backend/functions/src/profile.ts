import { randomInt } from "node:crypto";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { onDocumentWritten } from "firebase-functions/v2/firestore";
import {
  ACTIVE_GRADES, type BootstrapProfileRequest, type BootstrapProfileResponse, type ChangeGradeRequest, type ChangeGradeResponse, type DeleteAccountResponse, type Grade, type RefreshPublicProfileResponse, type UserProfile,
  nameProblem, nameProblemMessage, tidyName,
} from "./shared/index.js";
import { loadAccountState } from "./account.js";
import { lb, removeFromDailyBoard } from "./leaderboard.js";
import { auth, col, dailyBoard as dailyBoardId, db, editorDb, entriesRef, FieldValue, monthlyBoard, REGION, requireUid } from "./admin.js";
import { sgtDate, sgtMonth } from "./logic/dates.js";
import { makeFriendCode } from "./logic/rules.js";
import { leaveAllClasses } from "./classroom.js";

const str = (v: unknown, max: number, min = 0): string => {
  if (typeof v !== "string") throw new HttpsError("invalid-argument", "expected string");
  const s = v.trim();
  if (s.length < min || s.length > max) throw new HttpsError("invalid-argument", `length must be ${min}..${max}`);
  return s;
};

export const publicProfileOf = (uid: string, p: Pick<UserProfile, "fullName" | "school" | "grade" | "cat">) => ({
  uid,
  displayName: p.fullName,
  school: p.school,
  grade: p.grade,
  cat: { name: p.cat.name, colorId: p.cat.colorId, hatId: p.cat.hatId ?? null },
});

/**
 * Called once after onboarding, and with `{ restoreOnly: true }` right after sign-in on a new device.
 * Idempotent: returns the existing profile if there already is one. Always returns the server-owned account state
 * (stars, inventory, equipped look, entitlement) so the app can rebuild itself.
 */
export const bootstrapProfile = onCall(async (req): Promise<BootstrapProfileResponse> => {
  const uid = requireUid(req);
  const d = (req.data ?? {}) as Partial<BootstrapProfileRequest> & { restoreOnly?: unknown };
  const existing = await db.collection(col.users).doc(uid).get();
  if (existing.exists) {
    const profile = existing.data() as UserProfile;
    // Grade picked with the old free toggle on this device (before changeGrade existed): make it the account's grade.
    if (d.syncGrade === true && !profile.gradeChangedAt && ACTIVE_GRADES.includes(d.grade as Grade) && d.grade !== profile.grade) {
      profile.grade = d.grade as Grade;
      await Promise.all([existing.ref.update({ grade: profile.grade }), copyPublicProfile(uid, profile)]);
    }
    return { profile, created: false, ...(await loadAccountState(uid, profile)) };
  }
  if (d.restoreOnly === true) return { profile: null, created: false, ...(await loadAccountState(uid, null)) };

  const grade = String(d.grade ?? "P6") as Grade;
  if (!ACTIVE_GRADES.includes(grade)) throw new HttpsError("invalid-argument", "bad grade");
  const topics = Array.isArray(d.topicsLearnt) ? d.topicsLearnt.map((t) => String(t).slice(0, 60)).slice(0, 20) : [];
  const psleDate = str(d.psleDate ?? "", 10);
  if (psleDate && !/^\d{4}-\d{2}-\d{2}$/.test(psleDate)) throw new HttpsError("invalid-argument", "psleDate must be yyyy-mm-dd");
  // Names are public (leaderboards, friends): same check as the app's name step.
  for (const [value, max] of [[d.fullName, 60], [d.catName ?? "Mochi", 20]] as const) {
    const problem = nameProblem(String(value ?? ""), max);
    if (problem) throw new HttpsError("invalid-argument", nameProblemMessage(problem));
  }
  const base = {
    uid,
    fullName: tidyName(str(d.fullName, 60, 1)),
    school: str(d.school ?? "", 80),
    grade,
    topicsLearnt: topics,
    psleDate,
    cat: { name: tidyName(str(d.catName ?? "Mochi", 20, 1)), colorId: "color-black", hatId: null as string | null },
  };

  for (let attempt = 0; attempt < 8; attempt++) {
    const friendCode = makeFriendCode(randomInt);
    try {
      const profile = await db.runTransaction(async (tx) => {
        const userRef = db.collection(col.users).doc(uid);
        const codeRef = db.collection(col.friendCodes).doc(friendCode);
        const [u, c] = await Promise.all([tx.get(userRef), tx.get(codeRef)]);
        if (u.exists) return u.data() as UserProfile;
        if (c.exists) throw new Error("code-collision");
        const full = { ...base, friendCode, createdAt: Date.now() };
        tx.set(userRef, full);
        tx.set(codeRef, { uid });
        tx.set(db.collection(col.publicProfiles).doc(uid), publicProfileOf(uid, full));
        tx.set(db.collection(col.wallets).doc(uid), { starBalance: 0, totalStars: 0, inventory: ["color-black"], updatedAt: FieldValue.serverTimestamp() });
        return full as UserProfile;
      });
      return { profile, created: true, ...(await loadAccountState(uid, profile)) };
    } catch (e) {
      if ((e as Error).message !== "code-collision") throw e;
    }
  }
  throw new HttpsError("internal", "could not allocate a friend code");
});

/** Copies the owner's profile (name, school, equipped look) to publicProfiles/{uid}, which friends and leaderboards read. */
async function copyPublicProfile(uid: string, p: UserProfile) {
  await db.collection(col.publicProfiles).doc(uid).set(publicProfileOf(uid, p));
}

/** Keeps publicProfiles/{uid} in sync when the owner edits their profile / equips items (Cloud Functions only). */
export const syncPublicProfile = onDocumentWritten({ document: "users/{uid}", region: REGION }, async (event) => {
  const after = event.data?.after;
  if (!after?.exists) return;
  await copyPublicProfile(event.params.uid, after.data() as UserProfile);
});

/** The same, on request: the app calls it after writing users/{uid} (hosts without Firestore triggers). */
export const refreshPublicProfile = onCall(async (req): Promise<RefreshPublicProfileResponse> => {
  const uid = requireUid(req);
  const snap = await db.collection(col.users).doc(uid).get();
  if (!snap.exists) return { ok: false };
  await copyPublicProfile(uid, snap.data() as UserProfile);
  return { ok: true };
});

/** What a grade change deletes under users/{uid}. Kept: attempts + minigames (so a result sent twice still counts once),
 *  ledger (star history), dailyQuests (today's claims), reportQuota, homework. */
const LEARNING_COLLECTIONS = ["progress", "wrong", "levelStars", "starredLevels", "attempted", "qstats"] as const;

/**
 * Another grade = a fresh start: levels, wrong answers and stars go; login, name, school, friends, cat items, claimed quests,
 * medals and the subscription stay. The deletes run first and the grade is written last, so a call that fails half-way is
 * simply repeated.
 */
export const changeGrade = onCall(async (req): Promise<ChangeGradeResponse> => {
  const uid = requireUid(req);
  const grade = (req.data as Partial<ChangeGradeRequest> | undefined)?.grade as Grade;
  if (!ACTIVE_GRADES.includes(grade)) throw new HttpsError("invalid-argument", "bad grade");
  const userRef = db.collection(col.users).doc(uid);
  const snap = await userRef.get();
  if (!snap.exists) throw new HttpsError("failed-precondition", "no profile yet");
  const before = snap.data() as UserProfile;
  if (before.grade === grade) return { profile: before, ...(await loadAccountState(uid, before)) };

  await Promise.all(LEARNING_COLLECTIONS.map((c) => db.recursiveDelete(userRef.collection(c))));
  const now = Date.now();
  const walletRef = db.collection(col.wallets).doc(uid);
  const monthRef = entriesRef(monthlyBoard(sgtMonth(now))).doc(uid);
  const dayRef = entriesRef(dailyBoardId(sgtDate(now))).doc(uid);
  const patch = { grade, topicsLearnt: [] as string[], gradeChangedAt: now };
  await db.runTransaction(async (tx) => {
    const [wallet, day] = await Promise.all([tx.get(walletRef), tx.get(dayRef)]);
    tx.update(userRef, patch);
    tx.set(db.collection(col.publicProfiles).doc(uid), publicProfileOf(uid, { ...before, ...patch }));
    // wallet.grade: from now on only this grade's results earn stars (another device may still hold old ones)
    tx.set(walletRef, { starBalance: 0, totalStars: 0, grade, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    tx.delete(monthRef);
    if (day.exists) tx.set(dayRef, { stars: 0 }, { merge: true }); // questionsDone stays: today's daily quests
    tx.set(userRef.collection("ledger").doc(`grade_${now}`), {
      type: "grade-change", from: before.grade, to: grade, delta: -((wallet.data()?.starBalance as number | undefined) ?? 0), balanceAfter: 0, createdAt: FieldValue.serverTimestamp(),
    });
  });
  lb.invalidateUser(uid);
  await removeFromDailyBoard(uid).catch((e) => console.warn("changeGrade: daily board", e)); // rebuilt at 23:55 anyway
  const profile = { ...before, ...patch };
  return { profile, ...(await loadAccountState(uid, profile)) };
});

/** Deletes the Auth user and every document that belongs to them. */
export const deleteAccount = onCall(async (req): Promise<DeleteAccountResponse> => {
  const uid = requireUid(req);
  const userRef = db.collection(col.users).doc(uid);
  const user = (await userRef.get()).data() as UserProfile | undefined;

  // friendships / requests / referrals pointing at this account
  for (const q of [
    db.collection(col.friendships).where("members", "array-contains", uid),
    db.collection(col.friendRequests).where("from", "==", uid),
    db.collection(col.friendRequests).where("to", "==", uid),
    db.collection(col.referrals).where("referrerUid", "==", uid), // referrals this account was the referrer of
  ]) {
    const s = await q.get();
    await Promise.all(s.docs.map((d) => d.ref.delete()));
  }
  await leaveAllClasses(uid, (user as { classIds?: string[] } | undefined)?.classIds); // class rosters
  // leaderboard entries + snapshots (all subcollections called "entries")
  const entries = await db.collectionGroup("entries").where("uid", "==", uid).get();
  await Promise.all(entries.docs.map((d) => d.ref.delete()));
  await removeFromDailyBoard(uid); // the daily board (rebuilt at 23:55) would show the name until then
  // question reports stay for the editors, without the link to the account
  const reports = await editorDb.collection(col.questionReports).where("reporter_uid", "==", uid).get();
  await Promise.all(reports.docs.map((d) => d.ref.update({ reporter_uid: null })));

  await db.recursiveDelete(userRef); // profile, progress, wrong, ledger, attempts, starredLevels, attempted, minigames, reportQuota
  const singles = [
    db.collection(col.publicProfiles).doc(uid),
    db.collection(col.wallets).doc(uid),
    db.collection(col.medals).doc(uid),
    db.collection(col.entitlements).doc(uid),
    db.collection(col.referrals).doc(uid),
    ...(user?.friendCode ? [db.collection(col.friendCodes).doc(user.friendCode)] : []),
  ];
  await Promise.all(singles.map((r) => r.delete()));
  try {
    await auth.deleteUser(uid);
  } catch (e) {
    if ((e as { code?: string }).code !== "auth/user-not-found") throw e;
  }
  return { deleted: true };
});
