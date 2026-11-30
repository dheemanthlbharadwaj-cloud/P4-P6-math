// Runs the questions_p3 rule through the Firebase Rules "test" API (read-only: nothing is deployed or written) against the
// merged rules text: the live ruleset with the fragment added. Needs FIREBASE_SERVICE_ACCOUNT_B64. Same cases as backend/test-rules.
//   node editor-hosting/delta-v7/test/rules-api-check.mjs [rulesFile]     (default: editor-hosting/delta-v7/firestore.rules.new)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { googleClient, loadServiceAccount } from "../../../backend/scripts/gcp.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const rules = fs.readFileSync(process.argv[2] || path.join(HERE, "../firestore.rules.new"), "utf8");
const { api } = await googleClient(loadServiceAccount());
const D = "/databases/(default)/documents";
const val = v => typeof v === "string" ? { stringValue: v } : typeof v === "boolean" ? { booleanValue: v } : Array.isArray(v) ? { arrayValue: { values: v.map(val) } } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } };
const plain = v => v;   // functionMocks / resource data are plain JSON in this API
const mocks = who => [
  { function: "exists", args: [{ exactValue: `${D}/admins/${who}` }], result: { value: who === "boss" } },
  { function: "exists", args: [{ exactValue: `${D}/volunteers/${who}` }], result: { value: who === "vera" || who === "vic" } },
  ...(who === "vera" ? [{ function: "get", args: [{ exactValue: `${D}/volunteers/vera` }], result: { value: { data: { username: "vera", active: true, keys: ["Fractions|LV2"] } } } }] : []),
  ...(who === "vic" ? [{ function: "get", args: [{ exactValue: `${D}/volunteers/vic` }], result: { value: { data: { username: "vic", active: false, keys: ["Fractions|LV2"] } } } }] : []),
];
const cur = { id: "2022_P3_ACSJ_EOY_Q05", topic_primary: "Fractions", difficulty: "LV2", access_key: "Fractions|LV2", last_edited_by: "p3-import" };
const other = { ...cur, id: "x", topic_primary: "Time", access_key: "Time|LV2" };
const upd = over => ({ ...cur, last_edited_by: "vera", ...over });
const cases = [
  ["master reads any P3 doc", "boss", "get", "questions_p3/a", other, null, "ALLOW"],
  ["master updates, creates, deletes", "boss", "update", "questions_p3/a", other, upd({ topic_primary: "Money", access_key: "Money|LV2" }), "ALLOW"],
  ["master creates", "boss", "create", "questions_p3/a", null, upd(), "ALLOW"],
  ["master deletes", "boss", "delete", "questions_p3/a", other, null, "ALLOW"],
  ["volunteer reads a doc in scope", "vera", "get", "questions_p3/a", cur, null, "ALLOW"],
  ["volunteer cannot read a doc outside scope", "vera", "get", "questions_p3/a", other, null, "DENY"],
  ["volunteer saves in scope (same topic, key in step)", "vera", "update", "questions_p3/a", cur, upd(), "ALLOW"],
  ["volunteer moves level inside scope? LV3 not in keys -> deny", "vera", "update", "questions_p3/a", cur, upd({ difficulty: "LV3", access_key: "Fractions|LV3" }), "DENY"],
  ["volunteer cannot change topic", "vera", "update", "questions_p3/a", cur, upd({ topic_primary: "Time", access_key: "Time|LV2" }), "DENY"],
  ["volunteer cannot break access_key", "vera", "update", "questions_p3/a", cur, upd({ access_key: "Fractions|LV1" }), "DENY"],
  ["volunteer cannot sign as someone else", "vera", "update", "questions_p3/a", cur, upd({ last_edited_by: "boss" }), "DENY"],
  ["volunteer cannot change id", "vera", "update", "questions_p3/a", cur, upd({ id: "zzz" }), "DENY"],
  ["volunteer cannot create", "vera", "create", "questions_p3/a", null, upd(), "DENY"],
  ["volunteer cannot delete", "vera", "delete", "questions_p3/a", cur, null, "DENY"],
  ["revoked volunteer cannot read", "vic", "get", "questions_p3/a", cur, null, "DENY"],
  ["student/other user cannot read", "alice", "get", "questions_p3/a", cur, null, "DENY"],
  ["student/other user cannot write", "alice", "update", "questions_p3/a", cur, upd(), "DENY"],
  ["P6 questions rule still applies (volunteer reads P6 in scope)", "vera", "get", "questions/b", { chapter: "Fractions", access_key: "Fractions|LV2" }, null, "ALLOW"],
  ["P6 questions rule still applies (volunteer outside scope)", "vera", "get", "questions/b", { chapter: "Algebra", access_key: "Algebra|LV2" }, null, "DENY"],
];
const testCases = cases.map(([name, who, method, p, resource, newData, expectation]) => ({
  expectation, functionMocks: mocks(who), pathEncoding: "URL_ENCODED",
  request: { auth: { uid: who, token: {} }, path: `${D}/${p}`, method, ...(newData ? { resource: { data: plain(newData) } } : {}) },
  ...(resource ? { resource: { data: plain(resource) } } : {}),
}));
const r = await api("POST", "https://firebaserules.googleapis.com/v1/projects/primary-math-sg:test", { source: { files: [{ name: "firestore.rules", content: rules }] }, testSuite: { testCases } });
if (r.status >= 300) { console.log("HTTP", r.status, JSON.stringify(r.body).slice(0, 600)); process.exit(2); }
const res = r.body.testResults || [];
let bad = 0;
res.forEach((t, i) => { const ok = t.state === "SUCCESS"; if (!ok) bad++; console.log(ok ? "ok  " : "FAIL", cases[i][0], ok ? "" : JSON.stringify(t).slice(0, 400)); });
console.log((r.body.issues || []).length ? "issues: " + JSON.stringify(r.body.issues) : "no compile issues", `${res.length - bad}/${res.length} passed`);
process.exit(bad ? 1 : 0);
