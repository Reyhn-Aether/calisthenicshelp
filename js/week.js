// Weekly goals. Pure: the ring for one location is
//   slots logged this week ÷ (slots logged + slots still to do)
// where "still to do" is the open session's unlogged slots plus every slot of
// the next (perWeek − sessions this week) rotation days. Weeks run from
// WEEK_START (Monday) in local day keys; rotation days are not weekdays.

import { addDays, weekStartKey } from './dates.js'
import { nextDayIndex, openSession, sessionsAt } from './plan.js'
import { WEEK_START } from './rules.js'

/** Distinct plan slots that have at least one entry in a session. */
export function loggedSlots(session) {
  return new Set(session.entries.map((entry) => entry.slot).filter((slot) => slot !== null && slot !== undefined))
}

/**
 * @param args.plan     { perWeek, days }
 * @param args.sessions all stored sessions
 * @param args.loc      'home' | 'gym'
 * @param args.today    day key
 * @param args.resolveDay optional (day) => resolutions (plan.resolveDay);
 *                      slots that resolve to nothing trainable (no equipment,
 *                      resting, a duplicate of an earlier slot) are left out
 * @returns {{ weekStart, weekEnd, perWeek, sessionsDone, logged, remaining, total, fraction }}
 *   remaining: [{ dayId, dayName, slotIndex, slot, sessionId, resolution }] in the order they come up
 *   fraction: 0..1, or null when there is nothing to do and nothing done
 */
export function weekProgress({ plan, sessions, loc, today, resolveDay = null }) {
  const weekStart = weekStartKey(today, WEEK_START)
  const weekEnd = addDays(weekStart, 6)
  const thisWeek = sessionsAt(sessions, loc).filter((s) => s.day >= weekStart && s.day <= weekEnd)
  const logged = thisWeek.reduce((sum, session) => sum + loggedSlots(session).size, 0)

  const remaining = []
  const push = (day, sessionId, skip = new Set()) => {
    const resolved = resolveDay ? resolveDay(day) : null
    day.slots.forEach((slot, slotIndex) => {
      if (skip.has(slotIndex)) return
      const resolution = resolved ? resolved[slotIndex] : null
      if (resolved && !resolution?.primary) return
      remaining.push({ dayId: day.id, dayName: day.name, slotIndex, slot, sessionId, resolution })
    })
  }

  const days = plan.days
  if (days.length) {
    const open = openSession(sessions, loc, today)
    const openDay = open ? days.find((day) => day.id === open.planDay) : null
    if (openDay) push(openDay, open.id, loggedSlots(open))

    const toCome = Math.max(0, plan.perWeek - thisWeek.length)
    const start = openDay
      ? (days.indexOf(openDay) + 1) % days.length
      : nextDayIndex(plan, sessions, loc, today)
    for (let k = 0; k < toCome; k += 1) push(days[(start + k) % days.length], null)
  }

  const total = logged + remaining.length
  return {
    weekStart,
    weekEnd,
    perWeek: plan.perWeek,
    sessionsDone: thisWeek.length,
    logged,
    remaining,
    total,
    fraction: total ? logged / total : null,
  }
}
