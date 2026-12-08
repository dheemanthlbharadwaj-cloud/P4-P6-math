#!/usr/bin/env node
// Applies verified fixes from the P6 beta test to the editor bank (Firestore `questions`, project primary-math-sg).
//   node content/scripts/apply-beta-fixes.mjs <fixes.json> [--dry]
// fixes.json: [{ "id", "decision": "fix"|"exclude", "changes": {field: value}, "excluded_reason", "evidence" }]
// Allowed fields: question, options, answer, answer_key, answer_parts, question_parts (+ excluded/excluded_reason for
// "exclude"). Every write also sets last_edited_by "p6-beta-fix" and last_edited_at, so the app receives it as a live
// edit (getQuestionPatches). Each doc must exist (precondition). Undo manifest with the old values → content/reports/.
// --dry: reads the docs and prints old → new for every field; writes nothing. Credentials: FIREBASE_SERVICE_ACCOUNT_B64.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { googleClient, loadServiceAccount } from "../../backend/scripts/gcp.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DRY = process.argv.includes("--dry");
const file = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (!file) throw new Error("usage: apply-beta-fixes.mjs <fixes.json> [--dry]");
const FIELDS = new Set(["question", "options", "answer", "answer_key", "answer_parts", "question_parts"]);
const DB = "https://firestore.googleapis.com/v1/projects/primary-math-sg/databases/default/documents";
const toFs = (v) => v === null || v === undefined ? { nullValue: null } : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : typeof v === "string" ? { stringValue: v }
  : Array.isArray(v) ? { arrayValue: { values: v.map(toFs) } } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, toFs(x)])) } };
const fromFs = (v) => v.nullValue !== undefined ? null : v.booleanValue ?? v.stringValue ?? (v.integerValue !== undefined ? Number(v.integerValue) : undefined)
  ?? v.doubleValue ?? (v.arrayValue ? (v.arrayValue.values ?? []).map(fromFs) : v.mapValue ? Object.fromEntries(Object.entries(v.mapValue.fields ?? {}).map(([k, x]) => [k, fromFs(x)])) : null);

const fixes = JSON.parse(fs.readFileSync(file, "utf8"));
const { api } = await googleClient(loadServiceAccount());
const now = new Date().toISOString();
const undo = [], writes = [];
for (const f of fixes) {
  const set = f.decision === "exclude" ? { excluded: true, excluded_reason: `beta test ${now.slice(0, 10)}: ${f.excluded_reason || f.evidence}` } : {};
  for (const [k, v] of Object.entries(f.changes ?? {})) { if (!FIELDS.has(k)) throw new Error(`${f.id}: field ${k} not allowed`); set[k] = v; }
  if (!Object.keys(set).length) continue;
  const r = await api("GET", `${DB}/questions/${encodeURIComponent(f.id)}`);
  if (r.status >= 300) throw new Error(`${f.id}: read HTTP ${r.status}`);
  const cur = fromFs({ mapValue: { fields: r.body.fields ?? {} } });
  const old = Object.fromEntries([...Object.keys(set), "last_edited_by", "last_edited_at"].map((k) => [k, cur[k] ?? null]));
  undo.push({ id: f.id, old });
  for (const k of Object.keys(set)) console.log(`${f.id} ${k}: ${JSON.stringify(cur[k] ?? null).slice(0, 120)} → ${JSON.stringify(set[k]).slice(0, 120)}`);
  set.last_edited_by = "p6-beta-fix"; set.last_edited_at = now;
  writes.push({ update: { name: `projects/primary-math-sg/databases/default/documents/questions/${f.id}`, fields: Object.fromEntries(Object.entries(set).map(([k, v]) => [k, toFs(v)])) },
    updateMask: { fieldPaths: Object.keys(set) }, currentDocument: { exists: true } });
}
console.log(`${writes.length} doc(s) to update`);
if (DRY) { console.log("dry run: nothing written"); process.exit(0); }
const undoFile = path.join(HERE, "..", "reports", `p6-beta-fix-undo-${Date.now()}.json`);
fs.writeFileSync(undoFile, JSON.stringify({ collection: "questions", undo: "write these old values back", docs: undo }, null, 1));
for (let i = 0; i < writes.length; i += 200) {
  const r = await api("POST", `${DB}:commit`, { writes: writes.slice(i, i + 200) });
  if (r.status >= 300) throw new Error(`commit at ${i}: HTTP ${r.status} ${JSON.stringify(r.body).slice(0, 200)}`);
}
console.log(`done: ${writes.length} doc(s) updated. undo manifest: ${path.relative(process.cwd(), undoFile)}`);
