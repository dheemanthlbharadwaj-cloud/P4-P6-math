---
name: catapult-math-athletes
description: Everything needed to work on Catapult Mathletes (cat-themed Singapore P6/PSLE math game; one Expo React Native codebase for web, Android and iOS; offline question bundle from the primary-math-sg editor Firestore with live edits; Netlify backend; Firebase Hosting web app; EAS over-the-air updates). Use for ANY task in this repo (app UI, map, cat, stars, content sync/build, question figures, editor writes, deploys, Android builds) and to learn how to get set up and get credentials in any environment or AI agent.
---

# Catapult Mathletes — working guide

**Start here, any agent or human:** run `npm run setup` (= `bash scripts/setup.sh`) in the repo root. It installs
everything, checks which credentials are present (never prints them), and `npm run doctor` reports what this
environment can do and the live status of every service. Flags: `--verify` (tests + typecheck), `--browser`
(Playwright Chromium), `--android` (Android SDK + release signing key), `--quick` (session-start hook).
`AGENTS.md` at the repo root is the short version of this guide.

## 0. Ground rules from the product owner (read first)
- **Do exactly what is asked. Never add unrequested changes** (restyling, extra badges, removed behaviours). Past
  mistakes the owner called out: swapping the gold "completed" node for a star, adding lock badges next to levels,
  pinning the cat to the timer board and losing its mood reactions. If something seems worth changing, ask first.
- **Work as the orchestrator** (owner request 2026-10): if your agent can run sub-agents, split the work and delegate
  it (a small/fast model for mechanical tasks, a stronger one when more is needed; Claude Code: Agent tool with
  `haiku` / `sonnet`, definitions in `.claude/agents/`). Fix the shared contract (types, API shapes) yourself first so
  sub-agents can work in parallel without editing the same files; then supervise, review their diffs and verify end
  to end (tests, live checks) yourself before deploying or reporting. Without sub-agents, do the same steps yourself.
- Never edit the owner's mindmap. `docs/WORKFLOW.md` is the spec derived from it.
- Never ask the user to paste tokens/keys/passwords into chat. Credentials go in environment settings (§3).
- Git: work on the branch you were given (historically `ccr-41770098-9l0q6b`; `main` is the default); no PR unless
  asked. No model names in commits/PRs/code. Add your agent's co-author trailer if it has one.
- Any bulk write to the editor bank must have a `--dry` run first and an undo manifest in `content/reports/`.
- **Netlify free plan: 300 credits/month, 15 per production deploy (that is what uses them up).** Deploy the backend only when backend code changed, batch changes into one deploy, and never redeploy the APK page without a new APK. `node backend/scripts/netlify-budget.mjs` shows the period's usage; both deploy scripts refuse when fewer than 45 credits would be left (`--force` overrides). **Function traffic also costs credits and the API has no balance:** on 21 Oct 2026 the deploy-count estimate said 60 left while the real balance was 0 (Netlify then blocks deploys: "Account credit usage exceeded"; the live site kept answering). The script now reads `grace_topup_granted_at` (Netlify's one-off grace top-up when credits run out) and reports `exhausted: true` / refuses deploys until the reset (`next_usage_period_start`, 7 Nov 2026 for this period). The web app is on Firebase Hosting and costs no Netlify credits.
- **Expo free plan: 60 CI minutes/month** (each OTA update run ≈ 15 min; sandboxes count too). Use `[eas skip]` on commits that don't need to reach phones. **Web deploys run on GitHub Actions** (`.github/workflows/deploy-web.yml`, keyless Google auth); no need to deploy the web app by hand after pushing app changes.
- Before claiming done: run tests, look at the result in a browser (web build), and report honestly.
- **No new APK builds until the owner asks (owner rule, 2026-10-17).** Android changes wait; installed APKs keep
  working through the backend's legacy sign-in (`LEGACY_AUTH_PROJECT_ID=primary-math-sg`, keep it set until a new APK
  that signs in to the student project is out).
- **Keep this skill current (owner rule, 2026-10-17): every change updates this file in the same commit.** New or
  changed behaviour → §1 "Current agreed behaviour"; new files/scripts → §2; credentials/deploys/limits → §0/§3;
  content or figure work → §5/§6; how you tested → §7; anything that went wrong and how it was fixed → §8. Owner
  decisions (and open questions you put to the owner) go in §9. Delegated agents must do the same, or the orchestrator
  does it before committing.
- **Two Firebase projects (LIVE since 18 Oct 2026):** the question editor stays in `primary-math-sg` (db `default`; backend only reads `questions` and writes `question_reports` there, via `editorDb`), all student data + student Auth move to their own project (working id `catapult-math-students`, db `(default)`, asia-southeast1), so app traffic can never use up the editor's quota. Until the switch the backend runs on the single old project.
- **Firebase is on the free Spark plan: 50,000 Firestore reads a day** (per project; before the migration shared with the editor; resets at midnight
  US Pacific = 15:00/16:00 SGT). When it runs out **every backend call returns 500** until the reset (happened
  16 Oct 2026). Design for few reads (the daily leaderboard and the patch cache exist for this), keep test runs small
  (one account per test agent, deleted afterwards), and never loop calls against the live backend.
- **Holding a web release:** a push that touches `apps/mobile/**` or `packages/shared/**` redeploys the web app. To push
  without deploying (e.g. app changes that need a backend deploy first), put `[skip ci]` in the head commit message;
  deploy later with the "Deploy web app" workflow (workflow_dispatch; GitHub MCP `actions_run_trigger`
  `run_workflow`, workflow `deploy-web.yml`, ref = the branch). Order for linked changes: backend first, then web.

## 1. What the product is

