// End-to-end check of changeGrade against the Firebase EMULATORS + the local backend. Set-up: see e2e-classroom.mjs.
// Never touches a real project: refuses to run unless both emulator variables are set.
import { createRequire } from "node:module";
if (!process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_AUTH_EMULATOR_HOST) throw new Error("emulators only: set FIRESTORE_EMULATOR_HOST and FIREBASE_AUTH_EMULATOR_HOST");
const require = createRequire(new URL("../package.json", import.meta.url));
const admin = require("firebase-admin");
const { CONTENT } = await import(new URL("../lib/content/index.js", import.meta.url).href);
admin.initializeApp({ projectId: "demo-p6-math" });
const db = admin.firestore();
const run = Date.now();
let pass = 0, failN = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); c ? pass++ : failN++; };
const signUp = async (name) => (await (await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: `${name}${run}@test.local`, password: "student-pass-1", returnSecureToken: true }) })).json()).idToken;
const raw = async (tok, name, data = {}) => (await fetch("http://127.0.0.1:8888/api/" + name, { method: "POST", headers: { "content-type": "application/json", ...(tok ? { authorization: "Bearer " + tok } : {}) }, body: JSON.stringify({ data }) })).json();
const call = async (tok, name, data) => { const j = await raw(tok, name, data); if (j.error) throw new Error(`${name}: ${j.error.status} ${j.error.message}`); return j.result; };
const errOf = async (tok, name, data) => (await raw(tok, name, data)).error?.status ?? "ok";

/** A level played with its multiple-choice questions right (key read from the marking data). */
function level(grade, attemptId) {
  const c = CONTENT[grade];
  const key = Object.keys(c.levels).find((k) => c.levels[k].some((q) => c.answers[q]?.t === "mcq"));
  const [subtopicId, lv] = key.split("#");
  const answers = c.levels[key].map((questionId) => ({ questionId, responses: [String(c.answers[questionId]?.t === "mcq" ? c.answers[questionId].o ?? c.answers[questionId].a ?? c.answers[questionId].k : "0")] }));
  return { attemptId, grade, subtopicId, level: Number(lv), contentVersion: c.version, completed: true, correct: 0, answers, startedAt: Date.now() - 5000, finishedAt: Date.now() };
}

const A = await signUp("ann"), B = await signUp("ben");
const pa = (await call(A, "bootstrapProfile", { fullName: "Ann Tan", school: "Test School", grade: "P6", topicsLearnt: ["fractions"], catName: "Milo" })).profile;
const pb = (await call(B, "bootstrapProfile", { fullName: "Ben Lee", school: "Test School", grade: "P5" })).profile;
await call(A, "redeemReferral", { friendCode: pb.friendCode }); // friends + welcome stars
const first = level("P6", `a1-${run}`);
const r1 = await call(A, "submitLevelResult", first);
await call(A, "syncProgress", { grade: "P6", progress: { unlockedTopics: ["fractions"], levels: { [`${first.subtopicId}#1`]: { completed: true, bestCorrect: 5, completedAt: 1 } } }, wrong: [{ id: first.answers[0].questionId, active: true, flaggedAt: 1 }] });
await db.doc(`wallets/${pa.uid}`).set({ inventory: ["color-black", "hat-x"] , claimedQuests: ["q-x"] }, { merge: true });
await db.doc(`entitlements/${pa.uid}`).set({ marker: true });
await db.doc(`medals/${pa.uid}`).set({ medal: "gold" });
ok(r1.starsAwarded > 0 && r1.starBalance > 0, `P6 level earns stars (${r1.starsAwarded})`);

ok(await errOf(null, "changeGrade", { grade: "P4" }) === "unauthenticated", "signed out refused");
ok(await errOf(A, "changeGrade", { grade: "P9" }) === "invalid-argument", "unknown grade refused");
const other = JSON.stringify((await db.doc(`wallets/${pb.uid}`).get()).data());
const c = await call(A, "changeGrade", { grade: "P4" });
ok(c.profile.grade === "P4" && c.profile.gradeChangedAt > 0 && c.profile.topicsLearnt.length === 0, "profile is P4, learnt topics cleared");
ok(c.starBalance === 0 && c.totalStars === 0 && c.monthlyStars === 0, "all star counts are 0");
ok(c.ownedItems.includes("hat-x") && c.claimedQuests.includes("q-x"), "cat items and claimed quests kept");
ok(c.profile.fullName === "Ann Tan" && c.profile.school === "Test School" && c.profile.friendCode === pa.friendCode && c.profile.cat.name === "Milo", "name, school, friend code, cat kept");
for (const s of ["progress", "wrong", "levelStars", "attempted", "qstats"]) ok((await db.collection(`users/${pa.uid}/${s}`).get()).empty, `${s} wiped`);
ok((await db.doc(`entitlements/${pa.uid}`).get()).exists && (await db.doc(`medals/${pa.uid}`).get()).exists, "subscription and medal kept");
ok((await db.collection("friendships").where("members", "array-contains", pa.uid).get()).size === 1, "friends kept");
ok((await db.doc(`publicProfiles/${pa.uid}`).get()).data().grade === "P4", "public profile shows P4");
ok(JSON.stringify((await db.doc(`wallets/${pb.uid}`).get()).data()) === other, "another student is untouched");
const board = await call(A, "getLeaderboard", { scope: "friends" });
ok(board.entries.length === 2 && board.entries.find((e) => e.uid === pa.uid).stars === 0, "P4 and P5 friends on one leaderboard, own stars 0");
ok(await errOf(A, "submitLevelResult", level("P6", `a2-${run}`)) === "failed-precondition", "late P6 result refused");
const r2 = await call(A, "submitLevelResult", level("P4", `a3-${run}`));
ok(r2.starsAwarded > 0 && r2.starBalance === r2.starsAwarded, `P4 level earns stars from 0 (${r2.starsAwarded})`);
const again = await call(A, "changeGrade", { grade: "P4" });
ok(again.starBalance === r2.starBalance, "same grade again wipes nothing");
ok((await call(A, "bootstrapProfile", { fullName: "Ann Tan", grade: "P6", syncGrade: true })).profile.grade === "P4", "an old device cannot switch the grade back");
ok((await call(B, "bootstrapProfile", { fullName: "Ben Lee", grade: "P3", syncGrade: true })).profile.grade === "P3", "a grade picked with the old toggle is adopted once");
console.log(`${pass} passed, ${failN} failed`);
process.exit(failN ? 1 : 0);
