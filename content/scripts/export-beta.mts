// Exports P6 levels as the app shows them NOW (bundle + live editor edits) for a beta-test pass.
//   npx tsx content/scripts/export-beta.ts <out.json>
// Reads every bundled question's editor doc once (batchGet, ~3.3k reads) and converts it with the app's converter.
import fs from "node:fs";
import { docToQuestion } from "../src/question";
import { richToPlain } from "../src/tokenizer";
// @ts-expect-error plain JS helper
import { googleClient, loadServiceAccount } from "../../backend/scripts/gcp.mjs";

const APP = "apps/mobile/assets/content/P6";
const cur = JSON.parse(fs.readFileSync(`${APP}/curriculum.json`, "utf8"));
const bundle = JSON.parse(fs.readFileSync(`${APP}/questions.json`, "utf8")).questions;
const figs = JSON.parse(fs.readFileSync(`${APP}/source-info.json`, "utf8")).figureSources;
const DB = "projects/primary-math-sg/databases/default/documents";
const fromFs = (v: any): any => v.nullValue !== undefined ? null : v.booleanValue ?? v.stringValue ?? (v.integerValue !== undefined ? Number(v.integerValue) : undefined)
  ?? v.doubleValue ?? v.timestampValue ?? (v.arrayValue ? (v.arrayValue.values ?? []).map(fromFs) : v.mapValue ? Object.fromEntries(Object.entries(v.mapValue.fields ?? {}).map(([k, x]) => [k, fromFs(x)])) : null);
const { api } = await googleClient(loadServiceAccount());
const ids = Object.keys(bundle);
const docs: Record<string, any> = {};
for (let i = 0; i < ids.length; i += 300) {
  const r = await api("POST", `https://firestore.googleapis.com/v1/${DB}:batchGet`, { documents: ids.slice(i, i + 300).map((id) => `${DB}/questions/${id}`) });
  if (r.status >= 300) throw new Error(`batchGet ${r.status}`);
  for (const x of r.body) if (x.found) docs[x.found.name.split("/").pop()] = fromFs({ mapValue: { fields: x.found.fields } });
}
const plain = (q: any, id: string) => {
  if (!q) return { id, missing: true };
  const d = docs[id];
  return {
    id, type: q.type, difficulty: q.difficulty, calculator: q.calculatorAllowed,
    stem: richToPlain(q.stem ?? []),
    options: q.options?.map((o: any) => `${o.key}) ${richToPlain(o.text ?? [])}`),
    parts: q.parts?.map((p: any) => ({ part: p.part, prompt: p.label ? richToPlain(p.label) : undefined, answer: p.display, unit: p.unit })),
    correctOption: q.correctOption, autoMarkable: q.autoMarkable,
    figure: q.figure ? (d?.figure_url || figs[q.figure] || null) : null,
    excluded: !!d?.excluded, pdf: d?.source_pdf_url ? `${d.source_pdf_url} (page ${d.source_pdf_page})` : undefined,
  };
};
const conv = (id: string, subtopicId: string) => {
  const d = docs[id];
  if (!d) return plain(bundle[id], id);
  const c = docToQuestion({ ...d, id }, { grade: "P6", subtopicId, topic: bundle[id].topic, hasFigure: !!bundle[id].figure });
  return plain(c.question ?? bundle[id], id);
};
const out: any[] = [];
let n = 0;
for (const t of cur.topics) for (const s of t.subtopics) for (const lv of ["1", "2", "3"]) {
  n++;
  out.push({ row: n, topic: t.name, subtopic: s.name, subtopicId: s.id, level: `LV${lv}`,
    questions: s.main[lv].map((id: string) => conv(id, s.id)),
    spares: lv === "1" ? s.pool.map((id: string) => { const q = conv(id, s.id) as any; return { id, difficulty: q.difficulty, type: q.type, stem: q.stem?.slice(0, 160), excluded: q.excluded }; }) : undefined });
}
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(`${out.length} levels, ${Object.keys(docs).length} editor docs read`);
