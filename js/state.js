// In-memory state plus the actions that change it.
//
// The cycle is always: mutate state -> persist -> notify subscribers, which
// re-render from state. Nothing renders from an event handler directly.

import { dayKey } from './dates.js'
import * as storage from './storage.js'

let state = storage.load()
const listeners = new Set()

/** Current state. Treat as read-only; go through the actions to change it. */
export function getState() {
  return state
}

/** Saved skill progress, keyed by skill id. */
export function getProgress() {
  return state.skills
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function commit() {
  storage.save(state)
  for (const listener of listeners) listener(state)
}

/**
 * Set a skill's status. Passing the status it already has clears it back to
 * untouched, so each control is a toggle.
 */
export function setSkillStatus(id, status) {
  const current = state.skills[id]?.status ?? null
  const next = current === status ? null : status
  if (next === null) {
    const { [id]: _removed, ...rest } = state.skills
    state.skills = rest
  } else {
    state.skills = { ...state.skills, [id]: { status: next, updated: dayKey() } }
  }
  commit()
  return next
}

export function setSetting(key, value) {
  state.settings = { ...state.settings, [key]: value }
  commit()
}

/** Wipe all progress. Used by the reset control; asks nothing itself. */
export function resetAll() {
  state = storage.defaultState()
  commit()
}
