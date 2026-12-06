// Weekly load across home and gym: the session cap and rest days. Pure. It
// only warns — nothing here blocks a session. A home and a gym session on the
// same day count as two sessions but one training day. Weeks run from
// WEEK_START in local day keys. Returns codes and numbers; wording is the UI's.

import { addDays, daysBetween, weekStartKey } from './dates.js'
import { MIN_REST_DAYS, WEEKLY_SESSION_CAP, WEEK_START } from './rules.js'

const LOCS = ['home', 'gym']

/** Sessions a week a plan asks for (0 when it has no days). */
export function planSessions(plan) {
  return plan?.days?.length ? plan.perWeek : 0
}

/**
 * Does the plan itself fit the week?
 * @returns {{ home, gym, total, cap, minRestDays, available, sharedDays,
 *   warnings: { code: 'over-cap' | 'too-many-days', ... }[] }}
 *   available: training days the rest-day rule leaves (7 − minRestDays)
 *   sharedDays: home sessions that must share a day with gym to fit
 */
export function planLoad(plans, { cap = WEEKLY_SESSION_CAP, minRestDays = MIN_REST_DAYS } = {}) {
  const home = planSessions(plans?.home)
  const gym = planSessions(plans?.gym)
  const total = home + gym
  const available = 7 - minRestDays
  const sharedDays = Math.max(0, total - available)
  const warnings = []
  if (total > cap) warnings.push({ code: 'over-cap', total, cap })
  if (Math.max(home, gym) > available) warnings.push({ code: 'too-many-days', needed: Math.max(home, gym), available })
  return { home, gym, total, cap, minRestDays, available, sharedDays, warnings }
}

/**
 * This week so far, and whether the rest of the plan still fits.
 * @returns {{ weekStart, weekEnd, done, doneAt: { home, gym }, trainingDays: string[],
 *   restSoFar, plannedLeft, maxRestLeft, cap, minRestDays,
 *   warnings: { code: 'over-cap' | 'plan-over-cap' | 'rest-squeeze', ... }[] }}
 *   maxRestLeft: rest days the week can still end with if the remaining plan
 *   is done, sharing days where possible.
 */
export function weekLoad({ sessions, plans, today, cap = WEEKLY_SESSION_CAP, minRestDays = MIN_REST_DAYS }) {
  const weekStart = weekStartKey(today, WEEK_START)
  const weekEnd = addDays(weekStart, 6)
  const thisWeek = sessions.filter((s) => s.kind === 'training' && s.day >= weekStart && s.day <= weekEnd)
  const doneAt = Object.fromEntries(LOCS.map((loc) => [loc, thisWeek.filter((s) => s.loc === loc).length]))
  const done = thisWeek.length
  const days = new Set(thisWeek.map((s) => s.day))
  const trainingDays = [...days].sort()

  const pastDays = daysBetween(weekStart, today)            // days before today in this week
  const restSoFar = pastDays - trainingDays.filter((d) => d < today).length
  const left = Object.fromEntries(LOCS.map((loc) => [loc, Math.max(0, planSessions(plans?.[loc]) - doneAt[loc])]))
  const plannedLeft = left.home + left.gym
  // Days from today to the end of the week that are still free, then the
  // fewest of them the remaining plan needs (home can share a gym day).
  const futureDays = daysBetween(today, weekEnd) + 1
  const usedFromToday = trainingDays.filter((d) => d >= today).length
  const needed = Math.max(left.home, left.gym)
  const freeDays = futureDays - usedFromToday
  const maxRestLeft = restSoFar + Math.max(0, freeDays - needed)

  const warnings = []
  if (done > cap) warnings.push({ code: 'over-cap', done, cap })
  else if (done + plannedLeft > cap) warnings.push({ code: 'plan-over-cap', planned: done + plannedLeft, cap })
  if (maxRestLeft < minRestDays) warnings.push({ code: 'rest-squeeze', maxRestLeft, minRestDays })
  return { weekStart, weekEnd, done, doneAt, trainingDays, restSoFar, plannedLeft, maxRestLeft, cap, minRestDays, warnings }
}

/**
 * Warnings for starting one more session today (at any location).
 * @returns {{ code: 'over-cap' | 'rest-days', ... }[]}
 */
export function startWarnings({ sessions, today, cap = WEEKLY_SESSION_CAP, minRestDays = MIN_REST_DAYS }) {
  const weekStart = weekStartKey(today, WEEK_START)
  const weekEnd = addDays(weekStart, 6)
  const thisWeek = sessions.filter((s) => s.kind === 'training' && s.day >= weekStart && s.day <= weekEnd)
  const days = new Set(thisWeek.map((s) => s.day))
  const warnings = []
  if (thisWeek.length + 1 > cap) warnings.push({ code: 'over-cap', after: thisWeek.length + 1, cap })
  const trainingDaysAfter = days.size + (days.has(today) ? 0 : 1)
  if (7 - trainingDaysAfter < minRestDays) warnings.push({ code: 'rest-days', restLeft: 7 - trainingDaysAfter, minRestDays })
  return warnings
}
