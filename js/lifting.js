// Gym rules: double progression, stalls, lift unlocks, the stamina finisher
// and deloads. Pure functions — log entries in, evaluations out. Nothing here
// is stored; the next weight, unlocks and deload status are re-derived from
// the log every time, so retuning a constant in rules.js re-scores history.
//
// Weights: every entry carries its own unit. Evaluation runs in the unit of
// the entry being read and converts only when comparing against an entry in
// the other unit; prescriptions convert to the display unit and round to the
// lift's increment there.

import { LIFTS, LIFT_BY_ID } from './data/lifts.js'
import { GYM_LINES } from './data/gym-lines.js'
import { daysBetween, weekStartKey, addDays } from './dates.js'
import { convert, roundDownTo, roundTo, roundUpTo, sameWeight } from './units.js'
import {
  DELOAD_HARD_SHARE, DELOAD_MAX_WEEKS, DELOAD_MIN_WEEKS, DELOAD_SETS, DELOAD_STALLED_LIFTS,
  DELOAD_WEIGHT_SHARE, FINISHER_MAX_ROUNDS, FINISHER_MAX_WORK, FINISHER_MIN_REST, FINISHER_REST_STEP,
  FINISHER_START, FINISHER_WORK_STEP, LIFT_UNLOCK_CALM_SESSIONS, LIFT_UNLOCK_MIN_DAYS,
  LIFT_UNLOCK_SESSIONS, REST_SECONDS, STALL_BELOW_RANGE, STALL_REDUCE_SHARE, STALL_SESSIONS, WEEK_START,
} from './rules.js'

/** Lift ids that have a harder lift after them in some progression line. */
export const GRADUATES = new Set(GYM_LINES
  .filter((line) => line.kind === 'progression')
  .flatMap((line) => line.lifts.slice(0, -1).map((item) => (typeof item === 'string' ? item : item.id))))

/** Recently trained: a lift's stall only counts towards a deload if trained within this many days. */
const RECENT_DAYS = 14

// ------------------------------------------------------------------ weights ----

/** Weight added per progression step, in `unit`, honouring the user's override. */
export function liftIncrement(lift, unit, overrides = {}) {
  const own = overrides[lift.id]
  if (own && own.increment > 0) {
    if (own.unit === unit) return own.increment
    const converted = roundTo(convert(own.increment, own.unit, unit), 0.5)
    if (converted > 0) return converted
  }
  return lift.increment?.[unit] ?? 0
}

/** The weight to start a lift at, in `unit`: the user's override, else the data. Null = bodyweight. */
export function startWeight(lift, unit, overrides = {}) {
  if (lift.kind !== 'lift' || lift.start === null) return null
  const own = overrides[lift.id]
  if (own && typeof own.start === 'number') {
    return own.unit === unit ? own.start : roundTo(convert(own.start, own.unit, unit), liftIncrement(lift, unit, overrides))
  }
  return lift.start[unit]
}

const fill = (n, value) => Array.from({ length: n }, () => value)

/** Reps to aim for next time when adding reps: last time's, with the weakest set +1. */
export function addRepsAim(lastReps, sets, [lo, hi]) {
  const aim = Array.from({ length: sets }, (_, i) => lastReps[i] ?? lo)
  let weakest = 0
  for (let i = 1; i < aim.length; i += 1) if (aim[i] < aim[weakest]) weakest = i
  aim[weakest] = Math.min(hi, aim[weakest] + 1)
  return aim
}

// ------------------------------------------------------------- evaluators ----

/**
 * Double progression over one lift's entries (date order). Each entry:
 * { id, day, weight, unit, reps: [per set], rating, deload }.
 *
 *  - every working set at the top of the range, not rated hard → next time
 *    add the increment (assisted: take it off) and aim for the bottom;
 *    a lift with no load (weight null) holds at the top instead;
 *  - stall (STALL_SESSIONS at one weight without a rep gain, the gain session
 *    included, or STALL_BELOW_RANGE in a row with a set below the range) →
 *    suggest STALL_REDUCE_SHARE off, rounded to the increment;
 *  - otherwise keep the weight and aim for +1 rep on the weakest set.
 * Deload entries count as sessions (for unlocks and XP) but neither progress
 * nor stall the lift.
 *
 * Unlock: once LIFT_UNLOCK_SESSIONS sessions span LIFT_UNLOCK_MIN_DAYS and
 * none of the last LIFT_UNLOCK_CALM_SESSIONS was rated hard, the next lift in
 * the line unlocks — for good (`unlockedOn`).
 */
