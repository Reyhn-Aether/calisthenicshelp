# calisthenicshelp

A personal calisthenics progression tracker: a skill tree of bodyweight
movements, XP and levels for training, a workout log, streaks, quests and
badges. Built as an installable PWA so it sits on my Android home screen and
works with no signal at the gym or in the park.

Single user, no accounts, no backend. Everything lives in `localStorage` on the
phone. Plain HTML, CSS and JavaScript with no build step, so the repo itself is
the deployable site.

## Status

Phase 2a (home training engine) is done: weekly-goal rings, a flexible
rotation, per-exercise timers with easy/right/hard ratings, repeat-until-fast
progression across 98 skills, equipment gating, the hangboard protocol,
placement tests, slow log-derived XP and JSON backup. Phase 2b (gym) is next.

The app has four tabs: **Week** (the rings and what's left), **Train** (today's
rotation day, the timer and the rating), **Tree** (progress, and every
exercise's how-to) and **More** (equipment, rotation editor, units, backup,
reset).

## Goal

Holistic strength and full control of bodyweight, with bouldering (target V10)
as the main motivator. The plan leans toward pulling strength, lock-offs, core
tension, shoulder health and antagonist push work, but stays balanced for
overall strength and mobility. Starting point: no home equipment, 3–4 sessions
a week of 30–45 minutes, on a schedule that doesn't follow fixed weekdays.

## Feature roadmap

Each phase is a self-contained, usable app on its own, and ends in a commit.

**Phase 1 — Skill tree + XP/levels** *(done)*
A tree of 62 skills across six categories — Push, Pull, Core, Legs, Hand
Balance and Straight Arm — where each node lists prerequisites and unlocks once
they're mastered. This phase also established the state shape, the
`localStorage` persistence layer, and the PWA shell (manifest + service worker)
so the app is installable from the start. Its manual *Practicing*/*Mastered*
toggles are replaced in Phase 2a.

**Phase 2a — Home training engine** *(two commits: engine, then UI)*
- **Weekly goals home page.** Progress rings for what's left this week, with
  the remaining items listed underneath. Swipe the ring to switch between Home
  and Gym. No fixed training days.
- **Flexible rotation.** Build your own day list (Day 1 Pull + Core, Day 2 Push
  + Legs, …) that rotates regardless of weekday. Tap any exercise for original
  step-by-step form cues and common mistakes.
- **Per-exercise timer.** Start when you begin, stop when the prescribed sets
  are done; the time is saved as a practice entry. Then rate it easy, right or
  hard.
- **Repeat until fast.** An exercise stays in the plan until your time drops
  to 85% of your baseline (your best of the first three attempts) on two
  sessions in a row rated easy; then the next variation in the tree is mixed
  in. Holds progress on duration instead. Skill progress comes only from logged
  practice, plus placement tests to test out of skills you already have.
- **Slow, tree-focused XP.** Full XP only for fast and well-rated work; slower
  or harder attempts earn partial XP. XP is always derived from the log.
- **Equipment gating.** Toggle what you own (pull-up bar, hangboard, rings,
  bands, parallettes); exercises needing anything else stay hidden. Until
  there's a bar, pulling uses bodyweight substitutes. Hangboard work follows a
  conservative fixed protocol with a finger pulley and tendon safety note.
- **JSON export/import.** Download all data as a file and import it back with
  validation and migration — the backup story and the way to move phones.

**Phase 2b — Gym (EoS Fitness)**
The gym as a second location with its own equipment profile, toggled rather
than assumed. Lifts log sets × reps × weight (lb by default, kg/lb setting)
and progress by double progression: add weight once every set hits the top of
the rep range, otherwise add reps. The speed rule stays bodyweight-only. The
gym ring on the home page tracks the week's gym sessions.

**Later**
- **Daily streaks with freezes.**
- **Quests** — short daily/weekly goals with bonus XP.
- **Badges and colour themes.**
- **Climbing log** — bouldering sessions and grades. No date yet.
- **Food tracking** — the first step toward a broader life/health tracker,
  added as its own module alongside training. Staged: a manual daily
  calories/protein/water log, then saved foods and meals, then food search and
  barcode scanning against a keyless public source (the only feature that
  would use the network, and optional). No date yet.
## Running locally

The app is static, but ES modules and service workers need a real HTTP origin —
opening `index.html` as a `file://` URL will not work.

Use the **Live Server** extension for VS Code (`ritwickdey.LiveServer`): install
it, right-click `index.html` in the explorer, and choose *Open with Live
Server*. It serves the repo root at `http://127.0.0.1:5500/` and reloads on
save.

There's also a dependency-free fallback if you'd rather have a plain server:

```powershell
powershell -ExecutionPolicy Bypass -File tools\serve.ps1 -Port 8000
```

Install and offline behaviour are only fully exercised over HTTPS or
`localhost`, so GitHub Pages remains the real test.

### Dev tools

`tools/` is not shipped — nothing there is cached by the service worker.

- `tools/selftest.html` — open it on the local server to run every check: the
  skill data (ids, prerequisites, tiers, equipment, lines, how-to text), the
  progression, XP, plan and weekly-goal rules, migration, export/import and
  storage. It prints a pass/fail list, and puts back any real local data it
  touched.

## Deploying

GitHub Pages serves this repo directly:

1. Settings → Pages → Source: *Deploy from a branch*, branch `main`, folder `/`.
2. Push to `main`; the site updates at
   `https://<user>.github.io/calisthenicshelp/`.

All asset paths are relative so the project subpath works without
configuration.

## Installing on Android

Open the Pages URL in Chrome, then **⋮ → Add to Home screen**. It launches
standalone, without browser chrome, and runs offline once the service worker has
cached the shell.

After a deploy the service worker may serve the previous version for one launch;
opening the app a second time picks up the update.

## Data and backups

Data is kept in `localStorage` for this browser on this device only. Clearing
Chrome's site data, or uninstalling the app, deletes it. Phase 2a adds JSON
export/import as the backup mechanism; until then, treat the data as
disposable.

Health data stays on the phone. Exported backup files are gitignored and must
never be committed to this repo.
