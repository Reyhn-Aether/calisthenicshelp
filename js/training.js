// The `training` tracker's section of state: its defaults, how stored data is
// cleaned on load, and its migration from older schema versions. Pure: no
// storage access, and "today" is passed in.
//
// Stored shape:
//   equipment   { home: { [id]: true }, gym: { [id]: true } }
//   plans       { home: Plan, gym: Plan }   Plan = { perWeek, days: [{ id, name, slots: [Slot] }] }
//               Slot = { line, pin, alt?, swapped? } — alt is a second line the
//               slot can be swapped to with one toggle (swapped: true)
//   sessions    [{ id, day, loc, kind, planDay, closed, entries: [Entry] }]
//   lifts       { [liftId]: { start, increment, unit } }  the user's start
//               weight / increment overrides; null fields fall back to the data
//   deloads     [{ week, action: 'taken' | 'skipped' }]   week = Monday day key
//   activeTimer the exercise in progress, so a reload or screen lock keeps it:
//               { sessionId, slot, exercise, mode, startedAt, stoppedAt, holds,
//                 weight, unit, reps, restStartedAt, restSec } | null
//               startedAt/stoppedAt/restStartedAt are epoch ms (a stopwatch,
//               not a day); holds are seconds per finished set for hold work;
//               weight/unit/reps are the lift in progress, reps per finished set.
//
// Entry, by mode (every entry has id, exercise, mode; slot and rating optional):
//   timed  { completed, durationSec, rx: { sets, reps }, repsDone }
//   reps   { completed, rx: { sets, reps }, repsDone }          untimed rep work
//   hold   { holds: [seconds per set], rx: { sets, seconds } }
//   hang   { completed, pain }
//   test   { passed }                                            placement test
//   lift   { weight, unit, reps: [per set], rx: { sets, reps: [lo, hi], weight } }
//          one weight per exercise; weight null = bodyweight
//   cardio { completed, rounds, workSec, restSec, rx: { rounds, workSec, restSec } }

import { isDayKey } from './dates.js'
import { DEFAULT_GYM_PLAN, DEFAULT_HOME_PLAN, SEED_PLACEMENTS } from './data/default-plan.js'
import { UNITS } from './units.js'

export const KEY = 'training'
export const MODES = ['timed', 'reps', 'hold', 'hang', 'test', 'lift', 'cardio']
const DELOAD_ACTIONS = ['taken', 'skipped']
/** The v2 default home sessions per week; v3 lowers the default to fit the weekly cap. */
const V2_HOME_PER_WEEK = 3
export const RATINGS = ['easy', 'right', 'hard']
const LOCS = ['home', 'gym']
const KINDS = ['training', 'placement']

const clone = (value) => JSON.parse(JSON.stringify(value))

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const str = (value) => (typeof value === 'string' && value ? value : null)
const bool = (value) => value === true
const count = (value, max = 1000) =>
  Number.isInteger(value) && value >= 0 && value <= max ? value : null
const seconds = (value) =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.round(value * 10) / 10 : null

/** A session of passed placement tests, all on `day`. */
export function placementSession(skillIds, day, id = `seed-${day}`) {
  return {
    id, day, loc: 'home', kind: 'placement', planDay: null, closed: true,
    entries: skillIds.map((exercise, i) => ({ id: `${id}-${i}`, exercise, mode: 'test', passed: true })),
  }
}

/** A fresh training section, with the first-run placement tests seeded. */
export function defaults(today) {
  return {
    equipment: { home: {}, gym: {} },
    plans: { home: sanitizePlan(DEFAULT_HOME_PLAN, DEFAULT_HOME_PLAN), gym: sanitizePlan(DEFAULT_GYM_PLAN, DEFAULT_GYM_PLAN) },
    sessions: [placementSession(SEED_PLACEMENTS, today)],
    lifts: {},
    deloads: [],
    activeTimer: null,
  }
}

// ---------------------------------------------------------------- sanitize ----

function sanitizeEquipment(raw) {
  const out = { home: {}, gym: {} }
  if (!isObject(raw)) return out
  for (const loc of LOCS) {
    if (!isObject(raw[loc])) continue
    for (const [id, on] of Object.entries(raw[loc])) if (on === true) out[loc][id] = true
  }
  return out
}

