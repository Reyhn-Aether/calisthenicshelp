// In-memory state plus the actions that change it.
//
// The cycle is always: mutate state -> persist -> notify subscribers, which
// re-render from state. Nothing renders from an event handler directly.
// Derived training data (skill states, XP, plan) is computed on demand and
// cached until the next change; it is never written to storage.

import { dayKey } from './dates.js'
import { derive } from './progression.js'
import * as storage from './storage.js'

// storage.load never throws by design; the try is a last line of defence so a
// bug there shows an error screen instead of a blank page or lost data.
let state
let startupError = null
try {
  state = storage.load()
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
let derivedCache = null
const listeners = new Set()

/** Current state. Treat as read-only; go through the actions to change it. */
export function getState() {
  return state
}

export function getTraining() {
  return state.training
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
 */
export function beginExercise({ sessionId, slot = null, exercise, mode }, now = Date.now()) {
  setTraining({
    activeTimer: {
      sessionId, slot, exercise, mode,
      startedAt: mode === 'timed' ? now : null,
      stoppedAt: null,
      holds: [],
    },
  })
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
