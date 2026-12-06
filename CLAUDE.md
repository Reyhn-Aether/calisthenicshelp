# CLAUDE.md

Guidance for working in this repo.

## What this is

A personal calisthenics progression PWA for one user (the repo owner), installed
on an Android phone. Gamified: skill tree, XP/levels, streaks, quests, badges.
It will grow into a broader life/health tracker (food tracking is planned), so
training is the first tracker, not the whole app.

## Hard constraints

These are the point of the project, not preferences — don't trade them away for
convenience.

- **No build step.** The files in the repo are the files the browser gets. No
  bundler, transpiler, TypeScript, JSX, CSS preprocessor, or `npm install`
  needed to run or deploy.
- **No dependencies and no CDNs.** No frameworks, no icon packs, no Google
  Fonts. The app must work with the network off, so every byte is in the repo.
- **No backend, no accounts, no analytics.** Nothing leaves the device.
- **Offline-first.** Service worker caches the shell; the app is fully usable in
  airplane mode.
- **`localStorage` only** for persistence.
- **Relative paths everywhere.** The site is served from the
  `/calisthenicshelp/` subpath on GitHub Pages; a leading `/` breaks it.

## Conventions

- Plain ES modules (`<script type="module">`), which Chrome on Android supports
  natively. No transpilation.
- One module per concern (`state.js`, `storage.js`, `tree.js`, `ui.js`, …);
  prefer a few focused files over one large one.
- Data definitions (the skill list, quest templates, badge definitions) live in
  separate data modules as plain objects/arrays, kept apart from logic so
  content can be edited without touching behaviour.
- Pure functions for game rules (XP curves, unlock checks, streak maths) so they
  can be reasoned about and tested by hand in the console.
- Render from state: mutate state, persist, then re-render. No ad-hoc DOM
  patching scattered through event handlers.
- Vanilla CSS with custom properties for the palette, so Phase 6 themes are a
  matter of swapping variables. Mobile-first; design for a one-handed portrait
  phone, with tap targets ≥44px.
- Store dates as local `YYYY-MM-DD` day keys, not UTC timestamps, so streaks
  match the user's actual days. Compare days, never raw `Date` objects.

## State and storage

- One versioned root object under a single `localStorage` key, with a
  `schemaVersion` field.
