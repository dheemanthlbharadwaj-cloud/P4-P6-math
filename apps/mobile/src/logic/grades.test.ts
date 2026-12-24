import { describe, expect, it } from "vitest";
import type { Grade } from "@p6/shared";
import { gradeChangedElsewhere, hasPsle, signupSteps, learntFor, orderGrades, hasGradeChoice } from "./grades";

const g = (...x: string[]) => x as Grade[];

describe("grade toggle", () => {
  it("orders the grades that have a bundle", () => {
    expect(orderGrades(g("P6", "P3", "P4"))).toEqual(["P3", "P4", "P6"]);
    expect(orderGrades(g("P6"))).toEqual(["P6"]);
  });
  it("shows only with at least two grades", () => {
    expect(hasGradeChoice(g("P6"))).toBe(false);
    expect(hasGradeChoice(g("P4", "P6"))).toBe(true);
  });
  it("keeps only learnt topics that exist in the grade", () => {
    expect(learntFor(["a", "b"], ["b", "p6-x"])).toEqual(["b"]);
    expect(learntFor(["a"], [])).toEqual([]);
  });
});

describe("sign-up steps", () => {
  it("asks for the grade early and shows the PSLE countdown to P6 only", () => {
    expect(signupSteps("P6")).toEqual(["name", "grade", "school", "topics", "cat", "psle"]);
    for (const x of ["P3", "P4", "P5"] as const) { expect(signupSteps(x)).toEqual(["name", "grade", "school", "topics", "cat"]); expect(hasPsle(x)).toBe(false); }
  });
});

describe("grade changed on another device", () => {
  it("only a newer server change counts", () => {
    expect(gradeChangedElsewhere(undefined, undefined)).toBe(false);
    expect(gradeChangedElsewhere(5, undefined)).toBe(true);
    expect(gradeChangedElsewhere(5, 5)).toBe(false);
    expect(gradeChangedElsewhere(undefined, 5)).toBe(false);
  });
});
