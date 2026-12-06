// Local calendar days, not UTC timestamps. Streaks and logs must line up with
// the days the user actually trained, so a day key is always local.

/** Local day key for a Date (defaults to now), as YYYY-MM-DD. */
export function dayKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** True for a well-formed YYYY-MM-DD string. */
export function isDayKey(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

/** A day key rendered for display, e.g. "5 Dec 2026". */
export function formatDayKey(key) {
  if (!isDayKey(key)) return ''
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}
