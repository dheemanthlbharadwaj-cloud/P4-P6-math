import { describe, expect, it } from "vitest";
import { ACTIVE_GRADES, GRADE_TOPIC_ORDER, editorCollection } from "../src";

describe("grades", () => {
  it("all four are active", () => expect(ACTIVE_GRADES).toEqual(["P3", "P4", "P5", "P6"]));
  it("editorCollection", () => {
    expect(editorCollection("P6")).toBe("questions");
    expect(ACTIVE_GRADES.filter((g) => g !== "P6").map(editorCollection)).toEqual(["questions_p3", "questions_p4", "questions_p5"]);
  });
  it("topic lists have no duplicates and exist for P3-P5 only", () => {
    expect(GRADE_TOPIC_ORDER.P6).toBeUndefined();
    for (const g of ["P3", "P4", "P5"] as const) expect(new Set(GRADE_TOPIC_ORDER[g]).size).toBe(GRADE_TOPIC_ORDER[g]!.length);
    expect(GRADE_TOPIC_ORDER.P3).toHaveLength(11);
    expect(GRADE_TOPIC_ORDER.P4).toHaveLength(12);
    expect(GRADE_TOPIC_ORDER.P5).toHaveLength(12);
  });
});
