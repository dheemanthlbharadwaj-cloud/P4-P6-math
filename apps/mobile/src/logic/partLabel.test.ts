import { describe, expect, it } from "vitest";
import { labelInStem } from "./partLabel";
const tx = (v: string) => [{ t: "text", v }] as never;
describe("labelInStem", () => {
  it("hides a prompt the stem already contains", () => {
    expect(labelInStem(tx("P and Q are containers. (a) What was the base area of P? (b) Find the height."), tx("(a) What was the base area of P?"))).toBe(true);
    expect(labelInStem(tx("Find the value of: (a) 5.1 − 3.89"), tx("5.1-3.89 find the value of"))).toBe(false);
  });
  it("keeps prompts that are new or short", () => {
    expect(labelInStem(tx("P and Q are containers."), tx("What was the base area of P?"))).toBe(false);
    expect(labelInStem(tx("Find x. Find y."), tx("Find x"))).toBe(false);
  });
});
