#!/usr/bin/env node
// Re-uploads corrected figure crops for already-imported P3-P5 questions and points the docs at the new image.
//   GRADE=P5 node content/extract-p3/refigure.mjs <figure id> [...] [--dry]
// For each id: uploads content/extract-<g>/output/<paper>/figures/<id>.png to Cloudinary p6maths/<g>/figures/<id>
// (overwrite), then updates figure_url (+ last_edited_by/at) on every doc in questions_<g> whose figure is that id
// (the question itself and any figure_ref users). Undo manifest (old figure_url per doc) → content/reports/.
// Credentials: FIREBASE_SERVICE_ACCOUNT_B64, CLOUDINARY_SECRET. Never prints secrets.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { googleClient, loadServiceAccount } from "../../backend/scripts/gcp.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const g = (process.env.GRADE || "P5").toLowerCase();
const OUT = path.join(HERE, "..", `extract-${g}`, "output");
const DRY = process.argv.includes("--dry");
const ids = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const DB = "https://firestore.googleapis.com/v1/projects/primary-math-sg/databases/default/documents";
const CSECRET = process.env.CLOUDINARY_SECRET ?? "";
const CKEY = process.env.CLOUDINARY_KEY ?? "465242564664612";
if (!ids.length) throw new Error("usage: refigure.mjs <figure id> ... [--dry]");
if (!DRY && !CSECRET) throw new Error("set CLOUDINARY_SECRET");

const records = [];
for (const d of fs.readdirSync(OUT)) {
  const f = path.join(OUT, d, "questions.json");
  if (fs.existsSync(f)) for (const q of JSON.parse(fs.readFileSync(f, "utf8"))) records.push({ ...q, _paper: d });
}
const { api } = await googleClient(loadServiceAccount());
const undo = [];
const now = new Date().toISOString();
for (const id of ids) {
  const owner = records.find((q) => q.id === id);
  if (!owner) throw new Error(`${id}: not in output`);
  const file = path.join(OUT, owner._paper, "figures", `${id}.png`);
  const users = records.filter((q) => !q.excluded && q.has_figure && (q.figure_ref || q.id) === id).map((q) => q.id);
  console.log(`${id}: ${path.relative(process.cwd(), file)} → ${users.length} doc(s): ${users.join(", ")}`);
  if (DRY) continue;
  const ts = Math.floor(Date.now() / 1000), publicId = `p6maths/${g}/figures/${id}`;
  const sig = crypto.createHash("sha1").update(`overwrite=true&public_id=${publicId}&timestamp=${ts}${CSECRET}`).digest("hex");
  const fd = new FormData();
  fd.set("file", new Blob([fs.readFileSync(file)]), `${id}.png`);
  for (const [k, v] of Object.entries({ api_key: CKEY, timestamp: String(ts), public_id: publicId, overwrite: "true", signature: sig })) fd.set(k, v);
  const up = await (await fetch("https://api.cloudinary.com/v1_1/n9gn4u6k/image/upload", { method: "POST", body: fd })).json();
  if (!up.secure_url) throw new Error(`${id}: upload failed: ${up.error?.message}`);
  for (const doc of users) {
    const cur = await api("GET", `${DB}/questions_${g}/${doc}?mask.fieldPaths=figure_url`);
    if (cur.status >= 300) throw new Error(`${doc}: read HTTP ${cur.status}`);
    undo.push({ id: doc, figure_url: cur.body.fields?.figure_url?.stringValue ?? null });
    const r = await api("PATCH", `${DB}/questions_${g}/${doc}?updateMask.fieldPaths=figure_url&updateMask.fieldPaths=last_edited_by&updateMask.fieldPaths=last_edited_at&currentDocument.exists=true`,
      { fields: { figure_url: { stringValue: up.secure_url }, last_edited_by: { stringValue: `${g}-refigure` }, last_edited_at: { stringValue: now } } });
    if (r.status >= 300) throw new Error(`${doc}: update HTTP ${r.status}`);
  }
  const mapFile = path.join(OUT, "cloudinary_map.json");
  const map = JSON.parse(fs.readFileSync(mapFile, "utf8")); map.figures[id] = up.secure_url; fs.writeFileSync(mapFile, JSON.stringify(map, null, 1));
}
if (DRY) { console.log("dry run: nothing uploaded or written"); process.exit(0); }
const undoFile = path.join(HERE, "..", "reports", `${g}-refigure-undo-${Date.now()}.json`);
fs.writeFileSync(undoFile, JSON.stringify({ collection: `questions_${g}`, undo: "set figure_url back to these values", docs: undo }, null, 1));
console.log(`done. undo manifest: ${path.relative(process.cwd(), undoFile)}`);
