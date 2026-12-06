// Shared bits for the gym screens: the gym context (equipment, units, user
// overrides, deload status), prescriptions in the display unit, lift links
// and the deload banner. Presentation only; the rules live in lifting.js.

import { resolveGymDay } from '../gym-plan.js'
import { deloadStatus, liftRx } from '../lifting.js'
import { button, el } from './dom.js'

/** Gym facts for one render. Computed once per render context. */
export function gymInfo(ctx) {
  if (ctx.gymInfo) return ctx.gymInfo
  const owned = ctx.training.equipment.gym ?? {}
  ctx.gymInfo = {
    owned,
    hasEquipment: Object.values(owned).some(Boolean),
    unit: ctx.state.settings.units,
    overrides: ctx.training.lifts ?? {},
    deload: deloadStatus({ sessions: ctx.training.sessions, deloads: ctx.training.deloads, gym: ctx.derived.gym, today: ctx.today }),
  }
  return ctx.gymInfo
}

/** What to do next time for a lift, in the display unit (deload-aware). */
export function rxFor(ctx, lift) {
  const g = gymInfo(ctx)
  return liftRx(lift, ctx.derived.gym.evals.get(lift.id), { unit: g.unit, overrides: g.overrides, deload: g.deload.active })
}

/** Resolve a gym rotation day's slots. */
export function resolveGym(ctx, day) {
  return resolveGymDay(day, { gym: ctx.derived.gym, owned: gymInfo(ctx).owned })
}

/** A tappable lift name that opens its sheet. */
export function liftLink(lift, label = lift.name) {
  return el('button', { className: 'link', text: label, attrs: { type: 'button', 'data-action': 'lift', 'data-lift': lift.id } })
}

const DELOAD_WHY = {
  scheduled: (s) => `${s.weeks} weeks of gym training in a row. Time for a lighter week so the next block goes further.`,
  stalled: (s) => `${s.weeks} weeks in and ${s.stalled.length} lifts have stalled. A lighter week usually breaks a stall.`,
  tired: (s) => `${s.weeks} weeks in and much of last week felt hard. A lighter week helps you recover.`,
}

/** The deload suggestion (take / skip) or the active deload note; null otherwise. */
export function deloadBanner(ctx) {
  const status = gymInfo(ctx).deload
  if (status.active) {
    return el('div', { className: 'notice notice--info', attrs: { role: 'status' }, children: [
      el('p', { children: [el('strong', { text: 'Deload week. ' }), el('span', { text: 'Gym lifts are 2 sets at about 80% of your working weight, and finishers are half the rounds. Easy is the point.' })] }),
    ] })
  }
  if (!status.due) return null
  return el('div', { className: 'notice notice--warn', attrs: { role: 'status' }, children: [
    el('p', { children: [el('strong', { text: 'Deload suggested. ' }), el('span', { text: DELOAD_WHY[status.reason](status) })] }),
    el('p', { className: 'muted', text: 'This week: 2 sets per lift at about 80% weight. These sessions won’t move your progression either way.' }),
    el('div', { className: 'row', children: [
      button('Take a deload this week', 'deload', { className: 'btn btn--primary', data: { decision: 'taken' } }),
      button('Not this week', 'deload', { className: 'btn btn--quiet', data: { decision: 'skipped' } }),
    ] }),
  ] })
}
