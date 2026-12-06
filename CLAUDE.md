# CLAUDE.md

Guidance for working in this repo.

## What this is

A personal calisthenics progression PWA for one user (the repo owner), installed
on an Android phone. Gamified: skill tree, XP/levels, streaks, quests, badges.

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
- Vanilla CSS with custom properties for the palette, so Phase 5 themes are a
  matter of swapping variables. Mobile-first; design for a one-handed portrait
  phone, with tap targets ≥44px.
- Store dates as local `YYYY-MM-DD` day keys, not UTC timestamps, so streaks
  match the user's actual days. Compare days, never raw `Date` objects.

## State and storage

- One versioned root object under a single `localStorage` key, with a
  `schemaVersion` field.
- Writes go through the storage module; nothing else touches `localStorage`.
- Reads tolerate missing or outdated state: merge over defaults rather than
  assuming a shape, and never throw on a parse failure — fall back to defaults.
- When a phase changes the shape, bump `schemaVersion` and add a migration.
  Existing phone data must survive deploys.

## Phase plan

Work one phase at a time. Each ends with a working app and a commit; don't start
the next phase's code early.

1. ~~**Skill tree + XP/levels.**~~ *Done.* PWA shell (`index.html`,
   `manifest.webmanifest`, `sw.js`, icons), storage + state modules, skill data
   with prerequisites, tree rendering with locked/available/practicing/mastered
   states, XP derived from statuses, level curve, XP/level header.
2. **Workout logger.** Session entry (exercise, sets, reps or hold seconds),
   session list/history, XP derived from logged sessions, per-skill history
   feeding the tree.
3. **Daily streaks with freezes.** Day-key streak tracking, freeze stock with a
   replenish rule, streak display, correct behaviour across midnight and over
   multi-day gaps.
4. **Quests.** Quest templates, daily/weekly rotation and expiry, progress
   evaluated from logged sessions, bonus XP on completion.
5. **Badges/themes + JSON export/import.** Badge definitions and unlock checks,
   theme switching via CSS variables, export state to a downloaded JSON file and
   import it back with validation and migration.

## Commits

One commit per phase, with a message naming the phase and what landed, e.g.
`Phase 1: skill tree, XP/levels and PWA shell`. Commit only when the phase works
in the browser.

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

When the shipped file list changes, add the new files to `SHELL` in `sw.js` and
bump `CACHE` — otherwise phones keep serving the old shell.
