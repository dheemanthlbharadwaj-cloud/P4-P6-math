# Editor P4 and P5 banks (app.v7.js -> app.v8.js)

Owner request (6 Dec 2026, see docs/MULTIGRADE.md): the editor switch becomes **P6 | P3 | P4 | P5**.
**Base = delta-v7** (the live version since 30 Nov 2026; the repo copy was not re-downloaded for this build, so step 1 below diffs against the live files before deploying).

Files: `index.html` (imports `./app.v8.js`, two more switch buttons), `app.v8.js`, `app.diff` (v7 -> v8, app + index), `syncdelta.v1.js` (unchanged, copy for tests),
`syncdelta.test.mjs`, `test/banks.e2e.mjs` (was `p3switch.e2e.mjs`) + `test/firebase-stubs.mjs`. No rules, indexes or rules scripts here: v7's stay as they are and are NOT touched.

## What changed vs v7
- The `IS_P3` branches are one per-bank config: `BANKS = { P6, P3, P4, P5 }` with `col`, `marker`, `topics`, `years`; `IS_JR` (= not P6) replaces `IS_P3`; hard-coded "P3" strings use `GRADE`.
- `P4` -> `questions_p4`, `P5` -> `questions_p5`; behaviour identical to P3: only that collection, never `meta/topics|structure`, fixed topic list per grade
  (copied from `content/extract-p3/validate.py` TOPIC_LISTS: P4 12 topics, P5 12 topics), years 2021-2025, topic = `topic_primary`, `access_key = topic_primary|difficulty`,
  string `year`/`answer`/`answer_key`, no subtopic/selected/Removed, no student reports, no volunteer access dashboard, exports `p4_maths_*` / `p5_maths_*`.
- Sync markers: `qsync:<uid>:p4:all` / `p5:all` (master), `qsync:<uid>:p4:<Topic|LV>` (volunteer). P6 (`qsync:<uid>:all`) and P3 (`p3:`) keys unchanged.
- `?bank=P3|P4|P5|P6` and `localStorage["editor_bank"]` accept all four; anything else is ignored. Master-only like P3: volunteers see the "No P4 questions in your access" message
  unless a key equals a bank `topic|LV` key (shared-name caveat as in v7). Rules unchanged (live catch-all gives the master access; volunteers denied), no new index.
- P6 and P3 outputs are identical to v7 (same strings, collection, markers, saves); verified by the P6/P3 tests carried over unchanged.

## Deploy (NOT done)
1. Download the live `index.html` and `app.v7.js`, diff against `../delta-v7/`; re-apply on top if someone changed them.
2. Dry run, then deploy (keeps the live config and every other live file; `app.v7.js`/`app.v6.js` stay on the site, unused):
   ```
   node editor-hosting/deploy-editor.mjs --dry editor-hosting/delta-v8/index.html=/index.html editor-hosting/delta-v8/app.v8.js=/app.v8.js
   node editor-hosting/deploy-editor.mjs editor-hosting/delta-v8/index.html=/index.html editor-hosting/delta-v8/app.v8.js=/app.v8.js
   ```
   Needs `FIREBASE_SERVICE_ACCOUNT_B64` (Hosting Admin on primary-math-sg). Undo: redeploy v7 the same way (`delta-v7/index.html`, `delta-v7/app.v7.js`).
3. Smoke test with the real master login: P6 list unchanged (3,547); P3 (1,659); P4 and P5: counts match the imports, filters, open a question with figure + PDF viewer,
   one test save (check `last_edited_by/at`, `access_key`, then revert), reload (few reads), switch back to P6.

## Reads
First load of a bank = its doc count against the 50,000 daily Spark reads; later loads ~2 + edits since the marker. Full refresh clears all markers.

## Tested / not tested
`node --check app.v8.js`; `node syncdelta.test.mjs`; `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node test/banks.e2e.mjs` (Chromium, Firebase SDK stubbed, 18 checks): for each of P3/P4/P5 switching
by click reads only its own collection and no `meta/*`, topic list/years, title, list meta, own marker beside the untouched P6 marker, choice remembered, back to P6; `?bank=` URL
(incl. invalid value); P4/P5 save writes only its collection with correct `access_key`/types; volunteer on each bank gets the empty message. All v7 P6/P3 checks pass unchanged.
Not tested: real sign-in/data, real Firestore rules for P4/P5 (no `questions_p4|p5` rule; relies on the catch-all), IndexedDB with the real SDK, figure/PDF loading for P4/P5 URLs.
