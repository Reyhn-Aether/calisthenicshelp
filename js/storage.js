// The only module that touches localStorage.
//
// Reads never throw: unparseable, missing or foreign data falls back to
// defaults rather than breaking the app. Writes are best-effort — a full or
// blocked storage quota must not lose the in-memory session.
//
// Root shape: { schemaVersion, settings, [tracker.KEY]: section, ... }.
// Each tracker builds and migrates its own section (see trackers.js); this
// module only versions the root and handles shared settings.

import { dayKey } from './dates.js'
import { TRACKERS } from './trackers.js'

const KEY = 'calisthenicshelp:state'
const BACKUP_KEY = 'calisthenicshelp:backup'

/**
 * Schema history:
 *   1  Phase 1: { skills: { [id]: { status, updated } }, settings }
 *   2  Phase 2a: per-tracker sections; skill progress comes from the log.
 */
export const SCHEMA_VERSION = 2

const UNITS = ['lb', 'kg']

function sanitizeSettings(raw) {
  const settings = raw && typeof raw === 'object' && !Array.isArray(raw) ? { ...raw } : {}
  if (!UNITS.includes(settings.units)) settings.units = 'lb'
  return settings
}

/** A fresh state object. Nothing derived (XP, skill states) is ever stored. */
export function defaultState(today = dayKey()) {
  const state = { schemaVersion: SCHEMA_VERSION, settings: sanitizeSettings(null) }
  for (const tracker of TRACKERS) state[tracker.KEY] = tracker.defaults(today)
  return state
}

/**
 * Bring stored data of any version up to the current schema. Pure and
 * total: anything unusable becomes defaults. Also used by import.
 */
export function migrate(raw, today = dayKey()) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return defaultState(today)
  const version = Number.isInteger(raw.schemaVersion) && raw.schemaVersion >= 1 ? raw.schemaVersion : 1
  const state = { schemaVersion: SCHEMA_VERSION, settings: sanitizeSettings(raw.settings) }
  for (const tracker of TRACKERS) state[tracker.KEY] = tracker.load(raw, version, today)
  return state
}

/** Last write error, for the UI to surface if persistence is failing. */
let lastError = null
export function storageError() {
  return lastError
}

function read(key) {
  try {
    return window.localStorage.getItem(key)
  } catch (error) {
    lastError = error
    return null
  }
}

function write(key, state) {
  try {
    window.localStorage.setItem(key, JSON.stringify(state))
    lastError = null
    return true
  } catch (error) {
    lastError = error
    console.warn('Could not save state.', error)
    return false
  }
}

/**
 * How the last load went: 'empty' (first run), 'current', 'migrated' (from an
 * older schema), 'corrupt' (unparseable; defaults used) or 'unreadable'
 * (storage blocked). The caller persists 'empty' and 'migrated' straight away
 * so first-run seeds and migrations happen once, not on every launch.
 */
let lastLoad = 'empty'
export function loadStatus() {
  return lastLoad
}

export function load(today = dayKey()) {
  lastError = null
  const raw = read(KEY)
  if (lastError) {
    lastLoad = 'unreadable'
    return defaultState(today)
  }
  if (!raw) {
    lastLoad = 'empty'
    return defaultState(today)
  }
  try {
    const parsed = JSON.parse(raw)
    lastLoad = parsed?.schemaVersion === SCHEMA_VERSION ? 'current' : 'migrated'
    return migrate(parsed, today)
  } catch (error) {
    lastLoad = 'corrupt'
    // Corrupt JSON: start clean rather than leaving the app unusable. The bad
    // value stays in storage untouched until the next save, in case it's
    // worth recovering by hand.
    console.warn('Saved state could not be parsed; starting fresh.', error)
    return defaultState(today)
  }
}

export function save(state) {
  return write(KEY, state)
}

/** Keep a copy of the current state before an import replaces it. */
export function saveBackup(state) {
  return write(BACKUP_KEY, state)
}

/** The state saved before the last import, or null. */
export function loadBackup(today = dayKey()) {
  const raw = read(BACKUP_KEY)
  if (!raw) return null
  try {
    return migrate(JSON.parse(raw), today)
  } catch {
    return null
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