export function evaluateLift(lift, entries, overrides = {}) {
  const [lo, hi] = lift.reps
  const ev = {
    id: lift.id,
    kind: 'lift',
    sessions: 0,
    days: [],
    outcomes: [],
    history: [],
    last: null,
    next: null,        // { weight, unit, action: 'add-weight' | 'add-reps' | 'reduce' | 'top', aim }
    stallRun: 0,
    belowRun: 0,
    unlockedOn: null,
  }
  let current = null   // { weight, unit } of the last non-deload entry
  let bestTotal = null // best total reps at the current weight

  for (const entry of entries) {
    const reps = (entry.reps ?? []).slice(0, lift.sets)
    const done = reps.length >= lift.sets
    const topAll = done && reps.every((r) => r >= hi)
    const below = !done || reps.some((r) => r < lo)
    ev.sessions += 1
    ev.days.push(entry.day)
    ev.outcomes.push({ id: entry.id, day: entry.day, completed: done && !below, targetMet: topAll, rating: entry.rating ?? null })
    ev.history.push({ day: entry.day, weight: entry.weight ?? null, unit: entry.unit, reps, rating: entry.rating ?? null, deload: Boolean(entry.deload) })
    ev.last = entry

    if (!ev.unlockedOn && ev.sessions >= LIFT_UNLOCK_SESSIONS &&
        daysBetween(ev.days[0], entry.day) >= LIFT_UNLOCK_MIN_DAYS &&
        !ev.outcomes.slice(-LIFT_UNLOCK_CALM_SESSIONS).some((o) => o.rating === 'hard')) {
      ev.unlockedOn = entry.day
    }

    if (entry.deload) continue

    const unit = entry.unit
    const weight = entry.weight ?? null
    const inc = liftIncrement(lift, unit, overrides)
    const total = reps.reduce((sum, r) => sum + r, 0)
    if (!current || !sameWeight(weight, unit, current.weight, current.unit)) {
      bestTotal = null
      ev.stallRun = 0
      ev.belowRun = 0
    }
    current = { weight, unit }
    if (bestTotal === null || total > bestTotal) {
      bestTotal = total
      ev.stallRun = 1
    } else {
      ev.stallRun += 1
    }
    ev.belowRun = below ? ev.belowRun + 1 : 0

    const loadable = weight !== null && inc > 0
    if (topAll && entry.rating !== 'hard') {
      ev.next = loadable
        ? { weight: lift.assisted ? Math.max(0, weight - inc) : weight + inc, unit, action: 'add-weight', aim: fill(lift.sets, lo) }
        : { weight, unit, action: 'top', aim: fill(lift.sets, hi) }
      ev.stallRun = 0
      ev.belowRun = 0
      bestTotal = null
      current = null
      continue
    }
    if (loadable && (ev.stallRun >= STALL_SESSIONS || ev.belowRun >= STALL_BELOW_RANGE)) {
      const reduced = lift.assisted
        ? roundUpTo(weight * (1 + STALL_REDUCE_SHARE), inc)
        : roundDownTo(weight * (1 - STALL_REDUCE_SHARE), inc)
      const lighter = reduced === weight ? (lift.assisted ? weight + inc : Math.max(0, weight - inc)) : reduced
      if (lighter !== weight) {
        ev.next = { weight: lighter, unit, action: 'reduce', aim: fill(lift.sets, lo) }
        ev.stallRun = 0
        ev.belowRun = 0
        bestTotal = null
        current = null
        continue
      }
    }
    ev.next = { weight, unit, action: 'add-reps', aim: addRepsAim(reps, lift.sets, lift.reps) }
  }
  return ev
}

/**
 * The stamina finisher: intervals that ramp. Starts at FINISHER_START; each
 * completed session not rated hard adds a round up to FINISHER_MAX_ROUNDS,
 * then lengthens work and shortens rest towards FINISHER_MAX_WORK /
 * FINISHER_MIN_REST. Anything else repeats what was done. Deload entries
 * count as sessions but don't progress.
 */
