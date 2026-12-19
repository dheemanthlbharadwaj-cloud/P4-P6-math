// Extra forgiving matchers for the answer checker (beta check 19 Dec 2026). Each one can only ADD accepted answers:
// checkAnswer calls them after its own comparison has failed. Same code in the app and on the server (copy-shared).
//   exprEqual  - algebra answers: same value at several random points ("8+6m" = "6m+8" = "(6m+8) cm", "54pi" = "54π")
//   listEqual  - short lists and pairs in any order ("CD and FE" = "EF, DC", "1, 3, 9" = "9, 3, 1")
//   timeDayNorm - "7:05" = "7.05", short day/month names ("Tue" = "Tuesday")
//   dropLabel  - a leading label word before the answer ("Figure 12", "Tap A", "Year 2020")
//   convertUnit - a number typed in another unit of the same kind (ml/ℓ, cm/m, m/km, g/kg, ¢/$)
//   roundedRepeat - a decimal rounded from a repeating value (13.33 for 13 1/3)

// ---------- algebra ----------
const UNIT_TAIL = /\s*(?:(?:sq\.?\s*|square\s+|cubic\s+)?(?:cm|mm|km|m|kg|g|ml|mℓ|ℓ|l|litres?|liters?|min|mins|minutes?|h|hrs?|hours?|s|secs?|seconds?|days?|weeks?|years?(?:\s+old)?|units?|cents?)(?:\s*(?:\^?\s*[23]|²|³))?|[$＄]|dollars?)\.?\s*$/i;

/** Drop a trailing unit word. A one-letter unit (m, g, l, h, s) only after a space or ")": in "6m" it is the variable. */
function stripUnit(t: string): string {
  const m = t.match(UNIT_TAIL);
  if (!m || m.index === undefined) return t;
  const unit = m[0].trim().replace(/\.$/, "");
  if (/^[a-zℓ]$/i.test(unit) && !/^\s/.test(m[0]) && !/\)$/.test(t.slice(0, m.index))) return t;
  return t.slice(0, m.index);
}

/** Prepare an expression: lowercase, π, ×/÷, no currency, no trailing unit words. null when it is not a plain expression. */
function prepExpr(s: string): string | null {
  let t = String(s ?? "").normalize("NFKC").toLowerCase().trim();
  t = t.replace(/[−–—‒‐‑﹣－]/g, "-").replace(/×/g, "*").replace(/÷/g, "/").replace(/(?<![a-z])pi(?![a-z])/g, "π");
  t = t.replace(/^[a-z]\s*=\s*/, ""); // "x = 6m+8"
  t = t.replace(/[$＄]/g, "");
  t = stripUnit(t);
  t = t.replace(/\s+/g, "");
  if (!t || t.length > 60) return null;
  if (!/^[0-9a-zπ.+\-*/^()]+$/.test(t)) return null;
  if (/[a-z]{2,}/.test(t)) return null; // words, not single-letter variables
  return t;
}

type Tok = { t: "n"; v: number } | { t: "v"; v: string } | { t: "o"; v: string };

function lex(s: string): Tok[] | null {
  const out: Tok[] = [];
  for (let i = 0; i < s.length; ) {
    const c = s[i];
    const num = s.slice(i).match(/^\d+(?:\.\d+)?|^\.\d+/);
    let tok: Tok;
    if (num) { tok = { t: "n", v: parseFloat(num[0]) }; i += num[0].length; }
    else if (/[a-zπ]/.test(c)) { tok = { t: "v", v: c }; i++; }
    else if ("+-*/^()".includes(c)) { tok = { t: "o", v: c }; i++; }
    else return null;
    // implicit multiplication: 2y, 2(…), y(…), )(, )y, π r
    const prev = out[out.length - 1];
    const prevEnds = prev && (prev.t !== "o" || prev.v === ")");
    const curStarts = tok.t !== "o" || tok.v === "(";
    if (prevEnds && curStarts && !(prev.t === "n" && tok.t === "n")) out.push({ t: "o", v: "*" });
    out.push(tok);
  }
  return out;
}

