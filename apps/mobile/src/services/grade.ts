// Switching the grade (map header toggle and Profile): sets profile.grade, so every screen (map, levels, practice, mini
// games, key questions, wrong list) reads that grade's content and its own per-grade stores. Progress, stars, wrong lists
// and key questions are already keyed by grade; nothing of another grade is touched.
import type { Grade } from "@p6/shared";
import { getAvailableGrades, getTopics, hasContent } from "../content";
import { learntFor } from "../logic/grades";
import { useProfile } from "../store/profile";
import { useProgress } from "../store/progress";
import { pullAndMerge } from "./cloudSync";
import { refreshQuestionPatches } from "./patches";

export { getAvailableGrades };

/** Returns false when the grade has no bundle or is already current. */
export function switchGrade(grade: Grade): boolean {
  if (!hasContent(grade) || useProfile.getState().grade === grade) return false;
  // First visit: its first map opens (none of the sign-up "learnt" topics belong to another grade).
  useProgress.getState().ensureGrade(grade, learntFor(getTopics(grade).map((t) => t.id), useProfile.getState().topicsLearnt));
  useProfile.getState().set({ grade });
  void pullAndMerge(grade); // that grade's server progress + wrong bookmarks (no-op when signed out)
  void refreshQuestionPatches(true); // live editor edits for that grade
  return true;
}
