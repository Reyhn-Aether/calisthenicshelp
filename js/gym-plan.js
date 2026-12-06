// The gym planner: which lift each slot of a gym rotation day trains. Pure
// functions over the stored plan, the derived gym evaluations and the gym's
// equipment. Mirrors plan.js for home skills; rotation order (which day is
// next) is shared and lives in plan.js.

import { GYM_LINE_BY_ID } from './data/gym-lines.js'
import { LIFT_BY_ID } from './data/lifts.js'
import { hasEquipment } from './equipment.js'

/** A line's lifts you can train with this equipment, in line order. */
export function lineLifts(line, owned) {
  return line.lifts
    .map((item) => (typeof item === 'string' ? { id: item } : item))
    .filter((item) => !(item.onlyWithout && owned[item.onlyWithout] === true))
    .map((item) => LIFT_BY_ID.get(item.id))
    .filter((lift) => lift && hasEquipment(lift, owned))
}

/** The line a slot trains: its alternative when swapped. */
export function slotLineId(slot) {
  return slot.swapped && slot.alt ? slot.alt : slot.line
}

/**
 * What a gym slot trains.
 * @param slot { line, pin, alt?, swapped? }
 * @param ctx  { gym (lifting.deriveGym output), owned }
 * @returns {{
 *   status: 'progress' | 'finisher' | 'pinned' | 'empty' | 'unknown',
 *   primary: object | null, backoff: null, line: object | null,
 *   previous?: object | null,   the lift this one was unlocked from
 *   firstTime?: boolean,        never logged: show the form reminder first
 *   unlocked?: boolean,         first session after an unlock
 * }}
 */
export function resolveGymSlot(slot, { gym, owned }) {
  const none = { primary: null, backoff: null }
  const sessionsOf = (lift) => gym?.evals.get(lift.id)?.sessions ?? 0

  if (slot.pin) {
    const lift = LIFT_BY_ID.get(slot.pin)
    if (!lift || !hasEquipment(lift, owned)) return { ...none, status: 'empty', line: null }
    return { ...none, status: 'pinned', primary: lift, line: null, previous: null, firstTime: sessionsOf(lift) === 0, unlocked: false }
  }

  const line = GYM_LINE_BY_ID.get(slotLineId(slot)) ?? null
  if (!line) return { ...none, status: 'unknown', line }
  const lifts = lineLifts(line, owned)
  if (!lifts.length) return { ...none, status: 'empty', line }

  if (line.kind === 'choice') {
    return { ...none, status: 'finisher', primary: lifts[0], line, previous: null, firstTime: sessionsOf(lifts[0]) === 0, unlocked: false }
  }

  let i = 0
  while (i < lifts.length - 1 && gym?.evals.get(lifts[i].id)?.unlockedOn) i += 1
  const lift = lifts[i]
  const firstTime = sessionsOf(lift) === 0
  return {
    ...none,
    status: 'progress',
    primary: lift,
    line,
    previous: i > 0 ? lifts[i - 1] : null,
    firstTime,
    unlocked: i > 0 && firstTime,
  }
}

/** Resolve every slot of a gym day; a later slot repeating a lift is a 'duplicate'. */
export function resolveGymDay(day, ctx) {
  const used = new Map()
  return day.slots.map((slot, index) => {
    const res = resolveGymSlot(slot, ctx)
    if (!res.primary) return res
    if (used.has(res.primary.id)) {
      return { status: 'duplicate', primary: null, backoff: null, line: res.line, duplicateOf: used.get(res.primary.id) }
    }
    used.set(res.primary.id, index)
    return res
  })
}
