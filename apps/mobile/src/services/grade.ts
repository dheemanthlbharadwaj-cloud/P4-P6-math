// The student's grade. Chosen at sign-up; changing it later (Profile) is a fresh start, so that one leaderboard is fair for every
// grade (client decision, 24 Dec 2026): levels, wrong answers and stars are wiped here and on the server (backend changeGrade).
// Login, name, school, friends, cat items, claimed quests, medals, hearts and the subscription stay.
import type { Grade } from "@p6/shared";
import { getAvailableGrades, hasContent } from "../content";
import { useOfflineQueue } from "../store/queue";
import { useProfile } from "../store/profile";
import { useProgress } from "../store/progress";
import { useStars } from "../store/stars";
import { useWrong } from "../store/wrong";
import { api, ApiError } from "./api";
import { startCloudSync, stopCloudSync } from "./cloudSync";
import { refreshQuestionPatches } from "./patches";

export { getAvailableGrades };

/** Last sign-up step done: the maps of the chosen grade open. */
export function finishSignup(): void {
  const p = useProfile.getState();
  p.set({ onboarded: true });
  useProgress.getState().ensureGrade(p.grade, p.topicsLearnt);
}

/** This device's side of a grade change: forget everything learnt and open the new grade's first map. */
export function startGradeFresh(grade: Grade, gradeChangedAt?: number): void {
  useOfflineQueue.getState().reset(); // unsent results belong to the old grade
  useProgress.getState().reset();
  useWrong.getState().reset();
  const claimedQuests = useStars.getState().claimedQuests; // their cat items stay owned
  useStars.getState().reset();
  useStars.getState().set({ claimedQuests });
  useProfile.getState().set({ grade, gradeChangedAt, topicsLearnt: [], starBalance: 0, monthlyStars: 0 });
  useProgress.getState().ensureGrade(grade, []);
}

/** Wipe and switch. Server first: nothing is lost on the device unless the account was changed too. */
export async function changeGrade(grade: Grade): Promise<"ok" | "offline" | "failed"> {
  const p = useProfile.getState();
  if (!hasContent(grade)) return "failed";
  if (p.grade === grade) return "ok";
  const guest = !p.uid || p.uid === "guest";
  stopCloudSync(); // no push of the old grade while (or after) the server wipes it
  try {
    const at = guest ? undefined : (await api.changeGrade({ grade })).profile.gradeChangedAt;
    startGradeFresh(grade, at);
    void refreshQuestionPatches(true); // live question edits of the new grade
    return "ok";
  } catch (e) {
    return e instanceof ApiError && e.transient ? "offline" : "failed";
  } finally {
    if (!guest) startCloudSync();
  }
}
