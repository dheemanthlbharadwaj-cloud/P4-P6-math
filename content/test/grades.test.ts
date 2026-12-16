import { describe, expect, it } from "vitest";
import { ACTIVE_GRADES, GRADE_TOPIC_ORDER, editorCollection } from "@p6/shared";
import { prepare } from "../src/build";
import { buildCurriculum } from "../src/select";
import type { RawDoc } from "../src/source";

describe("editorCollection", () => {
  it("maps each grade to its editor collection", () => {
    expect(ACTIVE_GRADES).toEqual(["P3", "P4", "P5", "P6"]);
    expect(editorCollection("P6")).toBe("questions");
    expect(editorCollection("P3")).toBe("questions_p3");
    expect(editorCollection("P4")).toBe("questions_p4");
    expect(editorCollection("P5")).toBe("questions_p5");
  });
});

// P3-P5 editor docs have no subtopic or chapter: the map node is the topic, in the grade's fixed order.
describe("P3-P5 topic map", () => {
  const order = GRADE_TOPIC_ORDER.P4!;
  const mk = (i: number, topic: string): RawDoc => ({
    id: `2023_P4_School_EOY_Q${String(i).padStart(2, "0")}`, year: 2023, topic_primary: topic, difficulty: ["LV1", "LV2", "LV3"][i % 3],
    question_type: "mcq", question: "What is 1 + 1?", options: { "1": "2", "2": "3", "3": "4", "4": "5" }, answer_key: "1",
  });
  // inserted out of list order on purpose
  const docs = [mk(1, "Line Symmetry"), mk(2, "Whole Numbers"), mk(3, "Decimals"), mk(4, "Decimals"), mk(5, "Not A Topic")];
  const prep = prepare(docs, "P4");

  it("uses topic_primary as the subtopic, skips unknown topics", () => {
    expect(prep.skipped.map((s) => s.id)).toEqual([docs[4].id]);
    expect(prep.defs.map((d) => d.name)).toEqual(["Whole Numbers", "Decimals", "Line Symmetry"]);
    expect(prep.candidates.every((c) => c.q.grade === "P4" && c.q.subtopicId.startsWith("p4-"))).toBe(true);
  });
  it("orders the topics by the grade's list", () => {
    const cur = buildCurriculum({ grade: "P4", version: "", subtopics: prep.defs, candidates: prep.candidates });
    expect(cur.topics.map((t) => t.name)).toEqual(["Whole Numbers", "Decimals", "Line Symmetry"]);
    expect(cur.topics.every((t) => t.subtopics.length === 1)).toBe(true);
    expect(order.indexOf("Decimals")).toBeLessThan(order.indexOf("Line Symmetry"));
  });
});
