// In-memory state plus the actions that change it.
//
// The cycle is always: mutate state -> persist -> notify subscribers, which
// re-render from state. Nothing renders from an event handler directly.
// Derived training data (skill states, XP, plan) is computed on demand and
// cached until the next change; it is never written to storage.

import { dayKey, weekStartKey } from './dates.js'
import { derive } from './progression.js'
import * as storage from './storage.js'
import { thisWeeksWeight, validWeight, withWeight } from './body.js'
import { WEEK_START } from './rules.js'

// storage.load never throws by design; the try is a last line of defence so a
// bug there shows an error screen instead of a blank page or lost data.
let state
let startupError = null
try {
  state = storage.load()
  // An upgrade leaves a notice in settings, so the message saying the data
  // was migrated (and where the original is) stays until it is dismissed,
  // even if the app is closed straight away.
  if (storage.loadStatus() === 'migrated') {
    state = { ...state, settings: { ...state.settings, migrationNotice: migrationNotice(storage.loadedVersion(), storage.SCHEMA_VERSION, dayKey()) } }
  }
  // Persist first-run seeds and migrations once, so they aren't redone (and
  // re-dated) on every launch. Corrupt data was copied aside by load.
  if (['empty', 'migrated'].includes(storage.loadStatus())) storage.save(state)
} catch (error) {
  startupError = error
  storage.lock()
  state = storage.defaultState()
}

/**
 * Anything about start-up the UI must show, or null:
 * { kind: 'fatal' | 'notice', status, error }. Fatal means saved data could
 * not be used and storage is locked so it can't be overwritten.
 */
export function startupProblem() {
  if (startupError) return { kind: 'fatal', status: 'load-threw', error: startupError }
  const status = storage.loadStatus()
  if (status === 'too-new' || status === 'migration-failed') return { kind: 'fatal', status, error: storage.loadError() }
  if (status === 'corrupt') return { kind: 'notice', status, error: storage.loadError() }
  return null
}

/** The settings record behind the "your data was upgraded" message. */
export function migrationNotice(from, to, day) {
  return { from, to, day }
}

/** Hide the upgrade message. */
export function dismissMigrationNotice() {
  const settings = { ...state.settings }
  delete settings.migrationNotice
  state = { ...state, settings }
  commit()
}
let derivedCache = null
const listeners = new Set()

/** Current state. Treat as read-only; go through the actions to change it. */
export function getState() {
  return state
}

export function getTraining() {
  return state.training
}

export function getBody() {
  return state.body
}

