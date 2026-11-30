#!/usr/bin/env node
// Adds the questions_p3 rule (firestore.rules.p3.fragment) to the editor project's LIVE Firestore rules (primary-math-sg,
// database "default"): the fragment is inserted right after the `questions` match and nothing else changes (the student
// section between its BEGIN/END markers is untouched, so backend/scripts/deploy-rules.mjs keeps working).
//
//   node editor-hosting/delta-v7/deploy-p3-rules.mjs --dry       write the new rules to editor-hosting/delta-v7/firestore.rules.new, print the diff size, deploy nothing
//   node editor-hosting/delta-v7/deploy-p3-rules.mjs             compile + deploy (previous ruleset saved to backend/reports/ with the undo command)
//   node backend/scripts/deploy-rules.mjs --restore <ruleset>    undo
// Idempotent: if the live rules already contain `match /questions_p3/{qid}` nothing is done. Never prints secrets.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { googleClient, loadServiceAccount } from "../../backend/scripts/gcp.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const PROJECT = "primary-math-sg", RELEASE = `projects/${PROJECT}/releases/cloud.firestore/default`, RULES = "https://firebaserules.googleapis.com/v1";
const DRY = process.argv.includes("--dry");

/** live rules + fragment (inserted after the `questions` match block). Pure, used by the test too. */
export function addP3Rules(live, fragment) {
  if (live.includes("match /questions_p3/{qid}")) return live;
  const at = live.indexOf("match /questions/{qid} {");
  if (at < 0) throw new Error("live rules have no `match /questions/{qid}` block: review by hand");
  let depth = 0, i = at + "match /questions/{qid} ".length;
  for (; i < live.length; i++) { if (live[i] === "{") depth++; else if (live[i] === "}" && --depth === 0) break; }
  const eol = live.indexOf("\n", i) + 1;
  return live.slice(0, eol) + fragment.replace(/\s+$/, "") + "\n" + live.slice(eol);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { api, must } = await googleClient(loadServiceAccount());
  const release = must(await api("GET", `${RULES}/${RELEASE}`), "live release");
  const live = must(await api("GET", `${RULES}/${release.rulesetName}`), "live ruleset").source.files[0].content;
  const next = addP3Rules(live, fs.readFileSync(path.join(HERE, "firestore.rules.p3.fragment"), "utf8"));
  if (next === live) { console.log("live rules already contain questions_p3: nothing to do"); process.exit(0); }
  if (DRY) {
    fs.writeFileSync(path.join(HERE, "firestore.rules.new"), next);
    console.log(`dry: new rules written to editor-hosting/delta-v7/firestore.rules.new (${live.length} -> ${next.length} chars); live ruleset ${release.rulesetName}`);
    process.exit(0);
  }
  const reports = path.join(ROOT, "backend/reports"); fs.mkdirSync(reports, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  fs.writeFileSync(path.join(reports, `rules-${stamp}-previous.rules`), live);
  fs.writeFileSync(path.join(reports, `rules-${stamp}-previous.json`), JSON.stringify({ release: RELEASE, rulesetName: release.rulesetName, undo: `node backend/scripts/deploy-rules.mjs --restore ${release.rulesetName}` }, null, 2) + "\n");
  const created = must(await api("POST", `${RULES}/projects/${PROJECT}/rulesets`, { source: { files: [{ name: "firestore.rules", content: next }] } }), "compile rules");
  must(await api("PATCH", `${RULES}/${RELEASE}`, { release: { name: RELEASE, rulesetName: created.name } }), "update release");
  console.log(`rules: deployed ${created.name} (previous ${release.rulesetName} saved in backend/reports/)`);
}