/** Recursive-descent evaluation; NaN on a syntax error. */
function evalTokens(toks: Tok[], vars: Record<string, number>): number {
  let i = 0;
  const peek = () => toks[i];
  const isOp = (v: string) => peek()?.t === "o" && peek()!.v === v;
  function primary(): number {
    const t = toks[i++];
    if (!t) return NaN;
    if (t.t === "n") return t.v;
    if (t.t === "v") return t.v === "π" ? Math.PI : (vars[t.v] ?? NaN);
    if (t.v === "(") { const v = sum(); if (!isOp(")")) return NaN; i++; return v; }
    if (t.v === "-") return -factor();
    if (t.v === "+") return factor();
    return NaN;
  }
  function factor(): number { const b = primary(); if (isOp("^")) { i++; return Math.pow(b, factor()); } return b; }
  function product(): number {
    let v = factor();
    while (isOp("*") || isOp("/")) { const op = toks[i++].v; const r = factor(); v = op === "*" ? v * r : v / r; }
    return v;
  }
  function sum(): number {
    let v = product();
    while (isOp("+") || isOp("-")) { const op = toks[i++].v; const r = product(); v = op === "+" ? v + r : v - r; }
    return v;
  }
  const v = sum();
  return i === toks.length ? v : NaN;
}