### Live services (what exists, where)
| Service | Where | Deployed by |
|---|---|---|
| Web app | https://catapult-mathletes.web.app (Firebase Hosting site in `primary-math-sg`) | **automatic**: GitHub Actions `.github/workflows/deploy-web.yml` on push (keyless auth); by hand: `web-preview.py` + `deploy-hosting.ts` |
| Backend API | https://catapult-math-athletes-api.netlify.app/api/<callable> (Netlify free plan) | `node backend/scripts/deploy-netlify.mjs` (15 Netlify credits each; guarded) |
| Database / auth | **Since 18 Oct 2026:** student project `catapult-math-students` (Auth + all student data, db `(default)`); `primary-math-sg` keeps only the editor (`questions` read, `question_reports` write) and, during the transition, still holds the sign-ins of installed APKs, which the backend accepts (`LEGACY_AUTH_PROJECT_ID`; keep until a new APK is out) | rules: `backend/scripts/deploy-rules.mjs` (merged, primary-math-sg) or `--project <id> --student-only`; setup `setup-project.mjs --student`; data move `migrate-students.mjs` |
| Question editor (source of truth) | https://primary-math-sg.web.app (separate codebase; student reports patched in by `backend/scripts/editor-reports.mjs`) | — |
| Phone updates (OTA) | Expo project dheems-team/catapult-math-athletes (id `ea8a1c9d-c3dd-4cac-903d-78956443efe9`), channel `preview` | **automatic**: EAS workflow `apps/mobile/.eas/workflows/publish-update.yml` on push (60 Expo CI min/month) |
| Android APK | **Sent to the owner directly as a file** (owner's choice: they share it themselves). The Netlify page https://catapult-math-athletes-download.netlify.app is archived (team-only). Current: **0.3.0 build 2** (`versionCode` 2, 17 Oct 2026) | built locally (`npm run setup -- --android`, docs/ANDROID.md); deliver the signed APK file to the owner; `deploy-apk.mjs` only if they ask for the page |
| Figures / PDFs | Cloudinary cloud `n9gn4u6k` | content scripts |
- Name: **Catapult Mathletes**. iOS + Android (Expo SDK 57, RN 0.86, expo-router, zustand persisted to
  AsyncStorage with key prefix `p6.`), fully offline question bank, AdMob rewarded ads, RevenueCat subscription.
- Grade P6 now (P4/P5 later as data; every path/type is keyed by `grade`).
- Map: each editor **chapter = one swipeable map page** (12 for P6; arrows, swipe, or the **Topics** button → side drawer listing every topic with levels done/total, tap = jump; `TopicPicker.tsx`, `logic/topicPicker.ts`); each **subtopic = a map node group** (62 for P6)
  with levels LV1/LV2/LV3 × 5 questions ("5-5-5").
- Live test web app : **https://catapult-mathletes.web.app**
  (separate from the question editor site `primary-math-sg.web.app`).

### Released 6 Dec 2026 (owner: "update it to the webapp", chose "new address + redirect")
Backend deployed (admin callables + P3-P6 multi-grade), web app with the P3 | P4 | P5 | P6 grade toggle live at
catapult-mathletes.web.app, old catapult-math-athletes.web.app is a 301 redirect (path and query kept). Not done from the
list below: step 3 (first admin) and step 4 (teacher/student live check). No OTA to phones yet ([eas skip]). APK 0.3.0 build 3 (P3-P6, optimized P3-P5 figures, 204 MB, release key SHA-256 4D:FB…22:2A verified) built 7 Dec 2026 on owner request and sent as a file.
### (history) Pending release: backend admin callables (waiting for the Netlify reset, 7 Nov 2026)
Built, reviewed and checked (23 Oct 2026); NOT live. The backend deploy was refused on 22 Oct ("Account credit usage
exceeded") and the new backend callables are held back until then.
Verified before the hold: all workspace tests and typechecks; `backend/netlify/scripts/e2e-classroom.mjs` 73/73 on the
emulators (classroom + admin + security edge cases); (the classroom screens have since moved to the separate Classroom web app, 2 Nov 2026).
Release steps on or after 7 Nov:
1. `node backend/scripts/netlify-budget.mjs` → `exhausted: false` (else wait; never `--force`).
2. `node backend/scripts/deploy-netlify.mjs` (one deploy, 15 credits), then
   `curl -s -X POST https://catapult-math-athletes-api.netlify.app/api/adminGetOverview -H 'content-type: application/json' -d '{"data":{}}'`
   → `unauthenticated` (not `Unknown function`).
3. First admin: `node backend/scripts/add-admin.mjs --project catapult-math-students --email <owner email> --name "<name>"`
   (an existing Google login is reused with no password; a new one gets a 0600 password file, never printed).
4. Short live check with a throwaway admin-made teacher + one student, then delete them (keep reads low).
5. Release the web app: run `.github/workflows/deploy-web.yml` (workflow_dispatch) on the branch. Since the 29 Oct rename it
   deploys to the NEW site **catapult-mathletes.web.app** (`deploy-hosting.ts` default). Check / and the Classroom tab load
   there and that sign-in works (the backend deploy in step 2 is what lets the new origin call the API).
5b. Then `node backend/scripts/redirect-old-site.mjs --dry` and without `--dry`: the old catapult-math-athletes.web.app
   becomes a 301 redirect to the new address (path and query kept). Students' progress is on the server, so they sign in
   again on the new address; a guest's on-device progress does not move across addresses (browser storage is per site).
6. Move this block into "Current agreed behaviour" / §9 as done.

### Current agreed behaviour (do not regress)
| Area | Rule |
|---|---|
| Unlock | Maps open for the topics marked learnt at sign-up; **none marked → topic 1's map opens** (`ensureGrade` in `src/store/progress.ts`). LV2 of any subtopic on a map unlocks only when **all LV1s on that map** are complete (5 stars); LV3 likewise needs all LV2s. `src/logic/unlock.ts` (`isLevelUnlocked`, `nextMapLevel`). |
| Key question | "Find the key" (`KeyModal.tsx`): the question is picked once per locked topic map and **stays the same until the key is earned**; "Not now"/closing/reopening shows the same one. Remembered in `useProgress.keyQuestions[grade][topicId]` (persisted, cleared by `reset`, i.e. per account), forgotten when the topic unlocks; if the remembered question is retired/missing from the content a new one is picked. After a **wrong answer** (owner decision 18 Oct 2026) an MCQ can be **tried again** ("Try again", same question, as often as they like; each wrong try costs **1 heart**, 0 hearts → the out-of-hearts pop-up with "Not now"); tried options stay red and can't be picked again; the right one is never shown. "Try another question" still swaps to a new random one and "Not now" stays. Typed key questions keep one try. Pure logic `logic/keyQuestion.ts` (tested). |
| Wrong answers | A wrong answer **never reveals the right answer** (owner rule, 18 Oct 2026, so students cannot copy it): no green correct MCQ option (only the picked wrong one is red), no "Answer: ..." line, no worked solution. Wrong message / -1 heart / cat mood unchanged. **MCQ retry (owner decision 18 Oct 2026, map levels and the key question only):** after a wrong MCQ pick the student gets "Try again" (same question, the wrong option stays red and is disabled, the right one still not revealed) or "Skip" (moves on); every wrong try costs 1 heart (spent once per pick in `submit`; the level-end result does not touch hearts); a right pick on a retry is green with the normal +1 star. Typed questions and mini games: one try, unchanged. Applies to levels, mini games (5-Minute Challenge, Unlimited Mistakes, all-wrong) and the KeyModal. Right answers unchanged (green, +1 star, answer line in mini games). **Exception:** Classroom "Practice (show answer)" (`app/practice/[topicId].tsx`) reveals then self-marks. Pure rule `logic/feedback.ts` (`showCorrectOption`, `showAnswerLines`, tested), used by `QuestionPanel`. |
| Level buttons | Colour by level: LV1 blue (`node.default`), LV2 green (`node.l2`), LV3 yellow (`node.l3`, not the star yellow). Under each button a row of **5 small stars** (`LevelStars`, one per question answered right). With all 5 the button becomes the original raised **gold star** (`uiAssets.node.gold`, from the map pack). Never a flat star icon. Number text `{i+1}`. **No lock badge.** |
| Map theme | Map N shows only island N of the pack on the river (yacht marina, flooded city, suburbia, military base, ice, mountains, volcano, city at night, garbage dump, theme park, industrial platform, space base). |
| Map layout | Even spacing; gaps only between level groups; subtopic labels never overlap buttons/cat (`pickRect` in `TopicMapPage.tsx`). Spots come from `theme/mapPaths.ts` (`spots`): `map-scenes.py` cuts the maps, then `apps/mobile/scripts/map-spots.py` places buttons exactly evenly (level-group jump = 2 steps) in open water. |
| Cat on map | At the **furthest completed level** (`lastDone`), else first; stands **beside** that button and never covers any button (`placeCat` in `src/logic/mapLayout.ts`, tested). |
| Friends on map | Up to 8 friends' cats, each beside the **furthest level that friend completed on that map** (same order as yours); none completed there → not shown. Server: `getLeaderboard` friends scope returns `friendSpots` (`logic/friendSpots.ts`, topics from `copy-shared.mjs`); app: `useFriends().spots` → `TopicMapPage` `friendSpots`. Real users only: no sample players anywhere. |
| Cat in questions | Mood images change for correct ("great job") / wrong; the 5-min board clock (`CatTimer`) shows only while mood is `thinking` (`CatCompanion.tsx`) and **restarts for every question** in a level (the 5-Minute Challenge mini-game keeps one clock for the whole challenge). |
| Board clock everywhere | Any `thinking` cat is at its board (`CatCompanion` → `CatTimer`), never the looping laptop animation: floating (portrait), top-bar cat in landscape/desktop (size 88), KeyModal, mini games (timed: round length via `timerTotal`). |
| Sketch pad | `Scratchpad.tsx`: web uses raw Pointer Events (coalesced Pencil samples, pointer capture, live path set via ref, no React render per point); palm rejection = touches ignored within 5 s of pen activity; native uses PanResponder with memoized layers. |
| Hearts | 10 per day, refilled at local midnight (`src/logic/daily.ts`), +3 per rewarded ad, no recovery timer. Constants in `packages/shared/src/gameRules.ts`. |
| Stars | `packages/shared/src/stars.ts` (app + backend use the same rules). Level = 5 questions, 5 stars. Typed questions get **one try per attempt**: right → its star (+1, once ever); wrong → −1 heart and it moves on (doesn't come back in that attempt). **MCQs can be retried until right** (owner decision 18 Oct 2026): each wrong try −1 heart, "Skip" moves on, and a right pick on a retry still earns the star (`logic/levelSession.ts`: one answer per question, the latest pick; the server marks that final response, so backend and `stars.ts` are unchanged and an old server/app works too). The next attempt shows **only the questions without a star** (`levelQuestionsToPlay`). All 5 → complete (star button). A complete level replays all 5; the first replay with all 5 right pays **one bonus star per level** (not shown by the button). Mini games: +1 per question right that was never attempted before. Practice: none. **The server marks every answer itself** (answer key generated from the bundle by `backend/functions/scripts/copy-shared.mjs`; `logic/marking.ts`); clients send responses, never "correct". Server records: users/{uid}/levelStars/{grade}_{level} {correct, bonus}, attempted. App: progress `correctIds` per level (merged with the server's `levelCorrectIds`), ledger `src/store/stars.ts`. |
| Leaderboard | Title "Catapult Mathletes"; race track (`RaceTrack.tsx`, `logic/raceTrack.ts`): only you + friends, x ∝ this month's stars, right = most, ~5 cats per screen, scrolls, ties in stacked lanes. Tabs Friends / School / Global (ranking = this month's stars). **Updates once a day at 23:55 SGT** (owner's choice, to save Firestore reads): `dailyBoardBuild` (Netlify `functions/board.mjs`) writes `leaderboardDaily/{date}/parts/*` + `leaderboardDaily/current`; `getLeaderboard` serves it from memory (`logic/dailyBoard.ts`), the caller's own row included; friends who joined since are read live. Below: Quests. |
| Daily quests | Leaderboard tab, above Quests (`DailyQuestsCard.tsx`, `DAILY_QUESTS` in gameRules.ts): answer 5/15/25 questions (any answer counts) → +1/+2/+3 stars, add a friend → +2; tap Claim (getDailyQuests / claimDailyQuest, SGT day). |
| Referral | Sign-up "Friend's code (optional)" (`store/referral.ts`); redeemed after bootstrap: inviter +5 (`REFERRAL_STARS`), new student +3 (`REFERRAL_WELCOME_STARS`), they become friends; map popup tells the result. |
| Quests | Lifetime stars 25/50/75/100/150/200 unlock quest-only looks (Rose, Golden Cap, Ocean, Royal Crown, Galaxy, Star Wizard; `QUESTS` in stars.ts). Claim → inventory (claimQuest callable); shown in the store as "Quest · N★", never sold. Skins: `scripts/cat-colors.py` (from the grey coat); hats: `scripts/quest-hats.py` (recolours). |
| Paywall | Heart icon, title "Unlimited hearts", no cat. |
| Buttons | Full black border all round (no coloured lip). |
| Screen sizes | Fill the whole window; layout by size class (`src/logic/screenClass.ts`, `useLayout()` in `theme/layout.ts`): phone (bottom tabs, one column, unchanged), tablet ≥700×500 (left icon rail, 2 card columns), desktop ≥1100×560 (left side menu with names, 3 card columns). Map: several topic maps side by side, each ≥380 wide, one title per map. Two panes side by side (Leaderboard ranking │ quests, Shop preview │ items, sign-in/onboarding cat │ form) only when the area is ≥900 wide. Questions: side by side in landscape, question over working space on portrait tablets; bigger picture/text on big screens. Never a centred phone column. |
| Editor edits | Edits in the question editor reach apps without a new bundle: `getQuestionPatches` (backend/functions/src/patches.ts) returns bundle questions edited after the bundle's snapshot (`last_edited_at`) from the per-instance patch cache (0 reads while warm, one incremental refresh per instance every 10 min, so editor edits reach apps in about 10 minutes), built by the same `content/src/question.ts` `docToQuestion` the build uses; retired = `excluded` or un-picked; `last_edited_at` is a Firestore Timestamp when saved by the editor app but an ISO string when written by our scripts, and a range query only matches its own type, so the backend runs both queries and merges (`mergeEditedPages`); the server marks with edited answers and `activeLevelIds` (`logic/patchCache.ts`). Content `npm run build` also writes `source-info.json` (snapshot time, figure sources, picks) that the backend needs: commit it with the bundle. |
| Notifications | Phone apps only (Android now, iOS later); the web app has none and never bundles `expo-notifications` (`src/services/notifications.ts` is the web no-op, `.native.ts` the real one; rules in `src/logic/notifications.ts`, tested). **Hearts full:** ONE notification (id `hearts-full`) at the next local midnight while hearts < 10 and not subscribed; cancelled when full/subscribed/off. **Practice reminder** (Profile > Reminders, **off by default**, then preselects 5:00 pm; time = −/+ buttons in 30-min steps 7:00 am to 9:30 pm; "hearts are full" toggle **on** by default): one notification per day (ids `practice-YYYY-MM-DD`) for the next 7 days at that time, never a repeating trigger; **today is skipped once the kid has answered a question today** (`lastPracticeDay` in `p6.notifications`, set by levels, mini games and practice). Rotating cat-themed lines using the cat's name, no guilt. Re-planned on start, on returning to the foreground, and when hearts, subscription, settings, cat name or practice change (`_layout.tsx` → `startNotifications`); signed out → all cancelled. **Permission** is asked only when a reminder is turned on or the first time hearts run out, never at first launch; denied → "Notifications are off for this app. Turn them on in your phone's Settings." Channel `reminders`. Tap opens the Map tab. Store `p6.notifications` is per account (reset with the others). No exact-alarm permissions. |
| Answer boxes | Typed answers are marked forgivingly (`packages/shared/src/answer.ts`: case, punctuation, labels like "Row 96, Column C" vs "96 C", key tokens in order; never looser on numbers; number + unit answers such as "22 cupcakes" accept the number). Under each open-ended box a small muted **format hint** (`answerFormatHint` in `answerHint.ts`: "Type a number (cupcakes)", "Type like: Row __, Column _"); hidden for MCQ, locked/view-only, and fraction answers (their helper row already explains). |
| Maths text | `RichText.tsx` + `logic/richLayout.ts`: fractions stacked with signs and whole numbers full size and centred on the bar; text wraps word by word; spaces around × ÷ + − = become no-break spaces between operands (`glueOperators`) so "2 ÷ 7" never splits. Litres show as capital **L** and millilitres as **mℓ** (owner, 18 Oct 2026; `litreSymbol` in `content/src/tokenizer.ts`, re-exported by question.ts; only right after a number, plain text only, never inside `$…$`; bare answer units l → L, ml → mℓ); typed answers accept l, L or ℓ (ml or mℓ). |
| Calculator | Calculator-allowed questions only. Portrait: bottom-sheet modal over the question (`CalculatorModal`). Landscape (question │ working space): `CalculatorPanel` covers the **working space, never the question**; panes under 420 px tall (landscape phones) use a compact layout (close + display left, keypad right) so every key fits. |
| Classroom (teachers) — backend | Contract `packages/shared/src/classroom.ts`; code `backend/functions/src/classroom.ts` (+ `logic/classroom|classAnalytics|milestones|qstats|levelStars|feedCache.ts`, tests `test/classroom.test.ts`). Teachers are Auth users of the STUDENT project with a `teachers/{uid}` doc (`node backend/scripts/add-teacher.mjs --project catapult-math-students --email … --name …`, password goes to a 0600 file, never to the terminal; `--disable`). All data is server-only (rules deny clients): `classes/{id}` (roster with birthdays, ≤60), `/posts`, `/tasks`, `/tasks/{id}/marks/{uid}`, `users/{uid}/qstats/{grade}` (+ `users/{uid}.classIds`, `.birthday`). **Teacher marks count like app answers** (`applyTaskMarks`): right → the question's star by `stars.ts` via the same `resolveLevelStars` as `submitLevelResult` (once ever, replay bonus once and never for a correction), wrong → `users/{uid}/wrong/{id}` bookmark (what Unlimited Mistakes reads) + qstats + the student's `homework` list; idempotent per (task, student, question); first mark = one attempt (`attempted/…`, leaderboard questionsDone). **qstats** (attempts, wrong, completed per map question) is one merge write in `submitLevelResult`, `submitMinigameResult` and marks. Diagnostics: one question per subtopic, level cycling LV1–3, max 12, deterministic (`pickDiagnostic`); in-app diagnostics are marked by `submitTaskAnswers` (unanswered = wrong, one submission per student). Auto posts: milestone on the first completion of a level and "levelled up to LVn" when the last LV(n−1) of a map completes (rule ported from `unlock.ts` to `logic/milestones.ts`), written to every class in `classIds` with fixed ids (never duplicated); birthday posts in the 00:00 SGT nightly from the class rosters (no user reads). **Writing / deleting teacher callables read the class fresh (1 read, `ownedClass(..., fresh)`)** so a teacher whose class an admin just moved can't act on it from the 60 s cache: `teacherSaveClass` rename, `teacherDeleteClass`, `teacherPost`, `teacherDeletePost`, `teacherCreateTask`, `teacherMarkTask`, `teacherSetBirthday`; read-only ones keep the cache. `users/{uid}.classIds` is changed with `update()` (arrayUnion / arrayRemove) and a missing user doc is ignored, so no stub `users` docs appear (`removeStudentFromClass`, `deleteClassCascade`); adding a student already on the roster still arrayUnions the class id (repairs drift). Reads are cached per instance (class docs 60 s, feeds 60 s incremental, analytics 5 min); the reads-per-call table is at the top of `classroom.ts`. Uploads: `teacherUploadSignature` signs Cloudinary params with `CLOUDINARY_SECRET` (Netlify env, set by `deploy-netlify.mjs` from the local env) into folder `p6maths/classroom/<classId>`. |
| Classroom (student, teacher, admin screens) | **Not in this app** (owner decision, 2 Nov 2026). The game app has no My class section, homework mini game, task test screen, `/teacher` or `/admin`; the Classroom tab is only mini games and practice. All classroom screens live in the separate Classroom web app (branch `classroom-web`). The backend rows (above and below) and the `packages/shared` contracts stay; that app uses them. |
| Classroom admin — backend | Owner dashboard backend (its UI is in the separate Classroom web app). Contract `packages/shared/src/admin.ts`; code `backend/functions/src/adminDashboard.ts` (named so because `src/admin.ts` is the Firebase Admin SDK setup), pure rules `logic/admin.ts`, tests `test/admin.test.ts` (+ the wiring check). Ten callables `adminGetOverview, adminSaveTeacher, adminSetTeacherActive, adminResetPassword, adminFindUser, adminSetUserDisabled, adminSaveClass, adminDeleteClass, adminAddStudent, adminRemoveStudent`, all listed in `netlify/handler.mjs` and exported from `index.ts`. Admins are Auth users of the STUDENT project with an `admins/{uid}` doc (`active`), created only by `node backend/scripts/add-admin.mjs --project catapult-math-students --email … --name … [--disable] [--reset-password] [--out-dir] [--dry]` (an email that already has a login, e.g. the owner's Google account, is reused and gets NO password unless `--reset-password`; a generated password goes to a 0600 file, never the terminal). `requireAdmin` reads `admins/{uid}` (cached 60 s per instance); `permission-denied` "Not an admin". Passwords (teacher create, reset) are 16+ readable chars from `crypto.randomInt`, set through `auth`, returned once in the response, never logged or stored. Class/roster work reuses the teacher code (`deleteClassCascade`, `addStudentToClassByCode`, `removeStudentFromClass` exported from `classroom.ts`, so `CLASS_LIMITS`, `users/{uid}.classIds` and the caches behave identically); admin reads the class fresh (1 read) before roster writes. `adminSaveClass` with a new/changed teacher requires that teacher to exist, be active and have < 30 classes. `adminSetTeacherActive` / `adminSetUserDisabled` refuse the caller's own uid and revoke refresh tokens when disabling; `adminSetUserDisabled` (disable only) also sets `teachers/{uid}.active=false` and clears the teacher cache, enabling leaves `active` as it was. **`adminResetPassword`, `adminSetUserDisabled` and `adminSetTeacherActive` refuse a target that has an `admins/{uid}` doc** (`failed-precondition` "Other admins are managed with add-admin.mjs"; resetting your own password is allowed; +1 read). **Disabled logins lose access at once:** the Netlify handler verifies tokens with `checkRevoked=true` for `admin*` and `teacher*` callables only (`needsRevocationCheck` in `logic/projects.ts`; one extra Auth call per call, student callables unchanged; the Auth emulator always checks, so only the unit test shows the difference). `adminSaveTeacher` takes an optional `uid`: with it the call only renames that teacher (`not-found` if missing, never creates or promotes a login, the stored email is kept; the dashboard's Rename uses it); promoting an existing login that is disabled is refused (`failed-precondition` "Enable this login first"). `adminFindUser` takes a friend code (`friendCodes/{CODE}`), an email (`getUserByEmail`) or a uid and returns at most one row (+ `users/{uid}`, `teachers/{uid}`); no "list all users". Every write appends an `adminLog` doc (`at, adminUid, action, target, detail`; no secrets; a failed log write is only reported on the server). Rules: `admins` and `adminLog` are covered by the deny-all catch-all (listed in `test-rules`). Reads-per-call table at the top of `adminDashboard.ts`. Caveat: in the old single-project mode (no `STUDENT_*` vars) `admins` is the question editor's own collection; run the dashboard only with the split projects (live since 18 Oct 2026). |
| Practice (Classroom) | "Practice (show answer)": reveal, then self-mark "I got it right / wrong". **No hearts, stars or wrong-answer bookmarks** (by design); it only counts as today's practice for reminders. |
| Content level rules | Per-subtopic picking rules in `content/src/subtopicRules.ts`: "Addition and Subtraction of Fractions and Mixed Numbers" levels exclude algebra and ×/÷ questions, prefer real add/subtract ones, and fill short levels from the nearest difficulty (build prints which). |
| Friends / profile | Entering your own friend code says "That's your own code. Ask your friend for theirs." Delete account (grown-up gate + type DELETE) deletes everything server-side, on every device, and takes the player off the saved daily leaderboard at once. Profile > Reminders shows on phones only. |
| Dev Tools | **Removed from every build** (owner, 24 Dec 2026): `src/dev/`, the floating button, "Open all levels" and `EXPO_PUBLIC_DEV_TOOLS` no longer exist. For tests seed the `p6.*` localStorage stores or use the emulators. |
| Question figures (web) | The web app ships NO figure bytes (Firebase Hosting transfer): `web-preview.py` writes `figures-<hash>.json` {question id → [Cloudinary URL, w, h]} from the committed `assets/content/P6/source-info.json` `figureSources` (the editor `figure_url` each bundled figure came from; kept in sync because `content build` rewrites it with the bundle) plus the pixel size of the committed `figures/*.webp`. URL = `…/image/upload/f_auto,q_auto,w_1200,c_limit/<version…>`; the page's `__P6_LOAD__` looks an id up in the map, `__P6_RELOAD__` (tap to retry) re-requests with a cache-busting `?retry=`; an id missing from the map shows the "Picture didn't load" box. Live patches with `figureUrl` still override. Phones keep their bundled packs (offline). |
| Grades (P3–P6) | **Chosen at sign-up** (`(onboarding)/grade.tsx`, no default; P3–P5 skip the PSLE step and never see a countdown). **Changing it (Profile > My level) is a fresh start** (client decision 24 Dec 2026, so all grades share one fair leaderboard): warning, then backend `changeGrade` wipes progress, wrong answers, attempted questions, class stats and all star counts + this month's leaderboard entry. Kept: login, name, school, friends, cat items, claimed quests, medals, hearts, subscription. Needs internet; same grade = no change; safe to retry. No grade toggle on the map any more. After a change `wallets.grade` makes the server refuse late results of the old grade; `users.gradeChangedAt` makes other devices start fresh too; grades picked with the old toggle are adopted once (`syncGrade`). Code: `services/grade.ts`, `logic/grades.ts`, `backend/functions/src/profile.ts`; check: `backend/netlify/scripts/e2e-grade.mjs` (emulators). Offers grades that have a bundle. |
| Start-up speed | Only the active grade's content loads at start-up (owner report 8 Dec 2026: "too laggy, takes forever to open" on the P3-P6 APK). `assets/content/index.ts` (generated by `content/src/output.ts` `writeRegistry`) holds one **loader per grade**; `contentFor(grade)` requires that grade's questions.json, curriculum.json and figure store on first use and caches it, other grades load when the student switches. The background figure unpack (`prefetchGradeFigures`, `_layout.tsx`) covers the **active grade only**, starts ~3 s after the first screen is interactive and yields every 40 checks (the other grades' figures are extracted when a question needs them, offline as before). Map: `TopicMapPage` memoises node state, spots and trail dots; `getLevelIds` uses the cached retired-id set. Behaviour unchanged. |
| Google sign-in (Android) | Flow logic in `src/logic/googleFlow.ts` (tested), thin native wrapper `services/googleNative.android.ts`; client ids unchanged. Each tap first resets the Google client (`signOut` + `configure`), `signIn()` has a 120 s timeout (busy spinner always clears; a picker that never settles gives "Google sign-in took too long"), an earlier unsettled signIn gets 1.5 s to finish, a picker that closes in < 0.7 s or `IN_PROGRESS` is retried once after a reset before it is reported, Firebase's `signInWithCredential` has a 30 s cap. Messages: invalid Firebase credential for the Google token stays "Google accepted you, but our sign-in server refused the Google token (code invalid-audience)" (usually the web client id must be safelisted in the student project), `IN_PROGRESS` "already open ... close the app and open it again, or use email". |
| Question figures | Figure only; only text allowed is labels inside the figure. Parts separated by question text are cropped separately and stacked; text that can't be cropped out is whited out. Never under/over-crop. |

## 2. Repo map
```
packages/shared/   @p6/shared   types.ts, gameRules.ts, answer.ts (answer checking), api.ts (callable contract), classroom.ts (classroom contract: teachers, classes, posts, tasks, marks, analytics), admin.ts (owner dashboard contract)
content/           @p6/content  editor Firestore → raw snapshot → app bundle
  src/sync.ts        sync + credentials (loadCredentials, accessToken, makeDispatcher for HTTPS_PROXY); reads `editorCollection(grade)` (P6 `questions`, P3-P5 `questions_p3|p4|p5`)
  src/source.ts      normalizeDocs: for P3-P5 (no subtopic/chapter in the docs) subtopic = topic_primary, chapter_no = index in shared GRADE_TOPIC_ORDER (so every topic is one map node, in the fixed order); topicsFor(grade)
  src/build.ts       build bundle; figure lookup = raw/<grade>/figures/<sanitizedId>.{webp,png,jpg,jpeg,gif} (first hit wins)
  scripts/apply-recrops.ts   upload re-cropped figures to Cloudinary + PATCH figure_url (dry run + undo manifest)
  scripts/fix-options.ts     example of a targeted editor fix (π options)
  recrops/P6/        verified re-cropped figure PNGs named <questionId>.png (input for apply-recrops)
  reports/           audit + undo manifests for every editor write
  raw/               (git-ignored) snapshot + downloaded figures + figures/.sources.json URL manifest
backend/           student backend in the editor project primary-math-sg (Spark; Firestore db "default", rules merged with the editor's); functions/ = backend code, run on Netlify via netlify/ (see backend/README.md)
apps/mobile/       Expo app
  app/               routes: (onboarding)/, (tabs)/map|classroom|leaderboard|store|profile, level/[grade], practice/[topicId], minigame/[mode]
  src/components/    TopicMapPage, CatCompanion, CatTimer, CatAvatar, QuestionPanel, Paywall, Calculator, ui.tsx, FigureViewer, RichText…
  src/logic/         grades (toggle order/learnt filter), unlock, daily, timer, calculator, psle, strokes, levelSession (vitest tests alongside)
  src/store/         player (hearts), progress, profile, cosmetics, friends, queue, wrong…
                     stars/quests (lifetime → 24/49/…, lock/unlock quests), star rules (forget starred levels / attempted
                     questions), leaderboard (set/clear school)…. There are no sample players: friends, school and
                     global boards show only real users from the backend
  src/theme/         assets.ts (uiAssets), cats.ts (catMoodImage), mapPaths.ts (generated), colors.ts
  assets/content/<P3|P4|P5|P6>/ GENERATED bundle (index.ts registry lists the grades that exist with one lazy loader per grade; GradeButtons reads it): questions.json, curriculum.json, source-info.json, figures/*.webp + manifest.json (only content/ writes here); figpacks/ = packs built on npm install (gitignored; the packs are the ONLY figure bytes the native app ships, the loose figures/*.webp are not bundled and the web build loads Cloudinary). Figure encoding is `toWebp` in content/src/output.ts: max 1000 px wide, grey pictures = 16 grey levels + lossless WebP (max 8/255 off the source; was lossy q75, up to ~37 off), real-colour pictures stay colour lossy q75. P3-P5 rebuilt this way 7 Dec 2026 (figpacks 21.8/42.1/43.7 MB -> 14.3/25.3/23.6); P6 NOT re-encoded yet: content/raw/P6 does not exist here, re-encode by `npm run sync -- --grade P6 && npm run build -- --grade P6` (check a before/after sheet first)
  scripts/web-preview.py   build dist-preview/ (web pictures come from Cloudinary via figures-<hash>.json, no figure files; covers every grade that has a bundle, P6 keys = question id, other grades "<grade>:<id>" = `webFigureKey` in useFigure.ts)
  scripts/deploy-hosting.ts  deploy a folder to Firebase Hosting site via REST
  scripts/map-layers.py    one-off: render river + 12 themed islands from the pack PSD into map-pack/layers/ (committed)
  scripts/map-scenes.py    map-bg-N.webp = river + ONLY chapter N's island (1 yacht marina … 12 space base), + route, aspects
  scripts/map-spots.py     even button spots per map from map-bg-N.webp (run after map-scenes.py)
editor-hosting/    the question editor's hosting files: live copy (17 Oct 2026) + delta-v6 = read-saving change (local cache,
                   only edits since last sync; DEPLOYED 18 Oct 2026, index access_key+last_edited_at built). Deploy editor
                   files ONLY with editor-hosting/deploy-editor.mjs (keeps the live config + every live file; pull + diff live first)
                   delta-v7 = P3 bank in the editor (30 Nov 2026, PREPARED, not deployed): "P6 | P3" switch, collection questions_p3,
                   own topics/years/sync markers; needs the questions_p3 rule (delta-v7/deploy-p3-rules.mjs) + index first; see its CHANGES.md
docs/              WORKFLOW.md (spec), ARCHITECTURE.md (contract), OPEN_QUESTIONS.md
design/source-assets/  originals not shipped; map-pack/pack.zip = the artist's map pack ("Game Level Map for Water Games":
                   full river map PNG/PSD, per-island PNGs, separated object layers); map-pack/layers/ = river.png,
                   island-N.png, layers.json rendered from its PSD (what map-scenes.py uses).
.claude/agents/    backend-builder, frontend-builder, integrator agent definitions
```

## 3. Access & credentials (by environment)
Never commit keys. `.gitignore` already covers `.env*`, `service-account*.json`, `*-firebase-adminsdk-*.json`.

| What | Env var(s) the code reads | Needed for | Role / notes |
|---|---|---|---|
| Editor Firestore + Hosting service account | `FIREBASE_SERVICE_ACCOUNT_B64` (base64 of key JSON, preferred: single line), or `FIREBASE_SERVICE_ACCOUNT_JSON`, or `GOOGLE_APPLICATION_CREDENTIALS` (path) | `content sync`, editor writes (apply-recrops, fix-options), `deploy-hosting.ts` | Project `primary-math-sg`. Read-only (Cloud Datastore Viewer) is enough for sync; editor writes need Datastore User; deploy needs **Firebase Hosting Admin**. |
| Cloudinary signed uploads | `CLOUDINARY_SECRET` (key defaults to `465242564664612`, override with `CLOUDINARY_KEY`) | uploading figures (`apply-recrops.ts`); **also on Netlify** for the classroom's `teacherUploadSignature` (answer sheets → `p6maths/classroom/<classId>`): `deploy-netlify.mjs` copies it from the local env (never printed); without it the callable answers `failed-precondition` | Cloud name `n9gn4u6k`. Edited figures live at `p6maths/figures_edited/<id>_recrop`; source PDFs at `p6maths/pdfs<year>/…` (raw resources, public URLs `https://res.cloudinary.com/n9gn4u6k/raw/upload/<public_id>`). |
| App runtime config | `EXPO_PUBLIC_FIREBASE_*`, `EXPO_PUBLIC_REVENUECAT_*_KEY`, `EXPO_PUBLIC_ADMOB_*` (app ids + rewarded unit ids), `EXPO_PUBLIC_GOOGLE_*_CLIENT_ID`, `EXPO_PUBLIC_BUNDLE_ID` | real builds | Placeholders (Google test ad ids, `PLACEHOLDER`) keep builds working; see `app.config.ts`. |
| EAS / stores | `EXPO_TOKEN` (Expo access token, environment settings), Apple/Google accounts | store builds | One codebase for web, Android, iOS. App ID `sg.catapultmathathletes.app` (permanent once in a store). Profiles in `apps/mobile/eas.json` (development / preview = installable APK / production). Test ads (Google sample ids) until real AdMob ids are set. Android blocks storage/overlay/camera/mic permissions (Families policy). Phones lock portrait outside questions; tablets rotate freely. Placeholder icon `assets/ui/app-icon.png` + `adaptive-icon.png`. Google sign-in on Android is native (`@react-native-google-signin/google-signin`, `src/services/googleNative.android.ts`): `configure({webClientId})` with the web client id, plus an Android OAuth client registered for the release key SHA-1 (a new signing key needs its SHA-1 added in Firebase). iOS needs `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` (also enables the library's config plugin). Native change shipped as version 0.2.0. |
| Android signing key | Firestore `app_secrets/android-signing` (master-only by rules): `keystore_p12_b64`, `password`, `alias` (catapult), SHA-1 95:5C:9B:…:4F:E3, SHA-256 4D:FB:23:…:22:2A | every APK/AAB | Same key forever, or installs/updates break. Read it with the setup service account into a 0700 dir outside the repo (never print it); local builds inject it via `android.injected.signing.*` Gradle properties (`node scripts/android-key.mjs`, then `--write-gradle-props`; check it printed "wrote signing properties"; `--remove-gradle-props` afterwards). **Always check the built APK with `apksigner verify --print-certs`: SHA-256 must be 4dfb2351…cff9222a.** Without the properties Gradle silently signs with the debug key (17 Oct 2026: caught before sending); for EAS upload it as the Android keystore. Netlify/Secret Manager are not options (free plan / no billing). |
| Android APK + updates | `docs/ANDROID.md` | testers | Expo project dheems-team/catapult-math-athletes (id ea8a1c9d-…, GitHub linked, base dir apps/mobile). Push touching apps/mobile or packages/shared → `.eas/workflows/publish-update.yml` publishes an OTA update to channel `preview` (`[eas skip]` to skip). Native change → bump `version`, build APK locally. Same native code but OTA unavailable (Expo CI minutes used up until 1 Nov 2026) → new APK with the **same `version`** and a higher `android.versionCode` (installs over the old one; all copies keep taking OTA updates). Then `node apps/mobile/scripts/deploy-apk.mjs` → https://catapult-math-athletes-download.netlify.app. Figures ship as packs (`build-figpacks.mjs`, postinstall): EAS updates allow max 1000 assets. |
| Student project (in progress) | `STUDENT_PROJECT_ID`, `STUDENT_SETUP_SERVICE_ACCOUNT_B64` (Owner on the student project); on Netlify: `STUDENT_SERVICE_ACCOUNT_B64`, `STUDENT_DATABASE_ID` (`(default)`), `EDITOR_SERVICE_ACCOUNT_B64`, `EDITOR_DATABASE_ID` (`default`), `LEGACY_AUTH_PROJECT_ID` (`primary-math-sg`) | `migrate-students.mjs`, `setup-project.mjs --student`, `deploy-rules.mjs --student-only`, `deploy-netlify.mjs` | Without the STUDENT_* vars the backend uses `BACKEND_SERVICE_ACCOUNT_B64` + `FIRESTORE_DATABASE_ID` as before. |
| Backend | `FIREBASE_SERVICE_ACCOUNT_B64` (Owner on primary-math-sg), `NETLIFY_AUTH_TOKEN` | `backend/scripts/setup-project.mjs`, `deploy-rules.mjs` (merges student rules into the editor's), `editor-reports.mjs` (student reports in the editor), `deploy-netlify.mjs`, `add-teacher.mjs` (classroom teacher logins in the student project) | Same project as the editor, Spark (no billing); API on Netlify's free plan. Steps in backend/README.md. |

### Cloud agent containers (Claude Code on the web, Codex cloud, other hosted agents)
- `npm run setup` works there too; `npm run doctor` shows what is missing. Cloud setup scripts can call
  `bash scripts/setup.sh` (Claude Code: `.claude/settings.json` runs `--quick` on session start).
- Add secrets in the environment settings (Claude Code: session title bar → cloud environment menu → **Edit** →
  environment variables; Codex / others: their environment's secret settings) (`FIREBASE_SERVICE_ACCOUNT_B64`, `CLOUDINARY_SECRET`, …). **Only sessions started after the change see
  them** — an already-running session must spawn a new session (same environment) or the user starts one.
- Check presence without printing values: `env | cut -d= -f1 | grep -x CLOUDINARY_SECRET`.
- Outbound HTTPS goes through `HTTPS_PROXY` (CA: `NODE_EXTRA_CA_CERTS`). Node code must use `makeDispatcher()`
  (undici `ProxyAgent`) — already done in sync/deploy/apply scripts. The network policy must allow
  `firestore.googleapis.com`, `oauth2.googleapis.com`, `firebasehosting.googleapis.com`, `api.cloudinary.com`,
  `res.cloudinary.com`. A 403 from the proxy = host not allowed → change the environment's network setting.
- The safety layer blocks typing a secret literally into a command (e.g. `curl -u key:secret`). Always read it from
  the env var inside the script.
- Chromium for Playwright: `/opt/pw-browsers/chromium` (never `playwright install`); playwright module may be at
  `/opt/node-tools/node_modules/playwright`.
- GitHub access depends on the agent (Claude Code cloud: no `gh`, use GitHub MCP tools). Push: `git push -u origin <branch>` with retries on network errors.
- Disk is a fixed allowance; delete `dist-web-raw/`, `dist-preview/`, caches if "no space left".

### Local machine (Mac/Linux)
- Node 22 (`.nvmrc`), Python 3 with `pillow numpy scipy` (+ `pymupdf opencv-python-headless pytesseract` for figure work, `tesseract` binary).
- Put the service-account key outside the repo and `export GOOGLE_APPLICATION_CREDENTIALS=/path/key.json`
  (or `FIREBASE_SERVICE_ACCOUNT_B64=$(base64 -w0 key.json)`); `export CLOUDINARY_SECRET=…` in your shell profile or a
  git-ignored `.env` you `source`.
- No proxy needed (code only uses one when `HTTPS_PROXY` is set).
- Phone builds need a dev client (ads/IAP native modules): `cd apps/mobile && npx expo run:ios|run:android` or
  `eas build --profile development`.

### Desktop agents (Claude desktop/Cowork, Cursor, Copilot, Gemini CLI, Codex CLI …)
- Same env var names. If the agent can't hold env secrets, the user runs the one credentialed command locally
  (e.g. `CLOUDINARY_SECRET=… npx tsx scripts/apply-recrops.ts recrops/P6`) — prepare everything else and the exact
  command. The `anthropic-skills:p6-maths-editor` skill covers the editor web app (primary-math-sg) itself.

## 4. Everyday commands
```bash
npm run setup                                 # install + checks (bash scripts/setup.sh; --verify --browser --android)
npm run doctor                                # what works here + live service status
npm test                                      # all workspaces (vitest) + backend functions
cd apps/mobile && npm test && npx tsc --noEmit
cd content && npm test

# content
cd content && npm run sync -- --grade P6      # editor → content/raw/P6 (snapshot + figures; re-downloads a figure only when its URL changed)
cd content && npm run audit -- --grade P6     # → content/reports/P6-audit.md
cd content && npm run build -- --grade P6     # → apps/mobile/assets/content/P6 (prints "Built P6: N questions … 62 subtopics …")
# same for --grade P3 | P4 | P5 (P3 = 1,659 questions, 11 map nodes; P4 = 2,729, 12; reads questions_p3 / questions_p4 once per sync)

# web test build + deploy (needs Hosting Admin service account)
cd apps/mobile && python3 scripts/web-preview.py
cd ../../content && npx tsx ../apps/mobile/scripts/deploy-hosting.ts ../apps/mobile/dist-preview
# serve locally instead: cd apps/mobile/dist-preview && python3 -m http.server 8080

# map scenes (after new map art or chapter changes)
cd apps/mobile && python3 scripts/map-scenes.py   # from map-pack/layers; rewrites map-bg-N.webp, mapPaths.ts, aspects in assets.ts (~20 s)
cd apps/mobile && python3 scripts/map-spots.py assets/content/P6/curriculum.json   # then: even button spots (~2 min)
```

## 5. The editor question bank (source of truth for content)
- Firestore project `primary-math-sg`, **database id `default`** (literally, not `(default)`), collection
  `questions`, doc id `{year}_{source_id}`. REST base:
  `https://firestore.googleapis.com/v1/projects/primary-math-sg/databases/default/documents/questions/<id>`.
- Writes: REST `PATCH …?updateMask.fieldPaths=<field>` with a service-account JWT (scope `cloud-platform`), stamp
  `last_edited_by` (e.g. `"app-recrop"`), always re-read live before writing, save `{id, old, new}` undo JSON in
  `content/reports/`. Pattern: `content/scripts/apply-recrops.ts`, `fix-options.ts`.
- Schema highlights: `difficulty` LV1|LV2|LV3 (LV1 = all MCQ), `question_type`, `question`, `question_parts`,
  `answer*`, `options{"1".."4"}`, `answer_key`, `figure_url` (Cloudinary), `verified`, `has_error`, `selected`,
  `selected_rank`, `chapter`, `chapter_no` (99 = removed), `source_pdf_url`, `source_pdf_page`. LaTeX in `$…$`;
  currency uses fullwidth `＄`.
- Editor's own `selected: true` picks fill the levels first; the rest is deterministic scoring (see ARCHITECTURE.md).

## 6. Question figure workflow (what "fixed" means and how it was done)
Goal: image shows only the figure (+ its labels). Method used for the 2026-10 clean-up (188 flagged → 184 re-cropped):
1. Find figures containing question text: OCR every figure (`pytesseract image_to_data`, run with
   `OMP_THREAD_LIMIT=1` and 4 processes — otherwise extremely slow; write results incrementally to jsonl).
   Flag lines that match the question stem/options or page furniture ("Go on to the next page", "[2 marks]", sgexam…).
2. **Review every flagged figure by eye** on gridded contact sheets (grid in tenths) next to its stem/options;
   automatic cleaning was unreliable (removed table rows, left half sentences) — do not trust it.
3. Decide per figure: list of crop boxes (stacked top→bottom with a white gap), `[]` keep, `pdf` (re-cut from source
   PDF because the scan itself is cut off), or `drop` (figure not needed). Add white-out rectangles for text that
   can't be cropped away.
4. Re-cut from PDF: download the source PDF (Cloudinary raw `p6maths/pdfs<year>/…` or `source_pdf_url`), locate the
   page by OpenCV template matching (`cv2.matchTemplate` TM_CCOEFF_NORMED over scales) of the old figure against
   pages rendered with PyMuPDF at ~50 dpi, then crop at 170 dpi.
5. Build: trim to ink (+10px), stack parts, save PNG; make 4×4 contact sheets and zoom views; fix any clipped label
   or leftover text; repeat until clean. Answer options that the app already shows as text/fractions must NOT be in
   the image (visual-option MCQs keep them).
6. Ship: copy PNGs to `content/raw/P6/figures/<id>.png` (png beats jpg in lookup), `npm run build`, commit bundle;
   save PNGs to `content/recrops/P6/<questionId>.png`; push to editor with
   `npx tsx scripts/apply-recrops.ts recrops/P6 --dry` then without `--dry` (needs `CLOUDINARY_SECRET` + service
   account). Then `npm run sync && npm run build` so raw/bundle match the editor.
Note: scratch tools for this (OCR scan, gridded sheets, zoom, crop builder) lived in the session scratchpad and are
not in the repo — recreate from the description above if needed.

**Cut-off audit, 16–17 Oct 2026** (testers: "many photos are cut, esp. angles"): all 1,644 bundle figures checked,
**421 re-cut and applied** (report + per-chapter fixed-id tables: `content/reports/figure-cut-audit-2026-10-16.md`;
undo: `content/reports/figure-cut-recrops-undo-2026-10-17.json`). Method:
- Candidates = dark ink within 3 px of an image edge (841); then **every figure reviewed by eye** (the by-eye pass also
  found wrong/blank images, ~90 of the 421). OCR was too noisy on scans.
- Before/after sheets: "before" must be the image the app ships, `git show HEAD:apps/mobile/assets/content/P6/figures/<id>.webp`,
  never `content/raw/...` (it gets overwritten by the new file).
- PDFs: `source_pdf_url` is null for many 2024–2026 questions; match the PDF by year + school name and check by eye.
  Template-match scores below ~0.5 are unreliable: leave those for a human.
- Apply **only the new recrops**: copy just those PNGs into a scratch folder and run apply-recrops on that folder
  (`recrops/P6` holds every recrop ever made; re-applying old ones re-uploads them). `git diff --name-only
  --diff-filter=A <before> HEAD -- content/recrops/P6` lists the new ones.
- After applying, the live API serves the new `figureUrl`s as patches within ~10 min; but **deploy the backend with
  the rebuilt bundle the same day** (see §8: otherwise every cold start re-reads all the edits). Also run `npm run sync && npm run build` so the offline bundle/APK carry them (content version
  stays the same when only figures change).
- Left for a human (see the report): 2023_Temasek_P1A_Q10, 2024_Rosyth_P1_Q30 (cut, PDF match too weak);
  2022_MGS_P1_Q24, 2022_MGS_P2_Q17, 2022_Catholic_P2_Q15 (image has no figure: remove it in the editor);
  2026_TN_P1_25, 2024_RedSwastika_P1_Q20 (label cut in the scan itself).
- **Non-figure editor edits** (answer key, option texts, stems) go through `content/scripts/apply-edits.ts`: it applies a JSON list
  `[{id, field, old, new, reason}]` (e.g. `content/reports/tester-fixes-2026-10-18.json`; `field` = `answer_key`, `question`,
  `options.2` …). Run `npx tsx scripts/apply-edits.ts <file> --dry` first; it re-reads each doc live, refuses everything when
  live != `old`, stamps `last_edited_by` "app-tester-fix" + `last_edited_at`, and writes `reports/edits-undo-<stamp>.json`.
  Prepared 18 Oct 2026 (tester round, NOT yet applied: editor over read quota): 2026_Raffles_Girls_P1A_Q09 key 2 -> 3 (marking
  scheme Q9 = 3; M's V is a right angle), Catholic High Q09 / MGS Paya Lebar Q10 picture-option texts -> "Visual option N",
  Ai Tong Q06 stem loses "Use the information below to answer Questions 6 and 7." Re-cuts in `content/recrops/P6/`: Red Swastika 2025 Q11
  and Ai Tong 2026 Q11 (full grid border), ACS Junior 2025 Q07 (prism + 3 cm + incomplete net), Catholic High 2026 Q09,
  MGS Paya Lebar 2025 Q10 (nets (1)-(4)); apply with apply-recrops on a folder holding just those five.

**Mismatch review, 18 Oct 2026** (reviewers looked at each question next to its figure; ~33 flagged, 16 re-cut, 3 figures removed, 2 text fixes; table per id in
`content/reports/figure-cut-audit-2026-10-16.md` "Mismatch review 18 Oct", fixes in `content/reports/figure-mismatch-fixes-2026-10-18.json`, not yet applied). Method:
find the question's page by OCR of its text (word overlap per page, not by template-matching the old figure: a low match score is a false alarm as often as a real
mismatch), look at page and shipped figure side by side, then decide: ok / re-cut (wrong or incomplete picture, also stacked parts such as Figure A + B or table + graph) /
remove (`figure_url` null + `figure.required` false in the edit list; the paper really has no picture) / text fix (only when OUR text differs from the paper).
Lessons: "figure" shown can be another question's (Nan Hua 2026 Q7/Q8 carried Q12/Q13; SCGS 2021 reused 2022's pictures); a question whose paper
figure exists is NOT text only (Catholic 2022 Q15 bolt/nut); the editor can hold text copied from another school (2026_RG_P2_10 = Red Swastika's muffin question);
ids with spaces (`2023_St Nicholas_P2_Q2`) keep the space in `recrops/P6/` and `apply-edits` but `_` in `raw/P6/figures/`. After removing a figure delete its raw file
before `npm run build`. Recrops that overwrote earlier ones (`git status` shows them as modified) must be applied too.

## 7. Testing the app in a browser
- `web-preview.py` → `dist-preview/`; serve with `python3 -m http.server PORT`; drive with Playwright
  (Chromium path above). Dev Tools are gone: seed the `p6.*` localStorage stores instead.
- Check: map colours/gold nodes/no lock badges, cat position, label overlap, level flow, cat moods, paywall,
  question figures.
- **Guest build for measuring**: `EXPO_PUBLIC_FIREBASE_API_KEY=PLACEHOLDER python3 scripts/web-preview.py` makes a build without sign-in; seed `localStorage` `p6.profile` = `{state:{uid:"guest",onboarded:true,grade:"P6",...},version:0}` (and `p6.dev` `{state:{openAllLevels:true}}`) and block non-localhost requests; wait for the text "swipe for more topics" = map visible. web-preview.py deletes the tracked `assets/content/P6/figures/index.web.ts`: `git checkout` it afterwards.
- **Without an account or backend** (fast, no Firestore reads): `npx expo export --platform web --output-dir <scratch>`,
  serve with a static server that falls back to `index.html`, seed localStorage (`p6.profile` guest profile,
  `p6.progress` with topics unlocked), block non-localhost requests in Playwright. Used to check the Topics picker and
  the landscape calculator (17 Oct 2026). Don't leave build output in the repo.
- **QA sweep of the live web app** (owner asked for it): several small-model test agents in parallel, one area each
  (sign-up/profile/delete; map/topics/levels; leaderboard/quests/shop/friends; classroom/practice/calculator), **one
  account each** (`qa-<area>-<digits>@example.com`, credentials saved in the scratchpad) deleted through Profile at
  the end; screenshots at 390×844, 844×390 and 1280×800; report bugs with screenshots, no code changes. The
  orchestrator verifies each finding (several were by design) before fixing.

## 8. Troubleshooting
- Editor UI edits never reach apps (live edits missing) -> `last_edited_at` type mismatch: the editor saves a Timestamp, our scripts an ISO string; `getQuestionPatches` must query both types (fixed in `patches.ts`; keep it when touching the patch code).
- `No Firebase credentials found` → set one of the §3 env vars (new session in cloud).
- Proxy 403 / ECONNRESET in cloud → host not in network allowlist; see `/root/.ccr/README.md`.
- `sharp` install issues → optionalDependencies pin linux/darwin binaries; reinstall in `content/`.
- Bundle contains stale figure → raw file still old; check `content/raw/P6/figures/.sources.json` and that the
  editor `figure_url` changed; delete the raw file and re-sync.
- Background shell commands time out at 30 min by default; long OCR/render jobs must save progress incrementally.
- **Firebase Hosting "8 GB of 10 GB monthly"** (18 Oct 2026) = download transfer of the web app, not Firestore. Cause:
  the web start-up downloaded ALL figure packs (~29 MB) on every first visit (every test browser too). Fixed first by Range requests (first visit ~1.5 MB); since 18 Oct 2026 the web build
  ships no figure bytes at all: pictures load from Cloudinary (see "Question figures (web)"; start-up fetches only `figures-<hash>.json`, ~26 KB gzipped).
  Cloudinary free plan: 25 credits/month (1 credit = 1 GB delivery or 1,000 transformations); each distinct f_auto URL is transformed once, then cached. Watch it if web traffic grows.
  Hosting keeps at most 10 versions of catapult-math-athletes (`maxVersions`). Test the web app on LOCAL builds
  (`expo export` / web-preview.py + a local server) and keep live-site test runs few: each fresh browser downloads the app.
- **Every backend call returns 500, or the question editor won't let you sign in** → check the Firestore daily read
  quota first (Spark plan; the editor needs reads to log in too). Quick test: any REST read returns 429 "Quota limit
  exceeded". Per-source read counts (Cloud Monitoring) need billing, so they can't be checked on Spark.
- **Big editor edits make every backend cold start expensive** (17 Oct 2026: 421 figure fixes → quota gone again the
  same day). Each fresh Netlify instance reads every question edited since the backend's bundled snapshot
  (`patchCache`). After any bulk editor write: `cd content && npm run sync && npm run build`, commit, then deploy the
  backend once so its snapshot is newer than the edits (cold start back to ~1 read).
- **Every backend call returns 500** → check the Firestore daily read quota first (Spark plan). Wait for the reset
  (~15:00 SGT) or enable billing; nothing else fixes it.
- **APK signed with the wrong key** (SHA-256 not 4dfb2351…) → the signing Gradle properties were missing; fetch the
  key (`node scripts/android-key.mjs`), `--write-gradle-props`, rebuild (incremental, a few minutes), verify again.
- **Gradle `createBundleReleaseJsAndAssets` fails with no error** → something rewrote app files (e.g. a content build)
  while Metro was bundling; just run it again with nothing else writing.
- **Android APK slow to open (8 Dec 2026):** the registry required all four grades' JSON (~7.5 MB) and the figure stores at start-up, and a background job unpacked every figure of every grade (~4,700 file checks and writes) while the map was drawing. Fixed by lazy per-grade loaders and active-grade-only, delayed figure unpack (see "Start-up speed"). Web measure (Playwright, seeded guest, P6, 4x CPU throttle): map visible 2.2 s -> 1.6 s; P3 2.1 s -> 1.3 s; JS heap 44 -> 36 MB. Device gain is larger (Hermes parse/IO); not measured on a phone.
- **Android Google sign-in hangs (8 Dec 2026):** the native `signIn()` promise sometimes never settled (no picker), the next tap then said "already open" (IN_PROGRESS), and a later one "Wrong email or password" (Firebase invalid-credential for the Google token, which needs the owner to safelist the web client id in the student project; build 4 already maps it to its own message). Needs a new APK to take effect (native module wrapper is JS, so an OTA update to 0.3.0 builds also works).
- Test agents report "BackHandler is not supported on web", "useNativeDriver is not supported" and `net::ERR_ABORTED`
  on `/`: harmless web noise, not bugs.

## 9. Owner decisions and open questions (keep up to date)
- **P4 and P5 (owner, 30 Nov 2026: "proceed in the same manner"):** same pipeline, tools made grade-aware (`GRADE=P4|P5` for validate.py, import.mjs, check_live.mjs, download_all.sh; per-grade SPEC/AGENT_TASK/CROP_FIX/REVIEW_TASK files in content/extract-p3/). Ids `{year}_P4_{School}_EOY_Q{NN}`, collections `questions_p4` / `questions_p5`, output in `content/extract-p4/` and `content/extract-p5/`, Cloudinary `p6maths/p4|p5/`. Topic lists (MOE syllabus, chosen by Claude to mirror the approved P3 list): P4 Whole Numbers; Factors and Multiples; Four Operations; Fractions; Decimals; Money; Time; Area and Perimeter; Angles; Rectangles and Squares; Line Symmetry; Tables and Line Graphs. P5 Whole Numbers; Fractions; Decimals; Percentage; Ratio; Rate; Area of Triangle; Volume of Cube and Cuboid; Angles; Triangles; Parallelogram, Rhombus and Trapezium; Average. Papers: P4 66, P5 63 EOY/SA2 papers 2021-2025 on sgtestpaper.com.
- **P4 extraction (Dec 2026):** 66 papers structured; 2025_Rosyth and 2025_StNicholas dropped as duplicates of their 2023 papers (`content/extract-p4/output/duplicates.json`). Crop-fix and answer review done (248 flagged ids; key misprints overruled where the printed question proves the key wrong, each noted in `answer_check`). Records can carry `"excluded": true` + `excluded_reason` (question flawed or missing in the printed paper): validate.py keeps them for numbering only, import.mjs and check_live.mjs skip them. Excluded in P4: 2023_Nanyang Q26/Q27 (page missing from the PDF), 2024_RedSwastika Q20 (no correct option), 2023_StHilda Q37 (text/figure contradict). Import: 2,729 questions, 64 papers, into `questions_p4`. OCR note: run tesseract with `OMP_THREAD_LIMIT=1` when OCRing papers in parallel (otherwise threads oversubscribe and runs stall). Owner (5 Dec 2026): use cheaper models for bulk agent work; Haiku proved too weak for paper structuring (unsolved answers), so structuring and answer review use Sonnet, crop fixes Haiku.
- **P3-P6 in the game, content and backend (owner request, 6 Dec 2026, contract `docs/MULTIGRADE.md`):** `Grade` = P3|P4|P5|P6, `ACTIVE_GRADES` all four, `editorCollection(grade)` and `GRADE_TOPIC_ORDER` (P3/P4/P5 fixed topic lists = validate.py TOPIC_LISTS) in `packages/shared/src/types.ts`. Content: `npm run sync|build -- --grade P3|P4|P5`; P3-P5 map node = `topic_primary`, topic order from the list, levels from `difficulty`, figures from `figure_url` as for P6, no `meta/*` docs. **Built 6 Dec 2026:** P3 (1,659 questions, 1,621 auto-markable, 586 figures, 11 nodes, shortfall only Angles LV3 by 4) and P4 (2,729, 2,611, 1,199 figures, 12 nodes, shortfall only Line Symmetry LV3 by 5); the P3/P4 snapshots were each read once. **P5 not synced yet** (still in review). P6 is untouched: the old and new pipeline give identical P6 mock bundles (no P6 snapshot is kept in `content/raw`, so a rebuild from the real snapshot was not possible without a sync). Backend (code + tests only, NOT deployed, Netlify credits): `copy-shared.mjs` now takes every `assets/content/P3..P6` (answer keys, patch meta, topics per grade), `getQuestionPatches` and the marking patch view read `editorCollection(grade)`, `reportQuestion` looks the question up in the grade's collection, grade validation = `ACTIVE_GRADES`. Deploy the backend only after the P5 sync/build, in one batch.
- **Editor P4/P5 banks (owner request, 6 Dec 2026; PREPARED, NOT deployed):** `editor-hosting/delta-v8/` on the live v7: switch **P6 | P3 | P4 | P5**; the v7 `IS_P3` branches became one per-bank config (`BANKS`: collection `questions_p3|p4|p5`, fixed topic list = `content/extract-p3/validate.py` TOPIC_LISTS, years 2021-2025, sync marker `qsync:<uid>:p3|p4|p5:...`, `?bank=P4` etc.). Same behaviour as P3 (master-only, no rules or index change: master works through the live catch-all, volunteers denied; no volunteer access dashboard). P6 and P3 behaviour unchanged. Chromium tests with Firebase stubs (`test/banks.e2e.mjs`) pass: each bank reads only its own collection. Deploy command and steps: `editor-hosting/delta-v8/CHANGES.md`.
- **P3 bank (owner, 26 Nov 2026):** extend to P3–P5, starting with P3 End-of-Year papers 2021–2026 (sgtestpaper.com). Pipeline in `content/extract-p3/` (see its SPEC.md): cheap tesseract OCR + page/question index first, one structuring agent per paper that opens page images only for doubts, deterministic figure crops (labels kept, intruding text whited out, never over-cropped). Ids `{year}_P3_{School}_EOY_Q{NN}`, 11 fixed P3 topics, own collection `questions_p3` in the editor project (P6 `questions` and the game's sync untouched). Pilot 2025 Henry Park: 30 questions, 11 figures, all crops correct; one answer-key error caught (Q27b). **Extraction done 27 Nov 2026:** 51 papers (2021–2025; 3 undated reprints dropped, see output/duplicates.json), 1,659 questions in `content/extract-p3/output/<paper>/questions.json` with figure crops (crop-fix pass: manual grid crops for the automatic cropper's misses, shared figures via `figure_ref`), `validate.py` 0 problems. Owner review list: `content/extract-p3/REVIEW.md` (21 key disagreements, 2 low, 3 drawing). **Imported 28 Nov 2026 (owner OK):** every flagged answer re-solved from the page images by review agents (key errors corrected, drawing answers written, `answer_type: drawing`); `content/extract-p3/import.mjs` uploaded 577 figures + 51 PDFs to Cloudinary `p6maths/p3/{figures,pdfs}` and wrote 1,659 docs to `questions_p3` (create-only; undo manifest `content/reports/p3-import-undo-*.json`). Checks: `validate.py` 0 problems; `check_live.mjs --rounds 3` clean (every field matches, 628 URLs live, P6 bank still 3,547 with no P3 ids); blind re-solve of a random 40 (`sample40_report.md`): 40/40 answers right. Confidence: 1,654 high, 5 medium (illegible scans). Not yet shown in the editor or the game. **Editor support prepared 30 Nov 2026 (owner request, NOT deployed; owner deploys rules and hosting):** `editor-hosting/delta-v7/` (built on the live app.v6.js of 30 Nov): top-bar **P6 | P3** switch (master and volunteers; remembered in localStorage `editor_bank`, switching reloads), P3 reads/writes only `questions_p3`, never `meta/topics|structure`, its own 11 topics + years 2021-2025, own delta-sync markers (`qsync:<uid>:p3:...`; P6 markers untouched), topic = `topic_primary` (no subtopic/selected/removed), every save keeps `access_key = topic_primary|difficulty`, `topics`/`topic_primaries`/`multitopic` and the audit fields in step, types stay strings (year, answer, answer_key), grade shown in list meta + source line, volunteer access dashboard and student reports P6 only; a volunteer without P3 keys sees an empty list with a message. Live rules had NO `questions_p3` rule (master worked through the catch-all, volunteers denied): rule fragment + `deploy-p3-rules.mjs` (`--dry` first; undo manifest in backend/reports), fixture + `merged.rules.test.ts` cases added; index `questions_p3 (access_key, last_edited_at)` listed in `delta-v7/firestore.indexes.add.json` (volunteers only; not created). Tested with Firebase stubs in Chromium and the Rules test API; real sign-in/data and the emulator tests not run. Deploy order and steps: `editor-hosting/delta-v7/CHANGES.md`. Not yet shown in the game.
- **Classroom out of the game app (owner, 2 Nov 2026):** teacher dashboard, admin dashboard, My class, homework mini game and the task test screen were removed from `apps/mobile` (code, routes, store, services, api wrappers); the Classroom tab is back to mini games and practice. Classroom lives in the separate Classroom web app (branch `classroom-web`). `backend/` and `packages/shared` are unchanged.
- **Web address (owner, 29 Oct 2026): https://catapult-mathletes.web.app** (Hosting site `catapult-mathletes` in `primary-math-sg`, created 29 Oct; Firebase Auth authorized domains added in both projects; backend CORS allows it from the next backend deploy). Switch-over happens with the 7 Nov release (steps above); until then the live app stays on catapult-math-athletes.web.app, which afterwards only redirects.
- **Name (owner, 29 Oct 2026): "Catapult Mathletes"** everywhere people see it (app name, web title, dashboards, share text, login files). Technical ids are unchanged on purpose: URLs (catapult-mathletes.web.app, -api.netlify.app), Expo slug `catapult-math-athletes`, Android package / bundle id, Firebase projects, this skill's folder name. The phone launcher name changes only with the next APK (no APK until the owner asks); in-app text arrives by OTA.
| Date | Decision / question | Status |
|---|---|---|
| 2026-10-16 | Leaderboard updates once a day at 23:55 SGT to save Firestore reads | done (§1 Leaderboard) |
| 2026-10-16 | Map: a way to jump to any topic (tester) → Topics side drawer | done |
| 2026-10-16 | APKs go to the owner directly; the Netlify download page stays archived | in force |
| 2026-10-17 | Update this skill with every change | in force (§0) |
| 2026-10-17 | Daily quests count questions only when a level is finished (answers in a quit level don't count). Keep or count every answer? | asked, awaiting owner |
| 2026-10-17 | Shop: no "you need N stars" message for unaffordable items; some hat names truncated | asked, awaiting owner |
| 2026-10-17 | Dev Tools button visible in the live web app / tester APK. Turn off before launch? | removed everywhere 24 Dec 2026 |
| 2026-10-17 | Editor and student app in separate Firebase projects (own 50k reads/day each); same web address kept | **student project `catapult-math-students` (#310686010335) created by the owner and set up 17 Oct**: Firestore `(default)` asia-southeast1, email + Google sign-in, authorized domains incl. catapult-mathletes.web.app, web app 1:310686010335:web:237d76dcb76e24c729d26a, Android app (SHA-256 added; SHA-1 refused because the Android OAuth client for package + release SHA-1 already lives in primary-math-sg → the app keeps primary-math-sg's Google web client id `762269301954-vt974…` for Google sign-in, which must be **safelisted** in the student project: Auth → Google → "Safelist client IDs from external projects"), runtime SA catapult-backend@catapult-math-students, rules + indexes deployed. App config ready in `apps/mobile/firebase.web.students.json` (swap in at the switch). Auth dry run: 9 students to move, 2 editor accounts stay. **SWITCHED 18 Oct 2026 07:30 UTC:** 9 students (5 password, 4 Google) + 327 docs migrated (`backend/reports/migrate-students-2026-10-18*`), backend deployed with STUDENT_PROJECT_ID (LEGACY_AUTH_PROJECT_ID=primary-math-sg kept for installed APKs), first daily board built there, web app config swapped (`apps/mobile/firebase.web.json` = student project; Google client stays primary-math-sg's, safelisted). Re-run `migrate-students.mjs --skip-firestore` later to pick up accounts made on old APKs. |
| 2026-10-17 | No new APKs until the owner asks; Google client 762269301954-vt974… safelisted in catapult-math-students by the owner | in force / done |
| 2026-10-17 | Leaving sign-up halfway restarts it at the name step | reported to owner |
| 2026-10-17 | Student data and Auth move to their own Firebase project (separate free quota; editor stays in primary-math-sg) | in progress; migration script written, not yet run |
| 2026-10-18 | MCQ retry until right in map levels and the key question: each wrong try −1 heart, "Skip"/"Not now"/"Try another question" any time, tried options stay red, right answer never revealed, a right pick on a retry still earns the star; typed questions and mini games unchanged | done (app only; no backend change) |
| 2026-12-08 | Dev Tools "Open all levels" toggle for beta testing; start-up speed (lazy grade content); robust Android Google sign-in (reset, timeout, retry) | done in code, not yet in an APK / OTA (no commit, no build until the owner asks) |
| 2026-10-16 | Enable Blaze billing on primary-math-sg so the read quota can't take the backend down | recommended, awaiting owner |
- **P6 beta fix pass (8 Dec 2026).** 258 beta-flagged P6 questions were re-checked against the original papers. Only high-confidence results were applied: 112 fixes and 14 exclusions (`excluded: true`), written with `content/scripts/apply-beta-fixes.mjs`. Each fix was first checked with `check-beta-fixes.ts`. Undo manifest: `content/reports/p6-beta-fix-undo-1796748147614.json`. The fixes reach apps as live patches. Held back: 2026_CH_P2_15 (the answer can't be auto-marked), 2022_MGS_P2_Q7 (the graph reading is ambiguous) and all medium-confidence fixes. Moving off-topic questions to other topics or levels is still only a proposal.
- **P6 "Comparing and Ordering Numbers" LV1 (owner, 9 Dec 2026):** the grid-area question 2021_Nanyang_P1A_Q07 was replaced by 2021_NanChiau_P1A_Q01 (five million, one hundred and twenty thousand in numerals). Editor: the area question was retagged to Triangles/Squares/Rectangles › Area and Perimeter of Composite Figures and un-picked, and the new question was picked (`selected_rank` 1). Undo: `content/reports/p6-retag-undo-*.json`. Bundle: curriculum.json and source-info.json were edited by hand (same content version), so the next `sync && build` gives the same result. The backend was redeployed so the new question counts.
- **Retry for typed questions (owner, 9 Dec 2026):** after a wrong answer in a map level, typed (open) questions now also get "Try again" or "Skip", the same as MCQs (`canRetry` in `logic/levelSession.ts`). Each wrong try costs 1 heart, the right answer is never shown, and a right answer on a retry still earns the star. Mini games and the key question keep their old rule. App only: the server marks the final response, so the backend doesn't change. This replaces "Typed questions get one try" in the Stars and Wrong answers rows above.
- **Backend deploys are on hold until the owner finishes beta testing (9 Dec 2026).** Content changes go to the web app (bundle) only. Remind the owner to deploy the backend once all beta issues are fixed: content edits after 9 Dec 2026 need a `deploy-netlify.mjs` run before they count on the server.
- **Optimisation and bug pass (11 Dec 2026, owner request).**
  - **Web start-up:** questions are no longer built into the JS. `web-preview.py` writes a temporary `assets/content/index.web.ts` that reads `globalThis.__P6_CONTENT__(grade)`, and puts each grade in its own `content-<grade>-<hash>.json`, long-cached by `deploy-hosting.ts`. The page downloads the student's grade (from `p6.profile` in localStorage, else P6) before start-up and the other grades 4 s later; a grade asked for sooner is fetched synchronously. The entry JS went from 10.2 MB to 3.1 MB. `web-preview.py` now restores the tracked P6 `figures/index.web.ts` instead of deleting it. Phones are unchanged.
  - **App fixes:**
    - Sign-out keeps `lastUid`, so a different account signing in next starts clean; it used to inherit the previous student's progress and offline queue.
    - The rewarded-ad 20 s timeout now only covers loading.
    - Every API call times out after 30 s, so a hung request no longer blocks syncing.
    - The leaderboard ignores a slower reply from a tab already left.
    - A grade switch during a patch refresh refreshes again for the new grade.
    - A result queued during a flush is sent right after it.
  - **Shared:** "1.5." (a full stop after a decimal) is accepted like "5.".
  - **Backend, in code only, NOT deployed (owner: no backend deploys until beta testing ends):**
    - P3 subtopic ids were rejected by `SUBTOPIC_RE` (`p[4-6]`), so every P3 level result failed and P3 worksheets could not be made. Both regexes are now `p[3-6]`.
    - Mini-game `questionsDone` now counts only distinct real question ids.
    - **Deploy these with the post-beta backend deploy.**
  - **Open, not changed:**
    - "simplest form" fraction answers accept unreduced fractions (owner decision: marking is forgiving).
    - Referral stars skip `totalStars`.
    - A question edited so it can't be auto-marked stays in its level.
    - The extra reads per call noted in the 11 Dec backend audit.
- **Beta pass 2 (11 Dec 2026, owner): the first 3 topics (Numbers to 10 Million, Four Operations of Whole Numbers, Decimals; sheet rows 1-36).**
  - **How it was run:** `content/scripts/export-beta.mts` exported the levels as the app shows them now. Sonnet agents solved every question and checked figures and papers. I verified each change, ran a browser display check of all 180 questions (no errors, all figures load), and filled Levels!M:O in the beta sheet.
  - **Editor changes:**
    - Fixed: 2024_Rosyth_P2_Q17 (paper wording), 2024_ACSJ_P2_Q12 (part (c) answer 509) and 2023_SCGS_P1A_Q11 (option 4 was printed like option 2).
    - Excluded: 2026_SN_P2_14 and 2024_MGS_P2_Q14 (each lacks the figure one part needs).
    - Undo manifest: `content/reports/p6-beta-fix-undo-1796988700841.json`.
  - **Swaps:** 17 off-topic or repeated questions were swapped for verified on-topic spares, in the bundle (curriculum.json main/pool, source-info selected) and in the editor (`selected`, `selected_rank`). Undo manifest: `content/reports/p6-swap-undo-*.json`. Some spares are tagged LV2 but sit in an LV1/LV3 level, so a rebuild may move them; check after the next `sync && build`.
  - **Not real issues (the app marks them right):** "13,000", "27 %" and "589.0". Part prompts that look "missing" from a stem are shown separately as the parts.
  - **Still open:** the "to review" items noted in the sheet.
  - **Backend:** not deployed. The swapped-in questions only count for stars after the post-beta backend deploy.
  - **Second round, the same day (owner: use my sheet format, and resolve the "to review" items yourself):**
    - **Sheet format (owner's):** Status = "No issues" or "Fixed N issue(s)". "What was difficult?" = a short phrase in a student's voice, or "-" (Summary!G). Rows the owner typed are not overwritten.
    - **Editor wording fixes** (undo manifest `p6-beta-fix-undo-1796989523754.json`):
      - 2021_CATHOLIC_P2_Q17: "follow a pattern"; 450/274 confirmed by the answer key.
      - 2025_AiTong_P2_Q16 (a): who had the most money = Candy. The old answer had to be typed exactly as "Least: Mabel; Most: Candy".
      - 2023_Nanyang_P2_Q13 (a): asks for the amount, 116.
      - 2026_CH_P2_15 (a): asks for the number of tiles, 16.
    - **7 more swaps:**
      - HP_P1_24 → AIT_P2_Q1
      - SCGS_P1A_Q15 → Nanyang_P1A_Q15
      - Methodist_Girls_P1A_Q06 → "St Nicholas_P2_Q1"
      - MGS_P1_Q17 → SCGS_P1_Q25
      - RG_P1_19 → Temasek_P1_Q16
      - SN_P2_14 → ROS_P2_Q13 (Decimals Comparing, Ordering, Rounding and Patterns LV3)
      - MGS_P2_Q14 → PEIHWA_P2_Q07 (same level)
    - **Kept:** the NanHua line graph (2023_NanHua_P2_Q17), whose key is right when the graph is read by grid units.
- **Beta pass 3 (12 Dec 2026, owner): Triangles/Squares/Rectangles and Fractions (sheet rows 37-66).** Same process as pass 2.
  - **Editor changes** (undo `p6-beta-fix-undo-1797054972683.json`):
    - 10 fixes:
      - 2024_Tao_Nan_P1A_Q08: key 2.
      - 2022_MGS_P2_Q7 (a): Week 3, matching the school key.
      - 2026_TN_P2_10: fraction 15/28 and graph values.
      - 2025_RafflesGirls_P2_Q5: 1/2, as on the paper.
      - 2026_CH_P1_Q26_26: PQRST.
      - 2026_ACS_P1B_Q28: says the shaded part is a square.
      - 2025_RafflesGirls_P2_Q9: T/W instead of A/B.
      - 2026_NH_P2_15: defines U.
      - 2024_Henry_Park_P1A_Q11: intro sentence restored.
      - 2025_RedSwastika_P2_Q5: stem text cleaned.
    - 1 exclusion: 2023_ACSJ_P1_Q29 (graph unreadable, key conflicts).
  - **Figure:** 2024_Rosyth_P2_Q9 showed another question's figure. It was re-cropped from the paper (page 26) with `apply-recrops.ts`. The bundle webp and `figureSources` were updated (undo `p6-recrop-rosyth-undo.json`).
  - **Swaps:** 10, with editor `selected` updated.
  - **Left as "Needs fix" (no checked spare):**
    - 2023_Ai_Tong_P1A_Q15 (an angle question).
    - "Finding the Length of Squares" LV1 (all questions are grid parallel/perpendicular lines: a tagging problem).
    - Fractions add/sub LV3 (too easy, conversions).
    - 2024_SCGS_P2_Q5 (our reading gives 30 cm², the school key 22.5; kept as the key).
  - **Wrong stored answers flagged in spares (pool) but not fixed yet:** 2025_TaoNan_P2_Q1, 2024_Raffles_P2_Q10, 2024_TaoNan_P2_Q4, 2024_Rosyth_P2_Q2, 2026_MGS_P2_11, 2021_Nan_Hua_P1A_Q13.
- **Beta pass 4 (13-14 Dec 2026, owner): Ratio and Rate, and Percentage (sheet rows 67-99).** Same process. The agents hit the weekly limit once and were resumed after the reset.
  - **Editor changes** (undo `p6-beta-fix-undo-1797178520202.json`):
    - Fixed 2024_PeiChun_P2_Q11 (a): 45%. The gridlines are 4 apart, so Day 2 leaves 44.
    - Excluded 2024_Henry_Park_P2_Q7: the Oct-Dec points sit between gridlines, and the paper has no key.
    - Excluded 2026_AT_P1_29: South Korea's share can't be worked out; the original paper is the same.
  - **11 swaps** of off-topic or repeated questions, each solved and marking-checked (undo `p6-swap-undo-1797178544099.json`).
  - **Left as is:** Percentage Conversions LV3 still has 3 discount/GST questions (no checked LV3 spare).
- **Beta pass 5, the last one (16 Dec 2026, owner): Angles, Circles, Volume, Data Representation, Algebra (sheet rows 100-186).** Same process; the P6 beta review is now complete (rows 1-186).
  - **Editor changes** (undo `p6-beta-fix-undo-1797414692751.json`), 14 fixes:
    - Wrong keys: 2025_NanHua_P1_Q29 (a) 112°; 2023_SCGS_P2_Q12 (b)/(c) were swapped (20°, 80°); 2025_Nanyang_P2_Q15 (c) "is; is not; trapezium" (+ stem "GAOF is a rhombus").
    - Wording/missing information: 2025_RafflesGirls_P2_Q12 (b) JMN; 2026_AT_P2_03 (a) "reflex angle DCG" (no x on the figure); 2025_ACSJ_P2_Q13 "BA = BH"; 2026_RS_P2_11 PQRS; 2024_SCGS_P2_Q17 "AB is the diagonal"; 2022_Tao_Nan_P2_Q17 264 cm is the gap between the wheels; 2023_Nanyang_P2_Q12 "she painted all the faces"; 2025_StNicholas_P1_Q22 June-September average 190; 2026_ACS_P2_Q7 stem was empty; 2026_MGS_P2_15 Andy bought 5 adult tickets.
    - Marking: 2024_MGS_P2_Q11 (a) "∠GFB or ∠BFG".
  - **16 swaps** (bundle curriculum.json/source-info.json + editor `selected`/`selected_rank`, undo `p6-swap-undo-*.json` of 16 Dec): off-topic, repeated-template, mis-levelled, "measure on the screen" and unanswerable questions.
  - **Marking limits found (not fixed):** text answers with several valid forms can't be listed in the editor's answer field when the "or" list is over 5 words / 40 characters (answerSpec `isShort`, else not auto-markable): 2024_Raffles_P1_Q17 accepts only "CD and FE"; 2025_MGSPayaLebar_P2_Q11 (c) only "15 cm and 5 cm" (25 and 3 also fit). Angle names typed without "∠" ("GFB") are not matched to "∠GFB".
  - **Still open:** 27 figure re-crops listed in the sheet (Levels!N "To re-crop", Status "... figures to re-crop"), e.g. 2025_RafflesGirls_P2_Q16 lost the 35 cm label, 2025_NanHua_P1_Q27 lost the A-D labels, 2023_MGS_P2_Q12 lost 60 cm, 2026_NY_P1_24 prints the answers. Measure-with-a-protractor/ruler levels (Measuring Angles LV1/LV2) stay as they are. 2024_ACSJ_P1A_Q11 live key option 2 vs bundle option 4: owner to check. 2025_HenryPark_P1_Q21 (one-step) stays in Prisms and Pyramids LV3 (no checked spare).
  - **Shipped (owner, 16 Dec 2026):** pass 5 pushed to `ccr-41770098-9l0q6b` (web app redeployed by the Action) and the backend redeployed with `deploy-netlify.mjs` (smoke test OK). This post-beta deploy also carries the P3 subtopic and mini-game `questionsDone` fixes from 11 Dec. The backend deploy hold is over.
- **Beta figure pass (17 Dec 2026, owner "do it"):** the 34 figures flagged in pass 5 were fixed: 33 re-cut (21 from the source papers at 170 dpi) or cleaned (question text cropped, handwriting/printed answers whited out, e.g. 2026_NY_P1_24 no longer shows 72°/53°, 2025_NanHua_P2_Q9 no longer draws the Shop C bar). Uploaded with `apply-recrops.ts` (undo `content/reports/p6-beta-recrops-undo-2026-12-17.json`, PNGs in `content/recrops/P6/`); the bundle webps were re-encoded with `toWebp` and `source-info.json` `figureSources` updated in place (no full sync). Not fixable: 2023_PeiChun_P2_Q11 (the paper scan itself has the gaps and the handwritten "8 ?"; needs a redrawn figure or exclusion). Note: 2026_MGS_P2_14's stem never says the quarter-circle radius is 20 cm (only tick marks).
- **P6 beta check, 19–22 Dec 2026 (handover):** 786 questions checked, about 160 flagged (Drive doc "Catapult beta check 19 Dec 2026 (error list)").
  - **Marking:** `packages/shared/src/answerExtra.ts` adds forgiving matchers, called from `answer.ts`. They accept algebra written another way (checked by evaluating at random points), lists in any order (only for plain words or ascending whole numbers), day and time spellings ("Mon", "7:05"), unit conversions (ml/l, mm/cm/m/km, g/kg, ¢/$), leading label words ("Figure B"), and rounded decimals of repeating percentages. They only ever add accepted answers. `backend/functions/scripts/copy-shared.mjs` copies the file to the backend. Simplest form and mixed numbers are still not enforced (owner's choice).
  - **Repeated part prompts:** `apps/mobile/src/logic/partLabel.ts` `labelInStem` hides a part's label when the stem already contains it. The "(a)" tag and the input box always show.
  - **Data and swaps:**
    - 62 editor fixes (wrong keys, wording, exclusions of measuring and unsolvable questions).
    - 34 level-fit swaps (on-topic, answer-checked spares; row 30 skipped because its spare can't be auto-marked).
    - 46 figures re-cut or cleaned.
    - Undo manifests are in `content/reports/p6-beta-fix-undo-*`, `p6-swap-undo-1797651959062.json` and `p6-beta-recrops-undo-2026-12-19.json`.
  - **Re-check of the 160 edited questions (22 Dec):** 2 wording fixes were applied (2025_TaoNan_P2_Q7, 2023_MGS_P1_Q30).
    - A suggested key change for 2026_St_Nicholas_P1A_Q17 was rejected: 84 is right.
    - 2024_SCGS_P2_Q5 changed to 30 cm² (22 Dec). The school key says 22.5, but that counts triangle EGH as shaded, and the figure shows it unshaded. With EF = 2/5 BC the geometry gives AGH = 30.
    - 14 figures were cleaned on 22 Dec (handwriting erased, clipped labels restored, stray text cut, missing tile figures added; undo `content/reports/p6-beta-recrops-undo-2026-12-22.json`). 2024_Henry_Park_P1A_Q11 stays excluded. The list was (handwriting, clipped labels, stray text): 2022_Catholic_High_P1A_Q14, 2023_SCGS_P2_Q13, 2023_Temasek_P2_Q13, 2026_Methodist_Girls_P1A_Q10, 2025_TaoNan_P2_Q10, 2025_StNicholas_P1_Q22, 2025_NanHua_P2_Q13, 2026_CH_P2_15, 2021_NANHUA_P2_Q12, 2024_Tao_Nan_P1A_Q08, 2024_Henry_Park_P1A_Q11 (already excluded), 2023_ACSJ_P2_Q17, 2023_PeiChun_P2_Q10, 2024_Catholic_High_P2_Q3, 2024_ACSP_P2_Q4.
  - **Bundle and backend refreshed 22 Dec (later):** the P6 bundle was re-synced and rebuilt from the editor (3,304 questions, version cfb3ff6ea5f9dc6d), so the app's offline copy and the backend's baked levels and answers include every fix, swap, exclusion and figure above. The backend was redeployed after that (15 more credits, 225 left).
  - **Phones:** the over-the-air update was published 22 Dec (Expo workflow run by hand from commit 2340e045, channel `preview`, runtime 0.3.0, update group 140fe867). APK 0.3.0 phones get it on their next launch.
  - **Live:** the backend was deployed 22 Dec (15 credits), so it carries the new checker and the patches. The web app was deployed by the push of ec956a8d. The beta sheet's Summary and Questions tabs are updated; the Levels tab has a new column P, "19 Dec check", listing each level's swaps and fixes. Live check 22 Dec (guest, web): all 186 levels load, 785 images load with none broken, no page errors, wrong answers cost a heart, a level completes (+5 stars) and progress survives a reload. Signed-in sync and the Classroom app were not tested.
- **Beta sheet "What was difficult?" (owner, 23 Dec 2026):** say what actually made the level hard, in 3 to 6 words. It must not be too vague or too specific, and must never repeat the topic's own name (not "Finding lengths" under "Finding the Length of Squares"). Good: "Working back from sale prices", "Water poured between tanks", "Two taps or machines together". Leave cells the owner cleared or typed as they are.
- **APK 0.3.0 build 6 (23 Dec 2026, owner request):** built locally from be25fa76, 195 MB, release key verified, same native code as build 3, holds the P6 bundle cfb3ff6ea5f9dc6d (all beta fixes). Sent to the owner as a file; not tried on a phone. The next APK needs the owner's request and `versionCode` 7.
- **Android Google sign-in "invalid-audience" (FIXED 24 Dec 2026):** the owner saved the client id in the safelist and the live server now accepts it (tested with a Google-signed token; phone retry by the owner pending). Before that the student project did not accept the app's Google client: `signInWithIdp` answers "audience … 762269301954-vt974… not authorized", while its own client is accepted. The 17 Oct "safelisted" entry above had not taken effect. If it comes back: Firebase console → catapult-math-students → Authentication → Sign-in method → Google → "Safelist client IDs from external projects" → add that id → Save. No new APK needed. The admin API does not show the safelist; test with a Google-signed id token for that audience. `autoCreate:false` still creates a user when the token is accepted, so delete the test account afterwards. The console notice "SHA-1 fingerprint and package name combination that's already in use" is expected (the Android OAuth client lives in primary-math-sg): never delete the app or SHA-1 from either project to clear it.
- **Play Store preparation (24 Dec 2026, owner request; guide `docs/PLAY_STORE.md`):** version 1.0.0, versionCode 7, channel `production`, AAB signed with the release key. AD_ID + AdServices permissions blocked (Families policy).
  - **Ads:** one small banner at the bottom of the **Leaderboard only** (`components/AdBanner.tsx`; client: "less invasive", non-game screens), never for subscribers, phone app only. A store build without AdMob ids shows no ads and hides "watch an ad"; without a RevenueCat key it hides the subscription. Test ads only in preview/dev builds. Subscription = unlimited hearts + no ads.
  - **Dead links fixed:** `p6math.app` does not exist; privacy, terms and invite links now use catapult-mathletes.web.app. Drafts in `apps/mobile/web-pages/` are published only once their `{{PLACEHOLDERS}}` are filled.
  - **Rollout order:** backend first (`changeGrade`), then the web app. The commit was pushed with `[skip ci]` so the web app did not go out before the backend; afterwards run the "Deploy web app" workflow by hand. APKs up to 0.3.0 stop getting updates (runtime is now 1.0.0).
  - **Status:** backend with `changeGrade` deployed 24 Dec 2026. The web app still needs its "Deploy web app" run. AAB + APK 1.0.0 (7) sent to the owner; not tried on a phone. If Maven answers 429 for bouncycastle's version list, force `org.bouncycastle:bcprov-jdk15to18:1.81` with a temporary Gradle init script.
  - `publish-production.yml` (EAS, started by hand only) updates store installs.
