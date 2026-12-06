// The only module that touches localStorage.
//
// Reads never throw: unparseable, missing or foreign data falls back to
// defaults rather than breaking the app. Writes are best-effort — a full or
// blocked storage quota must not lose the in-memory session.

const KEY = 'calisthenicshelp:state'

export const SCHEMA_VERSION = 1

/** A fresh state object. No XP total — XP is always derived from statuses. */
export function defaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    skills: {},
    settings: {},
  }
}

/** Last write error, for the UI to surface if persistence is failing. */
let lastError = null
export function storageError() {
  return lastError
}

function sanitizeSkills(raw) {
  const skills = {}
  if (!raw || typeof raw !== 'object') return skills
  for (const [id, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== 'object') continue
    const { status } = entry
    if (status !== 'practicing' && status !== 'mastered') continue
    skills[id] = {
      status,
      updated: typeof entry.updated === 'string' ? entry.updated : null,
    }
  }
  return skills
}

/**
 * Bring stored data up to the current schema. Each phase that changes the
 * shape adds a step here; existing data on the phone must survive a deploy.
 */
function migrate(raw) {
  const state = defaultState()
  if (!raw || typeof raw !== 'object') return state
  state.skills = sanitizeSkills(raw.skills)
  if (raw.settings && typeof raw.settings === 'object') {
    state.settings = { ...raw.settings }
  }
  return state
}

export function load() {
  lastError = null
  let raw = null
  try {
    raw = window.localStorage.getItem(KEY)
  } catch (error) {
    lastError = error
    return defaultState()
  }
  if (!raw) return defaultState()
  try {
    return migrate(JSON.parse(raw))
  } catch (error) {
    // Corrupt JSON: start clean rather than leaving the app unusable. The bad
    // value stays in storage untouched, in case it's worth recovering by hand.
    console.warn('Saved state could not be parsed; starting fresh.', error)
    return defaultState()
  }
}

export function save(state) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state))
    lastError = null
    return true
  } catch (error) {
    lastError = error
    console.warn('Could not save state.', error)
    return false
  }
}

export function clear() {
  try {
    window.localStorage.removeItem(KEY)
    lastError = null
    return true
  } catch (error) {
    lastError = error
    return false
  }
}
