> **Deployed 30 Nov 2026 without the rules fragment (decision):** P3 stays master-only for now. The live rules already allow
> the master everything through the `match /{other}/{docid}` catch-all and deny volunteers by default (checked with
> `test/rules-api-check.mjs` against the live ruleset: master cases pass, volunteer cases deny). A P6 volunteer key such
> as "Fractions|LV2" would otherwise also open P3 "Fractions" questions, which the owner hasn't asked for.
> `firestore.rules.p3.fragment` + `deploy-p3-rules.mjs` are kept for when volunteers should get P3 access.

# Editor P3 bank (app.v6.js -> app.v7.js)

Owner request (30 Nov 2026): the question editor shows and edits the P3 questions (collection `questions_p3`, 1,659 docs,
imported 28 Nov 2026) next to the P6 bank. **Base = the LIVE files downloaded 30 Nov 2026** (index.html, app.v6.js,
syncdelta.v1.js). They equal `../delta-v6/` except one comment line in app.v6.js ("Catapult Math Athletes" vs "Mathletes");
v7 keeps the live wording. `syncdelta.v1.js` is unchanged (still deployed as is; a copy sits here only for the tests).

Files: `index.html` (imports `./app.v7.js`, adds the switch + its CSS), `app.v7.js`, `app.diff` (v6 live -> v7),
`firestore.rules.p3.fragment` + `deploy-p3-rules.mjs` (rules), `firestore.indexes.add.json`, `test/` (browser + rules tests).
Loading pattern unchanged: one dynamic `import("./app.v7.js")` in index.html, no `<script type="module">`.

## What changed
- **Bank switch "P6 | P3"** in the top bar (master and volunteers). Remembered in `localStorage["editor_bank"]` (`?bank=P3` / `?bank=P6`
  in the URL also works). Switching reloads the page (asks first if there are unsaved changes), so listeners, list and cache always
  belong to exactly one bank. Default is P6.
- **P6 is unchanged**: same collection, meta reads, filters, list, editor, save, reports, access dashboard, same sync marker keys
  (`qsync:<uid>:all` / `qsync:<uid>:<Topic|LV>`). P6 code paths only gained `IS_P3` branches.
- **P3 bank**:
  - Reads/writes `questions_p3` only (`COL`). Never reads `meta/topics` or `meta/structure`; the 11 fixed P3 topics stand in for the
    structure (Whole Numbers; Addition and Subtraction; Multiplication and Division; Money; Length, Mass and Volume; Time; Fractions;
    Area and Perimeter; Angles; Perpendicular and Parallel Lines; Bar Graphs). Years filter 2021-2025. Paper filter is built from the
    loaded docs' `paper` (Section A, Booklet B, ...).
  - Delta-sync markers are separate: `qsync:<uid>:p3:all` (master) and `qsync:<uid>:p3:<Topic|LV>` (volunteer). The P6 markers are
    not touched. The persistent cache is the same IndexedDB, keyed per collection by the SDK. "Full refresh" still clears all markers and
    the whole local cache (both banks).
  - The topic of a P3 doc is `topic_primary` (P3 docs have no chapter / subtopic / selected / excluded): the Topic dropdown edits it,
    subtopic and the 5-5-5 "Selected" toggle are hidden, no "Removed" topic. "Old topic tags" chips become **topic tags** over the 11 P3
    topics (edits `topics`). On save: `topics` always contains `topic_primary` (a single-topic question that moves topic takes its
    tag along), `topic_primaries` and `multitopic` follow, `access_key = topic_primary|difficulty`.
  - Every save writes `questions_p3/<id>` with `last_edited_by` / `last_edited_at` (serverTimestamp), like P6. Types follow the imported
    docs: `year` and free-response `answer` stay strings, MCQ `answer_key` stays a string ("3").
  - List meta line: `P3 · School · 2025 EOY · Section A · Q12 · 2m`; editor source line: `P3 · School EOY 2025 — Section A Q12 (2 marks) —
    file.pdf (PDF page N)`. Search also matches school and paper. The count label has no "selected" part.
  - Student-report listeners and the "Student reports" filter are P6 only. Exports are named `p3_maths_*`.
  - Access dashboard (volunteer accounts) is hidden on P3: volunteer keys are `Topic|LV` strings shared by both banks, and a P6
    chapter and a P3 topic with the same name (e.g. "Fractions") would give the same key. Manage volunteers on P6.
- **Volunteers on P3**: queries use `access_key == "<their key>"` on `questions_p3`. P3 is therefore open to a volunteer only when one of
  their keys equals a P3 `topic|LV` key (e.g. "Fractions|LV2"); otherwise the list is empty and says so, and the switch is still there to go back.
  A volunteer cannot change the topic of a P3 question (rule + disabled dropdown).

## Firestore rules (deploy BEFORE hosting; only volunteers need it)
Live ruleset checked 30 Nov 2026 (read-only, `projects/primary-math-sg/rulesets/8f74e850-...`): no `questions_p3` rule, so only the
catch-all `match /{other}/{docid}` (master read/write) applies. **Master already works; volunteers are denied until this is added.**
`firestore.rules.p3.fragment` is inserted right after the `questions` match (nothing else changes, the student section stays):

