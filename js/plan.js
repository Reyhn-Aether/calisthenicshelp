// The planner: which rotation day is next, and which exercise each slot of a
// day trains. Pure functions over the stored plan, derived progression and
// owned equipment. Nothing here is stored.

import { LINES } from './data/lines.js'
import { hasEquipment } from './equipment.js'
import { fingerAvailability, modeOf } from './progression.js'
import { SKILL_BY_ID, missingPrereqs } from './tree.js'
import { MIX_IN_ATTEMPTS, STRUGGLE_FAILS, WEEK_START } from './rules.js'
import { weekStartKey } from './dates.js'

export const LINE_BY_ID = new Map(LINES.map((line) => [line.id, line]))

/** A line's skills you can train with this equipment, easiest first. */
export function lineSkills(line, owned) {
  return line.skills
    .map((item) => (typeof item === 'string' ? { id: item } : item))
    .filter((item) => !(item.onlyWithout && owned[item.onlyWithout] === true))
    .map((item) => SKILL_BY_ID.get(item.id))
    .filter((skill) => skill && hasEquipment(skill, owned))
}

/**
 * The skill to actually train in order to work towards `skill`: the skill
 * itself if unlocked, else the first trainable prerequisite on the way to it.
 * Null when every route needs equipment you don't have.
 */
export function frontier(skill, mastered, owned, seen = new Set()) {
  if (seen.has(skill.id)) return null
  seen.add(skill.id)
  const missing = missingPrereqs(skill, mastered)
  if (!missing.length) return skill
  for (const prereq of missing) {
    if (!hasEquipment(prereq, owned)) continue
    const found = frontier(prereq, mastered, owned, seen)
    if (found) return found
  }
  return null
}

/**
 * What a plan slot trains.
 * @param slot  { line, pin }
 * @param ctx   { derived, owned, today }
 * @returns {{
 *   status: 'progress' | 'maintenance' | 'pinned' | 'resting' | 'blocked' | 'empty' | 'unknown',
 *   primary: object | null,   skill to train
 *   backoff: object | null,   easier skill to finish with, while mixing in or struggling
 *   line: object | null,
 *   reason?: string, until?: string, needs?: object[],
 * }}
 */
export function resolveSlot(slot, { derived, owned, today }) {
  const none = { primary: null, backoff: null }

  if (slot.pin) {
    const skill = SKILL_BY_ID.get(slot.pin)
    if (!skill || !hasEquipment(skill, owned)) return { ...none, status: 'empty', line: null }
    const rest = restingFor(skill, derived, today)
    if (rest) return { ...none, ...rest, line: null }
    return { ...none, status: 'pinned', primary: skill, line: null }
  }

  const line = LINE_BY_ID.get(slot.line) ?? null
  if (!line) return { ...none, status: 'unknown', line }
  const skills = lineSkills(line, owned)
  if (!skills.length) return { ...none, status: 'empty', line }

  const rest = restingFor(skills[0], derived, today)
  if (rest) return { ...none, ...rest, line }

  const index = skills.findIndex((skill) => !derived.mastered.has(skill.id))
  if (index === -1) {
    return { ...none, status: 'maintenance', primary: skills[skills.length - 1], line }
  }

  const target = skills[index]
  const primary = frontier(target, derived.mastered, owned)
  if (!primary) {
    return { ...none, status: 'blocked', line, needs: missingPrereqs(target, derived.mastered) }
  }

  let backoff = null
  const previous = index > 0 ? skills[index - 1] : null
  if (previous && primary === target) {
    const ev = derived.evals.get(primary.id)
    const mixingIn = (ev?.completed ?? 0) < MIX_IN_ATTEMPTS
    const struggling = (ev?.failStreak ?? 0) >= STRUGGLE_FAILS
    if (mixingIn || struggling) backoff = previous
  }
  return { status: 'progress', primary, backoff, line }
}

/**
 * Resolve every slot of a rotation day. When two slots land on the same
 * exercise (two lines routing through one prerequisite), the later one is
 * marked 'duplicate' with nothing to train, so a day never repeats itself.
 */
export function resolveDay(day, ctx) {
  const used = new Map()
  return day.slots.map((slot, index) => {
    const res = resolveSlot(slot, ctx)
    if (!res.primary) return res
    if (used.has(res.primary.id)) {
      return { status: 'duplicate', primary: null, backoff: null, line: res.line, duplicateOf: used.get(res.primary.id) }
    }
    used.set(res.primary.id, index)
    return res
  })
}

/** Hangboard slots rest when the protocol's frequency limits say so. */
function restingFor(skill, derived, today) {
  if (modeOf(skill) !== 'hang') return null
  const available = fingerAvailability(derived.fingers, today)
  if (available.ok) return null
  return { status: 'resting', reason: available.reason, until: available.until }
}

// --------------------------------------------------------------- rotation ----

/** Training sessions at a location, in date order (ties keep log order). */
export function sessionsAt(sessions, loc) {
  return sessions
    .map((session, order) => ({ session, order }))
    .filter(({ session }) => session.kind === 'training' && session.loc === loc)
    .sort((a, b) => (a.session.day < b.session.day ? -1 : a.session.day > b.session.day ? 1 : a.order - b.order))
    .map(({ session }) => session)
}

/** The unfinished session at a location this week, if any. Older ones count as done. */
export function openSession(sessions, loc, today) {
  const weekStart = weekStartKey(today, WEEK_START)
  const list = sessionsAt(sessions, loc)
  const last = list[list.length - 1]
  return last && !last.closed && last.day >= weekStart && last.day <= today ? last : null
}

/** Index of the rotation day to train next at a location. -1 if the plan is empty. */
export function nextDayIndex(plan, sessions, loc, today) {
  if (!plan.days.length) return -1
  const open = openSession(sessions, loc, today)
  if (open) {
    const i = plan.days.findIndex((day) => day.id === open.planDay)
    if (i !== -1) return i
  }
  const list = sessionsAt(sessions, loc)
  for (let k = list.length - 1; k >= 0; k -= 1) {
    const i = plan.days.findIndex((day) => day.id === list[k].planDay)
    if (i !== -1) return (i + 1) % plan.days.length
  }
  return 0
}

/** The rotation day to train next at a location, or null. */
export function nextPlanDay(plan, sessions, loc, today) {
  const i = nextDayIndex(plan, sessions, loc, today)
  return i === -1 ? null : plan.days[i]
}
