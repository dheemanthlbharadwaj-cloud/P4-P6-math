// Which grades the toggle offers and in which order. Pure (tested): the registry says which grades have a bundle.
import type { Grade } from "@p6/shared";

/** Display order of the grade toggle. */
export const GRADE_ORDER: readonly string[] = ["P3", "P4", "P5", "P6"];

/** The grades that have content, in toggle order (unknown grades last, in the order given). */
export function orderGrades(available: readonly Grade[]): Grade[] {
  const rank = (g: string) => { const i = GRADE_ORDER.indexOf(g); return i < 0 ? GRADE_ORDER.length : i; };
  return [...new Set(available)].sort((a, b) => rank(a) - rank(b));
}

/** The toggle is only worth showing when there is something to switch between. */
export const showGradeToggle = (available: readonly Grade[]): boolean => new Set(available).size > 1;

/** Topic ids marked learnt that exist in this grade (the sign-up list holds the sign-up grade's ids only). */
export function learntFor(topicIds: readonly string[], learnt: readonly string[]): string[] {
  const valid = new Set(topicIds);
  return learnt.filter((t) => valid.has(t));
}