```
    match /questions_p3/{qid} {
      allow read: if isMaster() || inScope(resource.data.access_key);
      allow create, delete: if isMaster();
      allow update: if isMaster() || (
        inScope(resource.data.access_key) &&
        inScope(request.resource.data.access_key) &&
        request.resource.data.access_key == request.resource.data.topic_primary + '|' + request.resource.data.difficulty &&
        request.resource.data.topic_primary == resource.data.topic_primary &&
        request.resource.data.id == resource.data.id &&
        request.resource.data.last_edited_by == vol().username
      );
    }
```
It is the `questions` rule with `chapter` replaced by `topic_primary` and without the `selected` / `excluded` checks (P3 docs lack them).
Deploy (idempotent, keeps the previous ruleset + undo command in backend/reports/):
```
node editor-hosting/delta-v7/deploy-p3-rules.mjs --dry     # writes editor-hosting/delta-v7/firestore.rules.new, deploys nothing
node editor-hosting/delta-v7/deploy-p3-rules.mjs
# undo: node backend/scripts/deploy-rules.mjs --restore <previous ruleset from backend/reports/rules-*-previous.json>
```
Later `backend/scripts/deploy-rules.mjs` runs keep the P3 rule (it keeps the live editor part byte for byte).
`backend/test-rules/editor.fixture.rules` (the editor snapshot) has the same rule and `merged.rules.test.ts` has P3 cases.

## Index (volunteers on P3 only; deploy before hosting, wait until READY)
`firestore.indexes.add.json`: `questions_p3` (access_key ASC, last_edited_at ASC), COLLECTION scope, database `default`. Same query shape as the
existing `questions` index (volunteer delta listeners: `access_key == k` + `last_edited_at > ...`, Timestamp and ISO-string variants). Live check
30 Nov 2026: only `entries` and `questions` indexes exist. The master's queries (whole collection; single-field range on `last_edited_at`) use
automatic indexes; no `orderBy` is used anywhere. Create with the merge into firestore.indexes.json + `firebase deploy --only firestore:indexes`, or
by adding the entry to `backend/firestore.indexes.json` and running `deploy-rules.mjs`. Not created yet.

## Deploy order
1. Rules: `node editor-hosting/delta-v7/deploy-p3-rules.mjs --dry`, review, then without `--dry`.
2. Index (above), wait for READY (only matters for volunteers).
3. Download the live files again and diff against `../delta-v6/` / this folder's base; re-apply on top if others changed them.
4. Hosting (keeps the live config and every other live file; `syncdelta.v1.js` stays):
   `node editor-hosting/deploy-editor.mjs editor-hosting/delta-v7/index.html=/index.html editor-hosting/delta-v7/app.v7.js=/app.v7.js`
   (add `--dry` first). The old `app.v6.js` stays on the site, unused.
5. Smoke test with the real login: master P6 list unchanged (3,547); switch to P3: 1,659 questions, filters, open a question with a figure
   and the source PDF viewer, save a test edit on one P3 question and check `last_edited_by/at` and `access_key` in the console (then revert it);
   reload P3 (few reads: delta path); switch back to P6. A volunteer on P3 gets the empty-list message (or their P3 keys' questions).

## Read estimates
P6: unchanged. P3 master: first load = 1,659 reads (+ 2 empty delta queries), later loads ~2 + edits since the marker. P3 skips the 4 meta/auth reads of
P6 and the open-reports listener. The first P3 load per device costs ~1,659 of the 50,000 daily reads; P6 first load is 3,547.

## Tested / not tested
Tested here: `node --check app.v7.js`; `syncdelta.test.mjs`; `test/p3switch.e2e.mjs` (Chromium via Playwright, the Firebase SDK replaced by in-memory
stubs `test/firebase-stubs.mjs`; no network to Firebase, no live data touched): page loads with no JS errors, switch renders and works, P6 reads only
`questions` + meta and keeps its marker key, P3 reads only `questions_p3` and no `meta/*`, P3 topics/years/paper filter/list meta/source line, P3 save writes
`questions_p3` with `access_key`, `topics`, string types and audit fields, P6 save unchanged, volunteer on P3 (empty message, in-scope save, topic locked),
choice remembered after reload. `test/rules-api-check.mjs`: 19 cases through the Firebase Rules *test* API (read-only) against live rules + the fragment
(all pass), and against the unmodified live rules (the two volunteer cases fail as expected, master passes through the catch-all).
Not tested: real sign-in and real Firestore data (no master password), the emulator-based `npm run test:rules` in backend (no firebase-tools / emulator in
this container; the new cases mirror the Rules-API ones), IndexedDB cache behaviour with the real SDK, Cloudinary figure/PDF loading in the viewer and crop
tool for P3 URLs, the composite index.

## Risks
- `app.v7.js` assumes P3 docs as imported (`topic_primary`, `difficulty`, `access_key`, `year` string). A P3 doc without `last_edited_at` is invisible to delta
  loads until Full refresh (the import stamped every doc).
- Switching banks reloads the page (one extra load per switch; cheap after the first because of the cache).
- The delta sync of P3 shares the 7-day full-reload rule of P6, per marker.
