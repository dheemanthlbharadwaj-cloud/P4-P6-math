// Beta check 19 Dec 2026: forgiving matches added in answerExtra.ts (each only adds accepted answers).
import { describe, expect, it } from "vitest";
import { checkAnswer } from "../src/answer";
import type { AnswerSpec } from "../src/types";
const tx = (a: string): AnswerSpec => ({ kind: "text", accepted: [a] });
const ok = (s: AnswerSpec, ...r: string[]) => r.forEach((x) => expect(checkAnswer(s, x), x).toBe(true));
const no = (s: AnswerSpec, ...r: string[]) => r.forEach((x) => expect(checkAnswer(s, x), x).toBe(false));

describe("algebra in any equivalent form", () => {
  it("brackets, order, pi, × ÷", () => {
    ok(tx("(4y+9) km"), "4y + 9", "9 + 4y km", "(9+4y)");
    ok(tx("15+2940/p"), "2940/p + 15", "15 + 2940 ÷ p");
    ok(tx("18π + 36"), "36 + 18pi", "(18π + 36) cm", "36 + 18 pi");
    ok(tx("(2r + 4)/3"), "2r/3 + 4/3", "(2r + 4) ÷ 3");
    ok(tx("13p"), "13 × p", "13 * p");
    ok(tx("6m+8"), "8 + 6m", "(6m + 8) cm");
    ok(tx("(6π+72) cm"), "72 + 6π", "6pi + 72 cm");
    no(tx("(4y+9) km"), "4y + 8", "4y + 9 m", "9y + 4");
    no(tx("18π + 36"), "36 + 18");
    no(tx("5y - 10"), "10 - 5y");
    no(tx("54π cm^3"), "54π cm^2");
    no(tx("1 h 55 min"), "h 55 min");
    no(tx("A"), "2A-A");
  });
});

describe("lists, days, times, labels", () => {
  it("sets of names and ascending whole numbers in any order", () => {
    ok(tx("CD and FE"), "EF and CD", "DC, FE");
    ok(tx("b and e"), "e and b", "angle b and angle e", "∠e and ∠b");
    ok(tx("1, 3, 9"), "9, 3, 1");
    ok(tx("Day 2 and Day 4"), "Days 2 and 4", "Day 4 and Day 2");
    ok(tx("Thursday and Saturday"), "Sat and Thu", "Thursday, Saturday");
    no(tx("CD and FE"), "CD and EG");
    no(tx("1, 3, 9"), "9, 3");
    no(tx("Thursday and Saturday"), "Thursday and Friday");
    no(tx("True; Not possible to tell"), "Not possible to tell; True");
    no(tx("9/8, 2/3, 5/9"), "5/9, 2/3, 9/8");
    no(tx("40 white squares; 16 grey squares"), "16, 40");
  });
  it("times and short day/month names", () => {
    ok(tx("7.05 a.m."), "7:05 am");
    ok(tx("10:30 and 10:40"), "10.30 to 10.40", "10:30-10:40");
    ok(tx("Tuesday"), "Tue", "tues");
    ok(tx("August to September"), "Aug to Sep");
    no(tx("Tuesday"), "Wed");
  });
  it("a leading label word", () => {
    ok(tx("C"), "Robot C", "Tap C");
    no(tx("C"), "Robot D", "not C");
    ok({ kind: "number", value: 12 }, "Figure 12");
    ok({ kind: "number", value: 2020 }, "Year 2020");
    no({ kind: "number", value: 12 }, "Figure 13");
  });
});

describe("numbers", () => {
  it("another unit of the same kind when the answer has a unit", () => {
    ok({ kind: "number", value: 1.95, unit: "ℓ" }, "1950 ml", "1.95 l");
    ok({ kind: "number", value: 3.45, unit: "$" }, "345 cents", "345¢");
    ok({ kind: "number", value: 106, unit: "cm" }, "1.06 m");
    no({ kind: "number", value: 3.45, unit: "$" }, "345");
    no({ kind: "number", value: 1.95 }, "1950 ml");
  });
  it("a rounded repeating percentage", () => {
    ok({ kind: "fraction", num: 40, den: 3, unit: "%" }, "13.33%", "13.3%", "13.33");
    ok({ kind: "fraction", num: 100, den: 9, unit: "%" }, "11.1%", "11.11%");
    no({ kind: "fraction", num: 40, den: 3, unit: "%" }, "13%", "13.34%");
    no({ kind: "fraction", num: 1, den: 3 }, "0.33");
    no({ kind: "fraction", num: 1, den: 4, unit: "%" }, "0.3%");
  });
});