function sanitizePlan(raw, fallback) {
  if (!isObject(raw)) return clone(fallback)
  const days = []
  const seen = new Set()
  for (const day of Array.isArray(raw.days) ? raw.days : []) {
    if (!isObject(day) || !str(day.id) || seen.has(day.id)) continue
    seen.add(day.id)
    days.push({
      id: day.id,
      name: str(day.name) ?? 'Day',
      slots: (Array.isArray(day.slots) ? day.slots : [])
        .filter((slot) => isObject(slot) && str(slot.line))
        .map(sanitizeSlot),
    })
  }
  return { perWeek: count(raw.perWeek, 14) ?? fallback.perWeek, days }
}

function sanitizeRx(raw) {
  if (!isObject(raw)) return null
  const rx = {}
  for (const key of ['sets', 'reps', 'seconds', 'stage', 'rounds', 'workSec', 'restSec']) {
    if (count(raw[key]) !== null) rx[key] = raw[key]
  }
  if (Array.isArray(raw.reps) && raw.reps.length === 2 && raw.reps.every((n) => count(n) !== null)) {
    rx.reps = [raw.reps[0], raw.reps[1]]
  }
  if (seconds(raw.weight) !== null) rx.weight = seconds(raw.weight)
  return rx
}

function sanitizeSlot(slot) {
  const out = { line: slot.line, pin: str(slot.pin) }
  if (str(slot.alt) && slot.alt !== slot.line) {
    out.alt = slot.alt
    out.swapped = bool(slot.swapped)
  }
  return out
}

/** Reps per set: whole numbers, at most 20 sets. */
const repList = (raw) => (Array.isArray(raw) ? raw : []).map((n) => count(n, 1000)).filter((n) => n !== null).slice(0, 20)
const unit = (value) => (UNITS.includes(value) ? value : 'lb')

function sanitizeEntry(raw, fallbackId) {
  if (!isObject(raw) || !str(raw.exercise) || !MODES.includes(raw.mode)) return null
  const entry = {
    id: str(raw.id) ?? fallbackId,
    exercise: raw.exercise,
    mode: raw.mode,
    slot: count(raw.slot, 50),
    rating: RATINGS.includes(raw.rating) ? raw.rating : null,
  }
  switch (raw.mode) {
    case 'test':
      return { id: entry.id, exercise: entry.exercise, mode: 'test', passed: bool(raw.passed) }
    case 'timed':
    case 'reps':
      return {
        ...entry,
        completed: bool(raw.completed),
        durationSec: raw.mode === 'timed' ? seconds(raw.durationSec) : null,
        rx: sanitizeRx(raw.rx),
        repsDone: count(raw.repsDone, 10000),
      }
    case 'hold':
      return {
        ...entry,
        holds: (Array.isArray(raw.holds) ? raw.holds : []).map(seconds).filter((n) => n !== null),
        rx: sanitizeRx(raw.rx),
      }
    case 'hang':
      return { ...entry, completed: bool(raw.completed), pain: bool(raw.pain) }
    case 'lift': {
      // The 2a placeholder shape had a weight per set; one weight per exercise
      // now, so the first set's weight is kept.
      const old = Array.isArray(raw.sets) ? raw.sets.filter((set) => isObject(set)) : null
      return {
        ...entry,
        weight: old ? seconds(old[0]?.weight) : (raw.weight === null ? null : seconds(raw.weight)),
        unit: unit(raw.unit),
        reps: old ? repList(old.map((set) => set.reps)) : repList(raw.reps),
        rx: sanitizeRx(raw.rx),
      }
    }
    case 'cardio':
      return {
        ...entry,
        completed: bool(raw.completed),
        rounds: count(raw.rounds, 100),
        workSec: count(raw.workSec, 3600),
        restSec: count(raw.restSec, 3600),
        rx: sanitizeRx(raw.rx),
      }
    default:
      return null
  }
}

function sanitizeSessions(raw) {
  const sessions = []
  const seen = new Set()
  for (const session of Array.isArray(raw) ? raw : []) {
    if (!isObject(session) || !str(session.id) || seen.has(session.id)) continue
    if (!isDayKey(session.day)) continue
    seen.add(session.id)
    sessions.push({
      id: session.id,
      day: session.day,
      loc: LOCS.includes(session.loc) ? session.loc : 'home',
      kind: KINDS.includes(session.kind) ? session.kind : 'training',
      planDay: str(session.planDay),
      closed: bool(session.closed),
      entries: (Array.isArray(session.entries) ? session.entries : [])
        .map((entry, i) => sanitizeEntry(entry, `${session.id}-${i}`))
        .filter(Boolean),
    })
  }
  return sessions
}