- Writes go through the storage module; nothing else touches `localStorage`.
  (Exception: `js/guard.js`, the start-up error screen, reads it raw for its
  "Download saved data" button, because it must work when the modules don't.)
- Reads tolerate missing or outdated state: merge over defaults rather than
  assuming a shape, and never throw on a parse failure — fall back to defaults.
- When a phase changes the shape, bump `schemaVersion` and add a migration.
  Existing phone data must survive deploys.
- **Never lose the original.** Before migrating, storage copies the untouched
  stored string to `calisthenicshelp:pre-migration-v<old version>` (first copy
  wins; never deleted by the app; downloadable from More). Unparseable data is
  copied to `calisthenicshelp:corrupt`. If a migration throws, or the data is
  from a newer schema, storage locks: `save()` refuses, and the UI shows a
  full-screen error instead of the app.
- **Errors are visible, never a blank page.** `js/guard.js` (the one classic
  script) shows an error screen with Reload / Repair / Download if the modules
  fail to start. In `ui.js` each part of a render and each action is guarded,
  so a failure shows an error card while the tabs keep working.
- **Modular by tracker.** The root holds schemaVersion, shared settings,
  and one top-level section per tracker (	raining now, ood later). Each
  tracker owns its section: its own defaults, sanitizer and migration step,
  its own data and rules modules. storage.js composes the sections and never
  needs to know a tracker's shape. Adding a tracker means adding a section, not
  reshaping existing ones. Export/import covers every section.
- **Health data never goes in the repo.** Logged data lives only in
  localStorage on the phone. Exported backups
  (calisthenicshelp-backup-*.json) are gitignored; never commit one, and
  never use real logged data as a fixture. Selftests use synthetic data.

## Phase plan

Work one phase at a time. Each ends with a working app and a commit; don't start
the next phase's code early.

1. ~~**Skill tree + XP/levels.**~~ *Done.* PWA shell (`index.html`,
   `manifest.webmanifest`, `sw.js`, icons), storage + state modules, skill data
   with prerequisites, tree rendering with locked/available/practicing/mastered
   states, XP derived from statuses, level curve, XP/level header.
2. ~~**Phase 2a: home training engine.**~~ *Done.* Two commits, in this order:
   - **2a-engine.** Schema v2 and the v1 → v2 migration; data additions
     (equipment, progression lines, how-to text, default home plan, new skills
     and categories); pure rules for skill state, progression, XP, weekly
     goals and plan resolution; JSON export/import logic; selftest checks for
     all of it. The Phase 1 UI keeps working on top of the new state (manual
     toggles may go read-only), but no new screens yet.
   - **2a-UI.** Weekly-goals home page with progress rings (swipe between Home
     and Gym, with tap dots too) and the week's remaining items; rotation
     editor; how-to sheet per exercise; per-exercise start/stop timer and the
     easy/right/hard prompt; hold stopwatch per set; equipment toggles;
     placement tests ("test out" of any skill); tree with the manual
     practicing/mastered toggles removed and per-skill history; export/import
     screen.
3. **Phase 2b: gym (EoS Fitness).** Gym as a second location with its own
   equipment profile (toggled, never a fixed list), lift data, sets × reps ×
   weight logging, double progression, gym rotation, and the gym ring on the
   home page. Weights in lb by default with a kg/lb setting. Two commits:
   - **2b-engine.** Schema v3 and the v2 → v3 migration; gym equipment, lift,
     gym line and gym how-to data; the default A/B/C gym plan; pure rules for
     double progression, lift unlocks, the stamina finisher, deloads, the
     weekly session cap and lb/kg; the `body` tracker (weekly body weight);
     selftests for all of it. The 2a UI keeps working; the Gym card stays a
     placeholder.
   - **2b-UI.** Gym session logging (one weight per exercise, reps per set,
     rest timer), gym equipment toggles, start weights, the Lifts list with
     weight history, the swap toggle, cap/rest warnings, the deload banner,
     the body weight card with a trend graph, and the Gym ring.
4. **Daily streaks with freezes.** Day-key streak tracking, freeze stock with a
   replenish rule, streak display, correct behaviour across midnight and over
   multi-day gaps.
5. **Quests.** Quest templates, daily/weekly rotation and expiry, progress
   evaluated from logged sessions, bonus XP on completion.
6. **Badges/themes.** Badge definitions and unlock checks, theme switching via
   CSS variables. (Export/import moved up to Phase 2a.)
7. **Climbing log.** Later, no date. Bouldering sessions and grades (target
   V10), feeding the weekly view and, eventually, hangboard scheduling. Nothing
   is built for it before then; don't stub code for it.
8. **Food tracking.** Later, no date, as a separate ood tracker section.
   Staged: (1) manual daily calories, protein and water log; (2) saved foods
   and meals; (3) food search and barcode scan. Stage 3 needs the network and
   a keyless public source, which is an exception to "nothing leaves the
   device": only the barcode or search term may be sent, never logged data;
   it must be optional, and everything else must keep working offline. Settle
   the source and the exception before building stage 3. Barcode scanning
   should use the browser's built-in BarcodeDetector, not a library.

## Training rules (Phase 2)

These are the agreed rules. Every number is a named, tunable constant in one
place (`js/rules.js` or the data modules), never a literal buried in logic.

- **Skill progress comes only from the log.** Stored, in the 	raining`n  section: equipment, plans, sessions and their entries. Derived, never stored: skill state
  (hidden/locked/available/practicing/mastered), XP, level, the next rotation
  day, weekly ring progress, what each plan slot resolves to.
- **Placement tests.** A passed `test` entry marks a skill mastered and earns no
  XP. Passing a test also clears every prerequisite behind it, transitively.
  v1 `mastered` statuses migrate into passed tests; v1 `practicing` statuses
  are dropped. On first run, tests are seeded for wall push-up, incline
  push-up, bodyweight squat and plank. Full push-ups are not seeded: they start
  as practice on a rep ramp. Hangboard stages can never be tested out of.
- **Equipment gating.** A skill's `equip` is a list of alternatives
  (`[['pullup-bar'], ['rings']]`). Skills whose equipment isn't owned are
  hidden from the tree and the plan. Until the pull-up bar is on, pulling uses
  bodyweight substitutes only.
- **Timed reps (speed rule, bodyweight only).** One timer from start to the end
  of all prescribed sets. Compared as pace (seconds per rep, rest included),
  which equals plain time for a fixed prescription. The first 3 completed
  attempts calibrate; baseline = the fastest of them. Target = 85% of
  baseline. *Fast* = completed and at or under target. *Mastered* = 2
  consecutive attempts that are fast and rated easy, at the goal reps.
- **Rep ramps.** A goal with `startReps` (full push-ups: 3 × 10 towards
  3 × 15) prescribes the start reps and adds `REP_STEP` (1) per set after each
  fast-and-easy attempt, up to the goal. On mastery the slot moves to the next variation in its line and the old
  one stays as a back-off finisher until the new one has 3 completed attempts.
  Two failed (not completed) attempts in a row bring the previous variation
  back as a back-off.
- **Untimed rep work.** Skills flagged `untimed` in the data (slow eccentrics,
  kick-up practice, skin the cat, shoulder-rehab and mobility drills) skip the
  speed rule, because timing them rewards rushing. They progress on completion:
  completed = target met; mastered = completed and rated easy, twice in a row.
- **Holds progress on duration, not speed.** Prescribed seconds per set =
  min(goal, worst set last time + 5s). Mastered = every set at the goal and
  rated easy, twice in a row.
- **Hangboard: fixed conservative protocol, no speed rule.** Staged repeaters,
  open hand only; at most 2 sessions a week, 48h apart; a stage advances only
  after 6 completed sessions over at least 3 weeks with none rated hard and no
  pain flag; a pain flag drops a stage and hides finger work for 7 days. The UI
  always shows the pulley/tendon safety note.
- **XP is slow and replayed from the log in date order.** Per entry:
  `tierXp × 0.1 × multiplier` — fast/target met + easy 1.0, + right 0.75;
  not fast (including calibration) + easy/right 0.5; hard 0.35; not completed
  0.15; placement test 0. Mastering a skill through training adds a one-time
  bonus of its tier XP. Level L costs `300 + 100·(L − 1)`. Keep leveling slow;
  tree progress is the main reward.
- **Weekly goals.** Weeks run Monday–Sunday in local day keys. Rotations are
  ordered day lists, not weekdays; the next day is the one after the most
  recent session's plan day, per location. Ring = slots logged this week ÷
  (logged + still to do), where still to do = the open session's unlogged slots
  plus the slots of the next `perWeek − sessions this week` rotation days.
- **Plan priorities.** The default home plan weights pulling, lock-offs, core
  tension, shoulder health and antagonist push work, while keeping legs and
  mobility in the rotation. The user edits the rotation; the engine fills
  slots. A day never trains the same exercise twice: when two slots resolve to
  one exercise, the later slot is skipped and doesn't count towards the week.
- **How-to text is original.** Step-by-step cues and common mistakes are
  written for this app. Never copy text or video from other apps or sites.

## Gym rules (Phase 2b)

Agreed with the user for a beginner lifter whose goals are muscle, stamina,
body weight, core and general strength, to balance climbing-focused
calisthenics. Same rule as above: every number is a named constant in
`js/rules.js` or the data modules.

- **Lifts are not skills.** They stay out of the skill tree and live in a
  separate Lifts list with weight history. Their progress, like skills', comes
  only from the log: stored are the entries and the user's start-weight and
  increment overrides; the next weight, unlocks and deload status are derived.
- **Three full-body days (A, B, C),** each with a main lift, a push, a pull, a
  leg/hip movement, core work and a stamina finisher. Gym pulling is rows and
  pulldowns at moderate volume (climbing already covers pulling).
- **Gym lines go machine → dumbbell → barbell.** The next lift in a line
  unlocks after 6 sessions on the previous one spanning at least 3 weeks, with
  neither of the last 2 rated hard. Unlocks are sticky. A lift's first session
  after unlocking shows its form reminder (how-to) up front.
- **One weight per exercise,** logged with reps per set. Each entry stores its
  unit; maths runs in the entry's unit and converts for display, rounding to
  the lift's increment in that unit. lb by default, kg/lb in settings.
- **Double progression.** Every working set at the top of the range and not
  rated hard → add the increment and aim for the bottom of the range.
  Otherwise keep the weight and aim for +1 rep on the weakest set. Assisted
  lifts run in reverse (less assistance is progress); bodyweight lifts with no
  load hold at the top of the range until the line moves on. **Stall:** 3
  sessions at one weight without a rep gain, or 2 in a row with a set below
  the bottom of the range → suggest −10%, rounded to the increment. The
  suggestion never overrides what the user enters.
- **Stamina finisher:** intervals on the first owned of the day's preferred
  machines (rower, bike, sled). Starts at 6 rounds of 20 s on / 60 s off; each
  completed, not-hard session adds a round up to 10, then work rises and rest
  falls towards 30/30.
- **Deloads.** Weeks with a gym session since the last deload are counted.
  From week 6 a deload is suggested if 2+ lifts are stalling or a third of last
  week's gym entries were rated hard; at week 8 it is always suggested. A
  taken deload makes that week's gym sessions 2 sets at 80% weight, and those
  entries neither progress nor stall a lift. A skipped one asks again next
  week. Only the user's take/skip decisions are stored.
- **Weekly cap.** At most 5 sessions a week across home and gym, and at least
  2 rest days. Defaults: 3 gym sessions and 2 home sessions (short skill
  work); home can share a day with gym. A home and a gym session on one day
  count as 2 sessions but 1 training day. The app warns when the plan or the
  week exceeds this; it never blocks a session.
- **Body weight** is its own `body` tracker section: one entry per Mon–Sun
  week (a second entry that week replaces the first), shown as a trend graph.
- **Swappable slots.** A plan slot may name an alternative line and a swap
  flag; day C's loaded carry swaps for ab-wheel rollouts with one toggle.

## Commits

One commit per phase, with a message naming the phase and what landed, e.g.
`Phase 1: skill tree, XP/levels and PWA shell`. Exceptions: Phases 2a and 2b
are two commits each (`Phase 2a-engine: …`, then `Phase 2a-UI: …`), and roadmap or doc
changes go in their own commit. Commit only when the app works in the browser.

## Checking work

There's no test runner and no npm. `tools/selftest.html` is the stand-in: a
page of assertions over the pure rules (XP, levels, unlock logic, day keys,
storage round-trips). Add checks there for any new rule a phase introduces, and
open it on the local server before committing — it prints a pass/fail list.

Everything under `tools/` is dev-only: never import it from the app, and never
add it to the service worker's precache list.

Beyond that, before committing a phase: serve locally, exercise the new feature
in a mobile viewport, reload to confirm state persisted, and check the console
is clean. For offline and install behaviour, test the deployed Pages URL on the
phone.

**Every deploy that changes any shipped file must bump `VERSION` in `sw.js`**,
and new files go in `SHELL` (the selftest checks every imported module is
listed). Each version serves only its own complete cache, so old and new files
can't mix; a new version takes over at once and reloads open pages. Don't make
the worker serve the page from the network while scripts come from a cache: a
Phase 1 worker did exactly that and left phones on a blank page. Never await
`client.navigate()` inside `activate` (it deadlocks: the reload waits for
activation). The upgrade path (old worker installed, then deploy) can only be
tested in one long-lived browser session, not separate headless launches.
