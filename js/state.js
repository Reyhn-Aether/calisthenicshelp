// In-memory state plus the actions that change it.
//
// The cycle is always: mutate state -> persist -> notify subscribers, which
// re-render from state. Nothing renders from an event handler directly.
// Derived training data (skill states, XP, plan) is computed on demand and
// cached until the next change; it is never written to storage.

import { dayKey } from './dates.js'
import { derive } from './progression.js'
import * as storage from './storage.js'

let state = storage.load()
// Persist first-run seeds and migrations once, so they aren't redone (and
// re-dated) on every launch. Corrupt data is left alone until the next change.
if (['empty', 'migrated'].includes(storage.loadStatus())) storage.save(state)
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

/** Add an entry to a session. Returns the entry id. */
export function addEntry(sessionId, entry) {
  const id = entry.id ?? newId('e')
  replaceSession(sessionId, (session) => ({ ...session, entries: [...session.entries, { ...entry, id }] }))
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

// ------------------------------------------------------------------- timer ----

/** Start the per-exercise timer. Stored, so a reload or screen lock keeps it. */
export function startTimer({ sessionId, slot = null, exercise }, now = Date.now()) {
  setTraining({ activeTimer: { sessionId, slot, exercise, startedAt: now } })
}

/** Stop the timer; returns elapsed whole seconds, or null if none was running. */
export function stopTimer(now = Date.now()) {
  const timer = state.training.activeTimer
  if (!timer) return null
  setTraining({ activeTimer: null })
  return Math.max(0, Math.round((now - timer.startedAt) / 1000))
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
