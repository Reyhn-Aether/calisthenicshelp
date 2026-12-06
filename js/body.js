// The `body` tracker: weekly body weight. Its own section of state, apart from
// training, so food tracking can use it later. Pure: defaults, sanitizer,
// migration and the trend maths; no storage access.
//
// Stored shape:
//   weights  [{ day, value, unit }]  one per Mon–Sun week, oldest first.
//            Each entry keeps the unit it was logged in.

import { addDays, daysBetween, isDayKey, weekStartKey } from './dates.js'
import { WEEK_START } from './rules.js'
import { convert, unitOr } from './units.js'

export const KEY = 'body'

/** Plausible body weight range in lb (the kg equivalent is converted). */
const MIN_LB = 40
const MAX_LB = 900

/** Weeks of history the trend graph shows, and weeks used for the rate. */
export const TREND_WEEKS = 26
export const RATE_WEEKS = 8

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const weekOf = (day) => weekStartKey(day, WEEK_START)

export function defaults() {
  return { weights: [] }
}

/** True for a plausible weight in its unit. */
export function validWeight(value, unit) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return false
  const lb = convert(value, unitOr(unit), 'lb')
  return lb >= MIN_LB && lb <= MAX_LB
}

/** Keep one entry per week: the latest day, and the last logged on that day. */
function onePerWeek(list) {
  const byWeek = new Map()
  for (const entry of list) {
    const week = weekOf(entry.day)
    const held = byWeek.get(week)
    if (!held || entry.day >= held.day) byWeek.set(week, entry)
  }
  return [...byWeek.values()].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0))
}

export function sanitize(raw) {
  if (!isObject(raw)) return defaults()
  const weights = (Array.isArray(raw.weights) ? raw.weights : [])
    .filter((w) => isObject(w) && isDayKey(w.day) && validWeight(w.value, w.unit))
    .map((w) => ({ day: w.day, value: Math.round(w.value * 10) / 10, unit: unitOr(w.unit) }))
  return { weights: onePerWeek(weights) }
}

/** Build this section from a stored root at any schema version (new in v3). */
export function load(rootRaw, fromVersion) {
  if (fromVersion < 3) return defaults()
  return sanitize(rootRaw?.[KEY])
}

/** The weights list with an entry logged: it replaces any other entry that week. */
export function withWeight(weights, { day, value, unit }) {
  const week = weekOf(day)
  const kept = weights.filter((w) => weekOf(w.day) !== week)
  return onePerWeek([...kept, { day, value: Math.round(value * 10) / 10, unit: unitOr(unit) }])
}

/** This week's entry, if any. */
export function thisWeeksWeight(weights, today) {
  const week = weekOf(today)
  return weights.find((w) => weekOf(w.day) === week) ?? null
}

/**
 * The trend, in the display unit.
 * @returns {{ points: { day, value }[], latest: { day, value } | null,
 *   change4w: number | null,  latest minus the entry 4 weeks earlier
 *   perWeek: number | null,   least-squares slope over the last RATE_WEEKS weeks, per 7 days
 *   loggedThisWeek: boolean }}
 */
export function weightTrend(weights, unit, today, weeks = TREND_WEEKS) {
  const from = addDays(weekOf(today), -7 * (weeks - 1))
  const points = weights
    .filter((w) => w.day >= from && w.day <= today)
    .map((w) => ({ day: w.day, value: Math.round(convert(w.value, w.unit, unit) * 10) / 10 }))
  const latest = points[points.length - 1] ?? null

  let change4w = null
  if (latest) {
    const target = addDays(weekOf(latest.day), -28)
    const earlier = points.find((p) => weekOf(p.day) === target)
    if (earlier) change4w = Math.round((latest.value - earlier.value) * 10) / 10
  }

  let perWeek = null
  if (latest) {
    const rateFrom = addDays(weekOf(latest.day), -7 * (RATE_WEEKS - 1))
    const recent = points.filter((p) => p.day >= rateFrom)
    if (recent.length >= 2) {
      const xs = recent.map((p) => daysBetween(recent[0].day, p.day))
      const ys = recent.map((p) => p.value)
      const mx = xs.reduce((a, b) => a + b, 0) / xs.length
      const my = ys.reduce((a, b) => a + b, 0) / ys.length
      const sxx = xs.reduce((sum, x) => sum + (x - mx) ** 2, 0)
      if (sxx > 0) {
        const slope = xs.reduce((sum, x, i) => sum + (x - mx) * (ys[i] - my), 0) / sxx
        perWeek = Math.round(slope * 7 * 100) / 100
      }
    }
  }
  return { points, latest, change4w, perWeek, loggedThisWeek: Boolean(thisWeeksWeight(weights, today)) }
}
