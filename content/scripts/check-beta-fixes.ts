// Runs proposed P6 fixes through the app's own converter (docToQuestion) before they are written to the editor:
// every fixed record must still convert, be auto-markable and show the intended answer.
//   npx tsx content/scripts/check-beta-fixes.ts <editor_docs.json> <fixes.json>
// editor_docs.json: {id: editor record}; fixes.json: [{id, decision, changes}]. Prints one line per fix; exit 1 on any problem.
import fs from "node:fs";
import { docToQuestion } from "../src/question";

const [docsFile, fixesFile] = process.argv.slice(2);
const docs = JSON.parse(fs.readFileSync(docsFile, "utf8"));
const fixes = JSON.parse(fs.readFileSync(fixesFile, "utf8"));
const flat = (n: unknown): string => Array.isArray(n) ? n.map(flat).join("") : n && typeof n === "object"
  ? ((n as { t?: string }).t === "frac" ? `${(n as { w?: string }).w ? (n as { w?: string }).w + " " : ""}${flat((n as { n: unknown }).n)}/${flat((n as { d: unknown }).d)}` : flat((n as { v?: unknown }).v ?? "")) : String(n ?? "");
let bad = 0;
for (const f of fixes) {
  if (f.decision !== "fix") continue;
  const d = { ...docs[f.id], ...f.changes, id: f.id };
  const c = docToQuestion(d, { grade: "P6", subtopicId: "x", topic: "x", hasFigure: false });
  const q = c.question as { type?: string; correctOption?: string; parts?: { part: string; display?: string }[] } | undefined;
  const shown = !q ? "(not converted)" : q.type === "mcq" ? `option ${q.correctOption}` : (q.parts ?? []).map((p) => `${p.part ? p.part + ")" : ""}${p.display ?? "?"}`).join(" ; ");
  const reasons = (c as { reasons?: string[] }).reasons ?? [];
  const ok = !!q && reasons.length === 0;
  if (!ok) bad++;
  console.log(`${ok ? "OK " : "BAD"} ${f.id}: ${shown}${reasons.length ? "  ← " + reasons.join("; ") : ""}  | stem: ${flat((q as { stem?: unknown })?.stem).slice(0, 70)}`);
}
console.log(bad ? `${bad} fix(es) would not convert cleanly` : "all fixes convert cleanly");
process.exitCode = bad ? 1 : 0;
