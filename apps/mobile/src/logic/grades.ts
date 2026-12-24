// Which grades the app offers and in which order. Pure (tested): the registry says which grades have a bundle.
import type { Grade } from "@p6/shared";

/** Display order of the grade buttons. */
export const GRADE_ORDER: readonly string[] = ["P3", "P4", "P5", "P6"];

/** The grades that have content, in display order (unknown grades last, in the order given). */
export function orderGrades(available: readonly Grade[]): Grade[] {
  const rank = (g: string) => { const i = GRADE_ORDER.indexOf(g); return i < 0 ? GRADE_ORDER.length : i; };
  return [...new Set(available)].sort((a, b) => rank(a) - rank(b));
}

/** Choosing a grade only makes sense when there is more than one. */
export const hasGradeChoice = (available: readonly Grade[]): boolean => new Set(available).size > 1;

/** Topic ids marked learnt that exist in this grade (the sign-up list holds the sign-up grade's ids only). */
export function learntFor(topicIds: readonly string[], learnt: readonly string[]): string[] {
  const valid = new Set(topicIds);
  return learnt.filter((t) => valid.has(t));
}

/** The PSLE (and its countdown) is a P6 exam: other grades never see it. */
export const hasPsle = (grade: Grade): boolean => grade === "P6";

/** Sign-up steps, in order. P3–P5 have no PSLE countdown. */
export type SignupStep = "name" | "grade" | "school" | "topics" | "cat" | "psle";
export const signupSteps = (grade: Grade): SignupStep[] => ["name", "grade", "school", "topics", "cat", ...(hasPsle(grade) ? (["psle"] as const) : [])];

/** The server's grade change is newer than what this device knows (made on another device): start that grade fresh here. */
export const gradeChangedElsewhere = (serverAt: number | undefined, localAt: number | undefined): boolean => (serverAt ?? 0) > (localAt ?? 0);
