// A part prompt that the stem already contains (the editor often stores "(a) ... (b) ..." in the stem AND in each part)
// is not shown a second time under the stem; the part keeps its "(a)" tag and answer box. Beta check 19 Dec 2026.
import type { RichText } from "@p6/shared";

type Tok = RichText[number];
function plain(tokens: RichText): string {
  return tokens.map((t: Tok) => {
    switch (t.t) {
      case "text": return t.v;
      case "br": return " ";
      case "frac": return `${t.w ?? ""} ${plain(t.n)}/${plain(t.d)}`;
      default: return "v" in t && Array.isArray(t.v) ? plain(t.v as RichText) : "";
    }
  }).join("");
}
/** Letters and digits only, lowercase: wording is compared, not spacing, punctuation or symbols. */
const squash = (s: string) => s.toLowerCase().replace(/^\s*\(?[a-h]\)\s*/, "").replace(/[^a-z0-9]+/g, "");

/** True when the part prompt's wording (without its "(a)" marker) appears in the stem. Short prompts (under 12 letters,
 *  e.g. "Find x") are always shown. */
export function labelInStem(stem: RichText, label: RichText): boolean {
  const l = squash(plain(label));
  if (l.length < 12) return false;
  return squash(plain(stem)).includes(l);
}