/** Progression derived from the log (see progression.derive). Cached. */
export function getDerived() {
  derivedCache ??= derive(state.training)
  return derivedCache
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function commit() {
  derivedCache = null
  storage.save(state)
  for (const listener of listeners) listener(state)
}

function setTraining(patch) {
  state = { ...state, training: { ...state.training, ...patch } }
  commit()
}

function setBody(patch) {
  state = { ...state, body: { ...state.body, ...patch } }
  commit()
}

/** A unique, sortable-enough id for a session or entry. */
export function newId(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

// --------------------------------------------------------------- settings ----

export function setSetting(key, value) {
  state = { ...state, settings: { ...state.settings, [key]: value } }
  commit()
}

// -------------------------------------------------------------- equipment ----

export function setEquipment(loc, id, on) {
  const current = { ...(state.training.equipment[loc] ?? {}) }
  if (on) current[id] = true
  else delete current[id]
  setTraining({ equipment: { ...state.training.equipment, [loc]: current } })
}

// ------------------------------------------------------------------- plans ----

export function setPlan(loc, plan) {
  setTraining({ plans: { ...state.training.plans, [loc]: plan } })
}

/** Flip a slot between its line and its alternative (e.g. carry ⇄ ab-wheel). */
export function toggleSlotSwap(loc, dayId, slotIndex) {
  const plan = structuredClone(state.training.plans[loc])
  const slot = plan?.days.find((d) => d.id === dayId)?.slots[slotIndex]
  if (!slot?.alt) return
  slot.swapped = !slot.swapped
  setPlan(loc, plan)
}

// ------------------------------------------------------------------- lifts ----

/**
 * Set or clear the user's start weight and increment for a lift, in `unit`.
 * Pass null for both to go back to the data's defaults.
 */
export function setLiftOverride(liftId, { start = null, increment = null } = {}, unit = state.settings.units) {
  const lifts = { ...state.training.lifts }
  if (start === null && increment === null) delete lifts[liftId]
  else lifts[liftId] = { start, increment, unit }
  setTraining({ lifts })
}

/** Take or skip this week's deload. One decision per week; the latest wins. */
export function decideDeload(action, today = dayKey()) {
  if (action !== 'taken' && action !== 'skipped') return
  const week = weekStartKey(today, WEEK_START)
  setTraining({ deloads: [...state.training.deloads.filter((d) => d.week !== week), { week, action }] })
}

// -------------------------------------------------------------------- body ----

/** Log this week's body weight (replacing any earlier entry this week). False if implausible. */
export function logBodyWeight(value, unit = state.settings.units, today = dayKey()) {
  if (!validWeight(value, unit)) return false
  setBody({ weights: withWeight(state.body.weights, { day: today, value, unit }) })
  return true
}

/** This week's body weight entry, or null. */
export function bodyWeightThisWeek(today = dayKey()) {
  return thisWeeksWeight(state.body.weights, today)
}

// ---------------------------------------------------------------- sessions ----

function replaceSession(id, update) {
  setTraining({
    sessions: state.training.sessions.map((session) => (session.id === id ? update(session) : session)),
  })
}

/** Start a training session for a rotation day. Closes any open one at the location. */
export function startSession(loc, planDay, today = dayKey()) {
  const id = newId('s')
  const sessions = state.training.sessions.map((session) =>
    session.loc === loc && session.kind === 'training' && !session.closed
      ? { ...session, closed: true }
      : session)
  sessions.push({ id, day: today, loc, kind: 'training', planDay, closed: false, entries: [] })
  setTraining({ sessions })
  return id
}

/**
 * Add an entry to a session. Returns the entry id. Finishes the exercise in
 * progress if this entry is its result.
 */
export function addEntry(sessionId, entry) {
  const id = entry.id ?? newId('e')
  const active = state.training.activeTimer
  const finishes = active && active.sessionId === sessionId && active.exercise === entry.exercise
  setTraining({
    sessions: state.training.sessions.map((session) =>
      session.id === sessionId ? { ...session, entries: [...session.entries, { ...entry, id }] } : session),
    ...(finishes ? { activeTimer: null } : {}),
  })
  return id
}

export function closeSession(sessionId) {
  replaceSession(sessionId, (session) => ({ ...session, closed: true }))
}

/** Record a placement test for a skill, in today's placement session. */
export function logPlacementTest(skillId, passed, today = dayKey()) {
  const entry = { id: newId('t'), exercise: skillId, mode: 'test', passed: Boolean(passed) }
  const existing = state.training.sessions.find((s) => s.kind === 'placement' && s.day === today)
  if (existing) {
    replaceSession(existing.id, (session) => ({ ...session, entries: [...session.entries, entry] }))
  } else {
    setTraining({
      sessions: [...state.training.sessions, {
        id: newId('p'), day: today, loc: 'home', kind: 'placement', planDay: null, closed: true, entries: [entry],
      }],
    })
  }
  return entry.id
}

// ---------------------------------------------------- exercise in progress ----
// One exercise at a time is "active". It is stored, so a reload or a locked
// screen never loses a running clock or the hold times so far. Clock values
// are epoch ms for a stopwatch only; days are always day keys.

/** Whole seconds between two epoch-ms instants. */
export function secondsBetween(from, to) {
  return Math.max(0, Math.round((to - from) / 1000))
}

/**
 * Begin an exercise. Timed work starts its clock immediately; holds wait for
 * each set to be started; untimed reps and hangs go straight to the result.
 * Lifts carry the working weight (one per exercise) and collect reps set by
 * set, with a rest countdown after each.
 */
export function beginExercise({ sessionId, slot = null, exercise, mode, weight = null, unit = state.settings.units }, now = Date.now()) {
  setTraining({
    activeTimer: {
      sessionId, slot, exercise, mode,
      startedAt: mode === 'timed' ? now : null,
      stoppedAt: null,
      holds: [],
      weight: mode === 'lift' ? weight : null,
      unit,
      reps: [],
      restStartedAt: null,
      restSec: null,
    },
  })
}

/** Change the lift in progress's working weight (null = bodyweight). */
export function setActiveWeight(weight) {
  const active = state.training.activeTimer
  if (!active || active.mode !== 'lift') return
  setTraining({ activeTimer: { ...active, weight } })
}

/** Record one finished set of the lift in progress and start the rest countdown. */
export function logSet(reps, restSec, now = Date.now()) {
  const active = state.training.activeTimer
  if (!active || active.mode !== 'lift' || !Number.isInteger(reps) || reps < 0) return
  setTraining({ activeTimer: { ...active, reps: [...active.reps, reps], restStartedAt: restSec ? now : null, restSec: restSec || null } })
}

/** Drop the last recorded set of the lift in progress. */
export function undoSet() {
  const active = state.training.activeTimer
  if (!active || !active.reps?.length) return
  setTraining({ activeTimer: { ...active, reps: active.reps.slice(0, -1), restStartedAt: null, restSec: null } })
}

/** End the rest countdown early. */
export function skipRest() {
  const active = state.training.activeTimer
  if (!active?.restStartedAt) return
  setTraining({ activeTimer: { ...active, restStartedAt: null, restSec: null } })
}

/** Start the clock (the next hold set). */
export function startClock(now = Date.now()) {
  const active = state.training.activeTimer
  if (!active) return
  setTraining({ activeTimer: { ...active, startedAt: now, stoppedAt: null } })
}

/**
 * Stop the clock. Timed work keeps the stop time until the result is saved;
 * a hold set is added to the list. Returns the seconds measured, or null.
 */
export function stopClock(now = Date.now()) {
  const active = state.training.activeTimer
  if (!active || !active.startedAt) return null
  const seconds = secondsBetween(active.startedAt, now)
  if (active.mode === 'hold') {
    setTraining({ activeTimer: { ...active, startedAt: null, holds: [...active.holds, seconds] } })
  } else {
    setTraining({ activeTimer: { ...active, stoppedAt: now } })
  }
  return seconds
}

/** Drop the last recorded hold set. */
export function undoHoldSet() {
  const active = state.training.activeTimer
  if (!active || !active.holds.length) return
  setTraining({ activeTimer: { ...active, holds: active.holds.slice(0, -1), startedAt: null } })
}

/** Abandon the exercise in progress without logging anything. */
export function cancelExercise() {
  setTraining({ activeTimer: null })
}

// ------------------------------------------------------------ import/reset ----

/** Replace all state with an imported (already migrated) state, keeping a backup. */
export function importState(next) {
  storage.saveBackup(state)
  state = next
  commit()
}

/** Wipe all progress back to first-run defaults. Asks nothing itself. */
export function resetAll(today = dayKey()) {
  state = storage.defaultState(today)
  commit()
}