const epoch = (value) => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null)

function sanitizeTimer(raw) {
  if (!isObject(raw) || !str(raw.sessionId) || !str(raw.exercise)) return null
  return {
    sessionId: raw.sessionId,
    slot: count(raw.slot, 50),
    exercise: raw.exercise,
    mode: MODES.includes(raw.mode) ? raw.mode : 'timed',
    startedAt: epoch(raw.startedAt),
    stoppedAt: epoch(raw.stoppedAt),
    holds: (Array.isArray(raw.holds) ? raw.holds : []).map(seconds).filter((n) => n !== null),
    weight: seconds(raw.weight),
    unit: unit(raw.unit),
    reps: repList(raw.reps),
    restStartedAt: epoch(raw.restStartedAt),
    restSec: count(raw.restSec, 3600),
  }
}

function sanitizeLifts(raw) {
  const out = {}
  if (!isObject(raw)) return out
  for (const [id, own] of Object.entries(raw)) {
    if (!isObject(own)) continue
    const start = seconds(own.start)
    const increment = seconds(own.increment)
    if (start === null && !(increment > 0)) continue
    out[id] = { start, increment: increment > 0 ? increment : null, unit: unit(own.unit) }
  }
  return out
}

/** One decision per week, the last one logged. */
function sanitizeDeloads(raw) {
  const byWeek = new Map()
  for (const d of Array.isArray(raw) ? raw : []) {
    if (isObject(d) && isDayKey(d.week) && DELOAD_ACTIONS.includes(d.action)) byWeek.set(d.week, { week: d.week, action: d.action })
  }
  return [...byWeek.values()].sort((a, b) => (a.week < b.week ? -1 : a.week > b.week ? 1 : 0))
}

/** Clean a stored training section. Never throws; missing parts get defaults. */
export function sanitize(raw, today) {
  if (!isObject(raw)) return defaults(today)
  return {
    equipment: sanitizeEquipment(raw.equipment),
    plans: {
      home: sanitizePlan(raw.plans?.home, DEFAULT_HOME_PLAN),
      gym: sanitizePlan(raw.plans?.gym, DEFAULT_GYM_PLAN),
    },
    sessions: sanitizeSessions(raw.sessions),
    lifts: sanitizeLifts(raw.lifts),
    deloads: sanitizeDeloads(raw.deloads),
    activeTimer: sanitizeTimer(raw.activeTimer),
  }
}

// --------------------------------------------------------------- migration ----

/**
 * v1 stored manual statuses under root.skills. Mastered ones become passed
 * placement tests (dated when they were set), joined by the first-run seeds;
 * practicing ones are dropped — they never proved anything.
 */
export function fromV1(rootRaw, today) {
  const section = defaults(today)
  const skills = isObject(rootRaw?.skills) ? rootRaw.skills : {}
  const byDay = new Map()
  for (const [id, entry] of Object.entries(skills)) {
    if (!isObject(entry) || entry.status !== 'mastered') continue
    const day = isDayKey(entry.updated) ? entry.updated : today
    if (!byDay.has(day)) byDay.set(day, [])
    byDay.get(day).push(id)
  }
  const migrated = [...byDay.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([day, ids]) => placementSession(ids, day, `v1-${day}`))
  section.sessions = [...migrated, ...section.sessions]
  return section
}

/**
 * v2 → v3 (Phase 2b). The v2 gym plan was always empty (there was no way to
 * edit it), so it becomes the default A/B/C plan. The home plan drops from 3
 * to 2 sessions a week to fit the weekly cap, unless the user had already
 * changed it from the old default of 3. New fields (lifts, deloads) come from
 * sanitize's defaults.
 */
export function fromV2(rootRaw, today) {
  const section = sanitize(rootRaw?.[KEY], today)
  if (!section.plans.gym.days.length) section.plans.gym = clone(DEFAULT_GYM_PLAN)
  if (section.plans.home.perWeek === V2_HOME_PER_WEEK) section.plans.home.perWeek = DEFAULT_HOME_PLAN.perWeek
  return section
}

/** Build this section from a stored root at any schema version. */
export function load(rootRaw, fromVersion, today) {
  if (fromVersion < 2) return fromV1(rootRaw, today)
  if (fromVersion < 3) return fromV2(rootRaw, today)
  return sanitize(rootRaw?.[KEY], today)
}
