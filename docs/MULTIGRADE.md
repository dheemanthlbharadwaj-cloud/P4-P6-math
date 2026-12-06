# P3–P6 in the game and the editor (owner request, 6 Dec 2026)

Owner: "update it to the webapp too, duplicate whatever UI we have for P6, make a different section to select/toggle,
check toggles in editor and webapp also."

## Contract (shared by all workstreams)
- `Grade = "P3" | "P4" | "P5" | "P6"`; `ACTIVE_GRADES = ["P3","P4","P5","P6"]` (packages/shared and backend/functions/src/shared).
- Editor source per grade: P6 `questions` (unchanged), P3 `questions_p3`, P4 `questions_p4`, P5 `questions_p5`
  (editor project primary-math-sg, database "default"). One helper `editorCollection(grade)` in packages/shared.
- P3–P5 docs have no subtopic and no `meta/topics|structure`: the map node (subtopic) of a P3–P5 question is its
  `topic_primary`; topic order = the grade's fixed topic list (content/extract-p3/validate.py TOPIC_LISTS / SKILL §9).
  Levels LV1–LV3 come from `difficulty` exactly as for P6. Records with `excluded: true` never exist in the editor (not imported).
- Bundles: `apps/mobile/assets/content/<grade>/` built by `content` (`npm run sync|build -- --grade P3|P4|P5|P6`), same
  format as P6. P6 bundle and its build must come out byte-identical (no P6 regression).
- Progress, stars, keys, wrong-list, patches, leaderboard rows are already keyed by grade: keep every P6 key/path unchanged.
- Backend: answer keys for all four grades; `getQuestionPatches` reads the grade's collection; profile grade validated
  against ACTIVE_GRADES. No deploy without the owner's go (Netlify credits): code + tests only, deploy is a separate step.
- App UI: a separate grade section (P3 | P4 | P5 | P6 toggle) reachable from the map screen header and Profile;
  switching changes `profile.grade`, the map, levels, practice and mini games show that grade's content; P6 stays default.
  Each grade's screens are the same components as P6 (duplicate behaviour, not new designs).
- Editor: delta-v8 switch P6 | P3 | P4 | P5 built on the live v7 (same rules as the P3 switch).
</content>
</invoke>
