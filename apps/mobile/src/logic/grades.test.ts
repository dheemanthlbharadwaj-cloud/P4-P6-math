import { describe, expect, it } from "vitest";
import type { Grade } from "@p6/shared";
import { learntFor, orderGrades, showGradeToggle } from "./grades";

const g = (...x: string[]) => x as Grade[];

describe("grade toggle", () => {
  it("orders the grades that have a bundle", () => {
    expect(orderGrades(g("P6", "P3", "P4"))).toEqual(["P3", "P4", "P6"]);
    expect(orderGrades(g("P6"))).toEqual(["P6"]);
  });
  it("shows only with at least two grades", () => {
    expect(showGradeToggle(g("P6"))).toBe(false);
    expect(showGradeToggle(g("P4", "P6"))).toBe(true);
  });
  it("keeps only learnt topics that exist in the grade", () => {
    expect(learntFor(["a", "b"], ["b", "p6-x"])).toEqual(["b"]);
    expect(learntFor(["a"], [])).toEqual([]);
  });
});