/** Same algebraic expression? Only when the accepted answer has a letter or π AND an operation (not a bare name like "C"). */
const unitTail = (s: string) => {
  const t = String(s ?? "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim().replace(/[.]$/, "");
  const m = stripUnit(t) === t ? null : t.match(UNIT_TAIL);
  return m ? m[0].replace(/\s+/g, "").replace(/\^?2|²/, "sq").replace(/\^?3|³/, "cu") : "";
};
export function exprEqual(accepted: string, response: string): boolean {
  const ua = unitTail(accepted), ur = unitTail(response);
  if (ua && ur && ua !== ur) return false; // both name a unit: it must be the same (cm² is not cm³)
  const a = prepExpr(accepted), r = prepExpr(response);
  if (!a || !r) return false;
  if (!/[a-zπ]/.test(a) || !/[\d+\-*/^()]/.test(a)) return false;
  if (/[a-z]\d/.test(a) || /[a-z]\s+\d/i.test(accepted)) return false; // "1 h 55 min", "h55": not an algebra answer
  const ta = lex(a), tr = lex(r);
  if (!ta || !tr) return false;
  const names = new Set([...ta, ...tr].filter((t) => t.t === "v" && t.v !== "π").map((t) => t.v as string));
  if ([...tr].some((t) => t.t === "v" && t.v !== "π" && !ta.some((x) => x.t === "v" && x.v === t.v))) return false; // a letter the answer does not use
  const pts = [[1.37, 2.11, 0.53], [3.19, 0.71, 5.3], [0.29, 7.7, 1.9]];
  for (const p of pts) {
    const vars: Record<string, number> = {};
    [...names].forEach((n, k) => { vars[n] = p[k % 3] + k * 0.613; });
    const x = evalTokens(ta, vars), y = evalTokens(tr, vars);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    if (Math.abs(x - y) > 1e-9 * Math.max(1, Math.abs(x))) return false;
  }
  return true;
}

// ---------- days, months, times ----------
const SHORT: Record<string, string> = {
  mon: "monday", tue: "tuesday", tues: "tuesday", wed: "wednesday", thu: "thursday", thur: "thursday", thurs: "thursday",
  fri: "friday", sat: "saturday", sun: "sunday", jan: "january", feb: "february", mar: "march", apr: "april",
  jun: "june", jul: "july", aug: "august", sep: "september", sept: "september", oct: "october", nov: "november", dec: "december",
};
/** "Tue" → "tuesday", "7:05" → "7.05" (hours and minutes only). */
export function timeDayNorm(s: string): string {
  return String(s ?? "").toLowerCase()
    .replace(/\b([a-z]{3,5})\b\.?/g, (w, x) => SHORT[x] ?? w)
    .replace(/\b(\d{1,2}):([0-5]\d)\b/g, "$1.$2");
}

// ---------- lists ----------
const NEG = /\b(not|no|never|none|neither|nor|false|true|possible|tell|cannot)\b/i;
const SEP = /\s*(?:,|;|&|\band\b|\bto\b|\/\/)\s*/i;
/** Items of a short list ("CD and FE", "1, 3, 9", "Day 2 and Day 4"), or null when it is not one. */
function listItems(s: string): string[] | null {
  const t = String(s ?? "").normalize("NFKC").toLowerCase().replace(/[∠]/g, "").replace(/\bangle\s+/g, "").replace(/\bdays\s+(\d+)\s+and\s+(\d+)/, "day $1 and day $2").trim();
  if (NEG.test(t)) return null;
  const t2 = t.replace(/(\d{1,2}[.:]\d{2})\s*[-–]\s*(?=\d)/g, "$1 to "); // a time range "10:30-10:40" // statements in order ("True; Not possible to tell") are not a set
  const items = t2.split(SEP).map((x) => x.trim()).filter(Boolean);
  if (items.length < 2 || items.length > 6) return null;
  if (items.some((x) => x.split(/\s+/).length > 3 || x.length > 20)) return null;
  return items;
}
const lineKey = (x: string) => (/^[a-z]{2}$/.test(x) ? [...x].sort().join("") : x); // CD = DC (line names)

/** May this accepted list be answered in any order? Names, letters and days (no digits), or ascending whole numbers with an
 *  optional label word ("1, 3, 9", "Day 2 and Day 4"). Fractions, decimals and other number lists keep their order
 *  (they usually answer "arrange in order" or pair a number with a label). */
function unordered(items: string[]): boolean {
  if (items.every((x) => !/\d/.test(x))) return true;
  const nums = items.map((x) => x.match(/^(?:[a-z]+\s+)?(\d+)$/));
  if (nums.some((m) => !m)) return false;
  const labels = new Set(items.map((x) => x.replace(/\d+$/, "").trim()));
  if (labels.size > 1) return false;
  const v = nums.map((m) => parseInt(m![1], 10));
  return v.every((x, i) => i === 0 || x > v[i - 1]);
}

/** Same short list in any order; `same` compares two items. */
export function listEqual(accepted: string, response: string, same: (a: string, b: string) => boolean): boolean {
  const a = listItems(accepted), r = listItems(response);
  if (!a || !r || a.length !== r.length) return false;
  if (a.every((x, i) => same(x, r[i]))) return true; // same order, each item written another way
  if (!unordered(a)) return false;
  const left = [...r];
  for (const x of a) {
    const k = left.findIndex((y) => same(x, y) || lineKey(x) === lineKey(y));
    if (k < 0) return false;
    left.splice(k, 1);
  }
  return true;
}

// ---------- leading label ----------
const LABEL = /^(?:figure|fig|year|week|day|tap|robot|plant|shop|box|bag|tank|container|pattern|option|class|team|group|point|line|shape|car|bus|day)\s+/i;
/** "Figure 12" → "12", "Tap A" → "A"; null when there is no known label word. */
export function dropLabel(s: string): string | null {
  const t = String(s ?? "").trim();
  return LABEL.test(t) ? t.replace(LABEL, "") : null;
}

// ---------- units ----------
const UNITS: Record<string, [string, number]> = {
  ml: ["vol", 0.001], "mℓ": ["vol", 0.001], l: ["vol", 1], "ℓ": ["vol", 1], litre: ["vol", 1], litres: ["vol", 1], liter: ["vol", 1], liters: ["vol", 1],
  mm: ["len", 0.001], cm: ["len", 0.01], m: ["len", 1], km: ["len", 1000],
  g: ["mass", 0.001], kg: ["mass", 1],
  "¢": ["money", 0.01], c: ["money", 0.01], cent: ["money", 0.01], cents: ["money", 0.01], $: ["money", 1], "＄": ["money", 1], dollar: ["money", 1], dollars: ["money", 1],
};
const unitOf = (u: string | undefined) => (u ? UNITS[u.trim().toLowerCase()] : undefined);

/** A response "<number> <unit>" (or "$ <number>") converted to the spec's unit; null when units are missing or unrelated. */
export function convertUnit(raw: string, specUnit: string | undefined): number | null {
  const target = unitOf(specUnit);
  if (!target) return null;
  const s = String(raw ?? "").normalize("NFKC").trim().toLowerCase().replace(/,(?=\d{3}\b)/g, "");
  let m = s.match(/^([$＄])\s*(\d+(?:\.\d+)?)$/);
  let value: number, unit: string;
  if (m) { value = parseFloat(m[2]); unit = m[1]; }
  else {
    m = s.match(/^(\d+(?:\.\d+)?)\s*([a-zℓ¢$＄]+)\.?$/);
    if (!m) return null;
    value = parseFloat(m[1]); unit = m[2];
  }
  const from = unitOf(unit);
  if (!from || from[0] !== target[0] || from[1] === target[1]) return null;
  return (value * from[1]) / target[1];
}

// ---------- rounded repeating decimals ----------
/** 13.33 (or 13.3) for 40/3 = 13.333…: the target is not a terminating decimal and the response is it rounded to its own decimals. */
export function roundedRepeat(response: number, num: number, den: number, whole = 0): boolean {
  let d = Math.abs(den);
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
  d = d / g(Math.abs(num), d);
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  if (d === 1) return false; // terminating: the exact value is expected
  const str = String(response);
  const dp = (str.split(".")[1] ?? "").length;
  if (dp < 1) return false;
  const target = whole + num / den;
  return Math.abs(Math.round(target * 10 ** dp) / 10 ** dp - response) < 1e-9;
}