export function evaluateCardio(lift, entries) {
  const ev = {
    id: lift.id, kind: 'cardio', sessions: 0, days: [], outcomes: [], history: [], last: null,
    next: { ...FINISHER_START }, maxed: false, unlockedOn: null,
  }
  for (const entry of entries) {
    const completed = entry.completed === true
    ev.sessions += 1
    ev.days.push(entry.day)
    ev.outcomes.push({ id: entry.id, day: entry.day, completed, targetMet: completed, rating: entry.rating ?? null })
    ev.history.push({ day: entry.day, rounds: entry.rounds, workSec: entry.workSec, restSec: entry.restSec, completed, rating: entry.rating ?? null, deload: Boolean(entry.deload) })
    ev.last = entry
    if (entry.deload) continue
    const base = {
      rounds: entry.rounds ?? ev.next.rounds,
      workSec: entry.workSec ?? ev.next.workSec,
      restSec: entry.restSec ?? ev.next.restSec,
    }
    ev.next = base
    if (!completed || entry.rating === 'hard') continue
    if (base.rounds < FINISHER_MAX_ROUNDS) {
      ev.next = { ...base, rounds: base.rounds + 1 }
    } else if (base.workSec < FINISHER_MAX_WORK || base.restSec > FINISHER_MIN_REST) {
      ev.next = {
        rounds: base.rounds,
        workSec: Math.min(FINISHER_MAX_WORK, base.workSec + FINISHER_WORK_STEP),
        restSec: Math.max(FINISHER_MIN_REST, base.restSec - FINISHER_REST_STEP),
      }
    }
  }
  const n = ev.next
  ev.maxed = n.rounds >= FINISHER_MAX_ROUNDS && n.workSec >= FINISHER_MAX_WORK && n.restSec <= FINISHER_MIN_REST
  return ev
}

/** Week starts of every deload the user took. */
export function takenDeloadWeeks(deloads = []) {
  return deloads.filter((d) => d.action === 'taken').map((d) => d.week)
}

/**
 * Everything the log says about gym lifts. `entries` is the flattened,
 * date-ordered timeline (progression.timeline). An entry is a deload entry
 * when its gym session falls in a week the user took a deload.
 * @returns {{ evals: Map<string, object>, unlocks: { lift: string, day: string }[] }}
 */
export function deriveGym(section, entries) {
  const deloadWeeks = new Set(takenDeloadWeeks(section?.deloads))
  const overrides = section?.lifts ?? {}
  const byLift = new Map()
  for (const entry of entries) {
    if (entry.mode !== 'lift' && entry.mode !== 'cardio') continue
    const lift = LIFT_BY_ID.get(entry.exercise)
    if (!lift || (lift.kind === 'cardio') !== (entry.mode === 'cardio')) continue
    const deload = entry.loc === 'gym' && deloadWeeks.has(weekStartKey(entry.day, WEEK_START))
    if (!byLift.has(lift.id)) byLift.set(lift.id, [])
    byLift.get(lift.id).push({ ...entry, deload })
  }
  const evals = new Map()
  for (const lift of LIFTS) {
    const own = byLift.get(lift.id) ?? []
    evals.set(lift.id, lift.kind === 'cardio' ? evaluateCardio(lift, own) : evaluateLift(lift, own, overrides))
  }
  const unlocks = [...evals.values()]
    .filter((ev) => ev.unlockedOn && GRADUATES.has(ev.id))
    .map((ev) => ({ lift: ev.id, day: ev.unlockedOn }))
  return { evals, unlocks }
}

// ------------------------------------------------------------ prescription ----

/**
 * What to do next time, in the display unit.
 * Lift: { kind: 'lift', sets, reps: [lo, hi], aim, weight, unit, action, increment, rest, perHand, side, repUnit, deload }
 *   action: 'start' | 'add-weight' | 'add-reps' | 'reduce' | 'top' | 'deload'
 * Cardio: { kind: 'cardio', rounds, workSec, restSec, deload }
 */
export function liftRx(lift, ev, { unit = 'lb', overrides = {}, deload = false } = {}) {
  if (lift.kind === 'cardio') {
    const base = ev?.next ?? FINISHER_START
    return { kind: 'cardio', ...base, rounds: deload ? Math.ceil(base.rounds / 2) : base.rounds, deload }
  }
  const [lo, hi] = lift.reps
  const inc = liftIncrement(lift, unit, overrides)
  let weight
  let action
  let aim
  if (!ev?.next) {
    weight = startWeight(lift, unit, overrides)
    action = 'start'
    aim = fill(lift.sets, lo)
  } else {
    const next = ev.next
    weight = next.weight === null ? null
      : next.unit === unit ? next.weight
        : roundTo(convert(next.weight, next.unit, unit), inc)
    action = next.action
    aim = next.aim
  }
  let sets = lift.sets
  if (deload) {
    sets = Math.min(DELOAD_SETS, lift.sets)
    if (weight !== null) {
      weight = lift.assisted
        ? roundUpTo(weight * (2 - DELOAD_WEIGHT_SHARE), inc)
        : roundDownTo(weight * DELOAD_WEIGHT_SHARE, inc)
    }
    action = 'deload'
    aim = fill(sets, lo)
  }
  return {
    kind: 'lift',
    sets,
    reps: [lo, hi],
    aim: aim.slice(0, sets),
    weight,
    unit,
    action,
    increment: inc,
    rest: REST_SECONDS[lift.rest] ?? REST_SECONDS.accessory,
    perHand: Boolean(lift.perHand),
    side: lift.side ?? null,
    repUnit: lift.repUnit ?? 'reps',
    deload,
  }
}

