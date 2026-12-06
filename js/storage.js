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
import { UNITS } from './units.js'

const KEY = 'calisthenicshelp:state'
const BACKUP_KEY = 'calisthenicshelp:backup'          // state before the last import
const CORRUPT_KEY = 'calisthenicshelp:corrupt'        // unparseable data, kept as found
const PRE_MIGRATION_PREFIX = 'calisthenicshelp:pre-migration-v' // + old schemaVersion

/** Where the original data of schema version ersion is kept before upgrading. */
export function preMigrationKey(version) {
  return PRE_MIGRATION_PREFIX + version
}

/**
 * Schema history:
 *   1  Phase 1: { skills: { [id]: { status, updated } }, settings }
 *   2  Phase 2a: per-tracker sections; skill progress comes from the log.
 *   3  Phase 2b: gym plan, lift and finisher entries, lift overrides, deloads;
 *      the body tracker (weekly body weight).
 */
export const SCHEMA_VERSION = 3

function sanitizeSettings(raw) {
  const settings = raw && typeof raw === 'object' && !Array.isArray(raw) ? { ...raw } : {}
  if (!UNITS.includes(settings.units)) settings.units = 'lb'
  // The "data was upgraded" message (set by state.js after a migration).
  const notice = settings.migrationNotice
  if (notice !== undefined && !(notice && Number.isInteger(notice.from) && Number.isInteger(notice.to))) {
    delete settings.migrationNotice
  }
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
 * How the last load went:
 *   'empty'             first run; defaults used
 *   'current'           saved data at this schema
 *   'migrated'          upgraded from an older schema (original copied first)
 *   'corrupt'           unparseable; defaults used, original copied aside
 *   'too-new'           saved by a newer version of the app; not touched
 *   'migration-failed'  the upgrade threw; original kept, nothing saved
 *   'unreadable'        storage blocked
 * The caller persists 'empty' and 'migrated' straight away so first-run seeds
 * and migrations happen once, not on every launch. After 'too-new' or
 * 'migration-failed' storage is locked: save() refuses to write, so the
 * original can't be overwritten by defaults.
 */
let lastLoad = 'empty'
let lastLoadError = null
let lastLoadVersion = null
let locked = false

export function loadStatus() {
  return lastLoad
}

/** The error behind 'migration-failed' (or a parse error), for display. */
export function loadError() {
  return lastLoadError
}

/** The schema version the last load found in storage (null when nothing usable was there). */
export function loadedVersion() {
  return lastLoadVersion
}

/** True when saving is refused to protect data that couldn't be loaded. */
export function isLocked() {
  return locked
}

/** Stop all writes to the main key (used if start-up fails unexpectedly). */
export function lock() {
  locked = true
}

/** Copy a raw stored string to another key, keeping any earlier copy. */
function keepRaw(key, raw) {
  try {
    if (window.localStorage.getItem(key) !== null) return true
    window.localStorage.setItem(key, raw)
    return true
  } catch (error) {
    console.warn(`Could not keep a copy under ${key}.`, error)
    return false
  }
}

/**
 * Load and migrate the saved state. Never throws. `migrateWith` is a seam for
 * the selftest; the app always uses migrate.
 */
export function load(today = dayKey(), migrateWith = migrate) {
  lastError = null
  lastLoadError = null
  lastLoadVersion = null
  locked = false
  const raw = read(KEY)
  if (lastError) {
    lastLoad = 'unreadable'
    return defaultState(today)
  }
  if (!raw) {
    lastLoad = 'empty'
    return defaultState(today)
  }

  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch (error) {
    // Corrupt JSON: start clean rather than leaving the app unusable, but
    // copy the bad value aside first so the next save can't destroy it.
    lastLoad = 'corrupt'
    lastLoadError = error
    keepRaw(CORRUPT_KEY, raw)
    console.warn('Saved state could not be parsed; starting fresh. A copy is kept.', error)
    return defaultState(today)
  }

  const version = Number.isInteger(parsed?.schemaVersion) ? parsed.schemaVersion : 1
  lastLoadVersion = version
  if (version > SCHEMA_VERSION) {
    // Written by a newer app than this one (an old cached copy running):
    // never downgrade it.
    lastLoad = 'too-new'
    locked = true
    return defaultState(today)
  }
  const upgrading = version < SCHEMA_VERSION
  // The untouched original, before any migration rewrites it.
  if (upgrading) keepRaw(preMigrationKey(version), raw)
  try {
    const state = migrateWith(parsed, today)
    lastLoad = upgrading ? 'migrated' : 'current'
    return state
  } catch (error) {
    lastLoad = 'migration-failed'
    lastLoadError = error
    locked = true
    console.error('Saved state could not be upgraded; it has been left untouched.', error)
    return defaultState(today)
  }
}

export function save(state) {
  if (locked) return false
  return write(KEY, state)
}

/**
 * Copies of the original data kept before each schema upgrade, oldest first:
 * [{ key, version, raw }]. They are never deleted by the app.
 */
export function preMigrationCopies() {
  const copies = []
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i)
      if (!key?.startsWith(PRE_MIGRATION_PREFIX)) continue
      const version = Number(key.slice(PRE_MIGRATION_PREFIX.length))
      copies.push({ key, version, raw: window.localStorage.getItem(key) })
    }
  } catch {
    // Storage blocked: nothing to list.
  }
  return copies.sort((a, b) => a.version - b.version)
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
