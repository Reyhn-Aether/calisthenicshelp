// JSON export and import. Pure: builds the file text and parses it back.
// Downloading and file picking belong to the UI; replacing state (and keeping
// a backup of what it replaces) belongs to state.js.
//
// The file wraps the state: { app, exportedOn, schemaVersion, state }. Import
// also accepts a bare state object. Either way it goes through the same
// migration as a load, so an old export comes back in the current shape.

import { dayKey } from './dates.js'
import { SCHEMA_VERSION, migrate } from './storage.js'
import { TRACKERS } from './trackers.js'

export const APP_ID = 'calisthenicshelp'

/** File name and text for an export. */
export function buildExport(state, today = dayKey()) {
  const payload = { app: APP_ID, exportedOn: today, schemaVersion: SCHEMA_VERSION, state }
  return {
    filename: `${APP_ID}-backup-${today}.json`,
    text: JSON.stringify(payload, null, 2),
  }
}

/** Counts that describe a state, for the import confirmation. */
export function summarize(state) {
  const sessions = (state.training?.sessions ?? []).filter((s) => s.kind === 'training')
  const days = sessions.map((s) => s.day).sort()
  return {
    sessions: sessions.length,
    entries: sessions.reduce((sum, s) => sum + s.entries.length, 0),
    firstDay: days[0] ?? null,
    lastDay: days[days.length - 1] ?? null,
  }
}

/**
 * Parse and validate an export file's text.
 * @returns {{ ok: true, state, summary, fromVersion } | { ok: false, error: string }}
 */
export function parseImport(text, today = dayKey()) {
  let raw
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: 'This file isn’t valid JSON.' }
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'This file doesn’t contain app data.' }
  }

  let body = raw
  if ('app' in raw) {
    if (raw.app !== APP_ID) return { ok: false, error: 'This file is from a different app.' }
    body = raw.state
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return { ok: false, error: 'This backup has no data in it.' }
    }
  }

  const version = body.schemaVersion
  if (!Number.isInteger(version) || version < 1) {
    return { ok: false, error: 'This file doesn’t look like a backup from this app.' }
  }
  if (version > SCHEMA_VERSION) {
    return { ok: false, error: 'This backup is from a newer version of the app. Update the app first.' }
  }
  const known = version === 1
    ? 'skills' in body
    : TRACKERS.some((tracker) => tracker.KEY in body)
  if (!known) return { ok: false, error: 'This backup has no app data in it.' }

  const state = migrate(body, today)
  return { ok: true, state, summary: summarize(state), fromVersion: version }
}
