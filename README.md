# calisthenicshelp

A personal calisthenics progression tracker: a skill tree of bodyweight
movements, XP and levels for training, a workout log, streaks, quests and
badges. Built as an installable PWA so it sits on my Android home screen and
works with no signal at the gym or in the park.

Single user, no accounts, no backend. Everything lives in `localStorage` on the
phone. Plain HTML, CSS and JavaScript with no build step, so the repo itself is
the deployable site.

## Status

Phase 1 is done: 62 skills across six categories, prerequisite-gated unlocks,
XP and levels, and an installable offline shell. Phase 2 (workout logger) is
next.

## Feature roadmap

Each phase is a self-contained, usable app on its own, and ends in a commit.

**Phase 1 — Skill tree + XP/levels** *(done)*
A tree of 62 skills across six categories — Push, Pull, Core, Legs, Hand
Balance and Straight Arm — where each node lists prerequisites and unlocks once
they're mastered. Hand Balance and Straight Arm are gated behind the basics, so
they can't be started cold. Marking a skill *Practicing* earns 30% of its XP
and *Mastered* earns the rest; XP is always derived from those statuses, never
stored, and drives an overall level. This phase also establishes the state
shape, the `localStorage` persistence layer, and the PWA shell (manifest +
service worker) so the app is installable from the start.

**Phase 2 — Workout logger**
Log a session: pick exercises, record sets/reps/hold time, save it. Sessions are
the real source of XP from here on, and the log gives per-skill history so the
tree reflects actual training rather than manual ticks.

**Phase 3 — Daily streaks with freezes**
Track consecutive training days. A small, replenishing stock of freezes covers
rest or missed days without resetting the streak. Needs care around date
boundaries and the local timezone.

**Phase 4 — Quests**
Short, generated goals ("3 sessions this week", "hold a 20s L-sit") that grant
bonus XP on completion, with daily and weekly rotation.

**Phase 5 — Badges/themes + JSON export/import**
Badges for milestones, unlockable colour themes, and full export/import of app
state as a JSON file — the backup story for a localStorage-only app, and the
way state moves to a new phone.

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

- `tools/selftest.html` — open it on the local server to run the checks for XP,
  levels, unlock rules, date keys and storage. It prints a pass/fail list.
- `tools/check_skills.py` — validates `js/data/skills.js` for duplicate ids,
  dangling prerequisites and tier ordering. Needs Python, which the selftest
  page does not.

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
Chrome's site data, or uninstalling the app, deletes it. Phase 5 adds JSON
export as the backup mechanism; until then, treat the data as disposable.