// ------------------------------------------------------------------- deload ----

/** Lifts showing a stall right now, trained in the last RECENT_DAYS days. */
export function stallingLifts(gym, today) {
  const out = []
  for (const ev of gym.evals.values()) {
    if (ev.kind !== 'lift' || !ev.last) continue
    if (daysBetween(ev.last.day, today) > RECENT_DAYS) continue
    if (ev.next?.action === 'reduce' || ev.stallRun >= STALL_SESSIONS - 1) out.push(ev.id)
  }
  return out
}

/**
 * Whether to suggest a deload this week. Counts the weeks (before this one)
 * with a gym session since the last deload taken. From DELOAD_MIN_WEEKS it is
 * suggested on a fatigue sign — DELOAD_STALLED_LIFTS lifts stalling, or at
 * least DELOAD_HARD_SHARE of last week's gym entries rated hard; from
 * DELOAD_MAX_WEEKS it is always suggested. A skip for this week silences it
 * until next week; a deload taken this week makes it active.
 * @returns {{ weekStart, weeks, due, reason: null | 'scheduled' | 'stalled' | 'tired', active, skipped, stalled: string[], hardShare: number | null }}
 */
export function deloadStatus({ sessions, deloads = [], gym, today }) {
  const weekStart = weekStartKey(today, WEEK_START)
  const decisions = new Map(deloads.map((d) => [d.week, d.action]))
  const lastTaken = takenDeloadWeeks(deloads).filter((w) => w < weekStart).sort().pop() ?? null
  const gymSessions = sessions.filter((s) => s.kind === 'training' && s.loc === 'gym' && s.entries.length)
  const weeks = new Set(gymSessions
    .map((s) => weekStartKey(s.day, WEEK_START))
    .filter((w) => w < weekStart && (!lastTaken || w > lastTaken))).size

  const lastWeek = addDays(weekStart, -7)
  const lastWeekEntries = gymSessions
    .filter((s) => weekStartKey(s.day, WEEK_START) === lastWeek && decisions.get(lastWeek) !== 'taken')
    .flatMap((s) => s.entries)
  const hardShare = lastWeekEntries.length
    ? lastWeekEntries.filter((e) => e.rating === 'hard').length / lastWeekEntries.length
    : null
  const stalled = stallingLifts(gym, today)

  let reason = null
  if (weeks >= DELOAD_MAX_WEEKS) reason = 'scheduled'
  else if (weeks >= DELOAD_MIN_WEEKS && stalled.length >= DELOAD_STALLED_LIFTS) reason = 'stalled'
  else if (weeks >= DELOAD_MIN_WEEKS && hardShare !== null && hardShare >= DELOAD_HARD_SHARE - 1e-9) reason = 'tired'

  const active = decisions.get(weekStart) === 'taken'
  const skipped = decisions.get(weekStart) === 'skipped'
  return { weekStart, weeks, due: Boolean(reason) && !active && !skipped, reason, active, skipped, stalled, hardShare }
}

// --------------------------------------------------------------- rest timer ----

/** Whole seconds of rest left for the exercise in progress (0 when none or over). */
export function restRemaining(timer, now = Date.now()) {
  if (!timer?.restStartedAt || !timer.restSec) return 0
  const elapsed = Math.floor((now - timer.restStartedAt) / 1000)
  return Math.max(0, timer.restSec - elapsed)
}

/**
 * Where an interval finisher is, `elapsed` seconds after its start: which
 * round, work or rest, and seconds left in that phase. The last round has no
 * rest after it.
 * @returns {{ phase: 'work' | 'rest' | 'done', round, rounds, left, total }}
 */
export function intervalPhase({ rounds, workSec, restSec }, elapsed) {
  const cycle = workSec + restSec
  const total = rounds * workSec + (rounds - 1) * restSec
  const t = Math.max(0, Math.floor(elapsed))
  if (t >= total) return { phase: 'done', round: rounds, rounds, left: 0, total }
  const round = Math.floor(t / cycle) + 1
  const into = t % cycle
  return into < workSec
    ? { phase: 'work', round, rounds, left: workSec - into, total }
    : { phase: 'rest', round, rounds, left: cycle - into, total }
}
