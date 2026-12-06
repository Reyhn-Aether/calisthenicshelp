// The lift sheet: form cues, what's next, unlock progress, weight history and
// the start weight / increment. Opened from any gym screen by tapping a lift.
// Lifts are not skills: no tree state, no test-out.

import { GYM_EQUIPMENT } from '../data/equipment.js'
import { GYM_HOWTO } from '../data/gym-howto.js'
import { GYM_LINES } from '../data/gym-lines.js'
import { LIFT_BY_ID } from '../data/lifts.js'
import { daysBetween } from '../dates.js'
import { liftIncrement, startWeight } from '../lifting.js'
import { setLiftOverride } from '../state.js'
import { LIFT_UNLOCK_CALM_SESSIONS, LIFT_UNLOCK_MIN_DAYS, LIFT_UNLOCK_SESSIONS } from '../rules.js'
import { lineChart } from './charts.js'
import { button, el, formatGymEntry, formatLiftNote, formatLiftRx, shortDay } from './dom.js'
import { gymInfo, rxFor } from './gym-common.js'
import { weightSeries } from './gym.js'

const EQUIPMENT_NAME = new Map(GYM_EQUIPMENT.map((e) => [e.id, e.name]))
const PATTERN_NAME = { squat: 'Squat', hinge: 'Hinge', hip: 'Hips', push: 'Push', pull: 'Pull', legs: 'Legs', core: 'Core', stamina: 'Stamina finisher' }
const itemId = (item) => (typeof item === 'string' ? item : item.id)

function equipmentText(lift) {
  return lift.equip.map((alt) => alt.map((id) => EQUIPMENT_NAME.get(id) ?? id).join(' + ')).join(' or ')
}

/** The lifts that come after this one in its progression lines. */
function successors(lift) {
  const out = []
  for (const line of GYM_LINES) {
    if (line.kind !== 'progression') continue
    const ids = line.lifts.map(itemId)
    const i = ids.indexOf(lift.id)
    if (i !== -1 && i < ids.length - 1) {
      const next = LIFT_BY_ID.get(ids[i + 1])
      if (next && !out.includes(next)) out.push(next)
    }
  }
  return out
}

function unlockText(lift, ev) {
  const next = successors(lift)
  if (!next.length) return null
  const names = next.map((l) => l.name).join(' / ')
  if (ev?.unlockedOn) return `Unlocked ${names} on ${shortDay(ev.unlockedOn)}. Your gym equipment decides when it takes over this slot.`
  const sessions = ev?.sessions ?? 0
  const span = sessions ? daysBetween(ev.days[0], ev.days[ev.days.length - 1]) : 0
  return `Next in line: ${names}. Unlocks after ${LIFT_UNLOCK_SESSIONS} sessions over at least ${LIFT_UNLOCK_MIN_DAYS / 7} weeks, with neither of the last ${LIFT_UNLOCK_CALM_SESSIONS} rated hard. So far: ${sessions} ${sessions === 1 ? 'session' : 'sessions'} over ${span} days.`
}

function settingsBlock(ctx, lift) {
  if (lift.kind !== 'lift' || lift.start === null) return null
  const { unit, overrides } = gymInfo(ctx)
  const own = overrides[lift.id]
  const start = startWeight(lift, unit, overrides)
  const inc = liftIncrement(lift, unit, overrides)
  const logged = (ctx.derived.gym.evals.get(lift.id)?.sessions ?? 0) > 0
  return el('div', { className: 'liftsettings', attrs: { 'data-lift': lift.id }, children: [
    el('h3', { text: 'Start weight and step' }),
    el('p', { className: 'muted', text: logged
      ? 'The start weight only matters until the first session; after that your log decides. The step is what gets added when you top the rep range.'
      : 'Deliberately light. Change it if it’s clearly too easy or too heavy for you. The step is what gets added when you top the rep range.' }),
    el('div', { className: 'pair', children: [
      el('label', { className: 'field', children: [
        el('span', { className: 'field__label', text: `Start (${unit}${lift.perHand ? ' each' : ''})` }),
        el('input', { className: 'input', attrs: { type: 'number', inputmode: 'decimal', min: 0, step: 'any', value: start ?? 0, name: 'start' } }),
      ] }),
      el('label', { className: 'field', children: [
        el('span', { className: 'field__label', text: `Step (${unit})` }),
        el('input', { className: 'input', attrs: { type: 'number', inputmode: 'decimal', min: 0.5, step: 'any', value: inc, name: 'increment' } }),
      ] }),
    ] }),
    el('div', { className: 'row', children: [
      button('Save', 'lift-save', { className: 'btn btn--primary', data: { lift: lift.id } }),
      own ? button('Back to default', 'lift-reset', { className: 'btn btn--quiet', data: { lift: lift.id } }) : null,
    ] }),
  ] })
}

export function render(ctx, sheet) {
  const lift = LIFT_BY_ID.get(sheet.lift)
  if (!lift) return el('p', { text: 'Unknown lift.' })
  const { unit } = gymInfo(ctx)
  const ev = ctx.derived.gym.evals.get(lift.id)
  const rx = rxFor(ctx, lift)
  const howto = GYM_HOWTO[lift.id]
  const history = (ev?.history ?? []).slice(-10).reverse()
  const series = weightSeries(ev, unit)

  return el('div', { className: 'sheet__body', children: [
    el('p', { className: 'eyebrow', text: `Gym · ${PATTERN_NAME[lift.pattern] ?? lift.pattern}` }),
    el('h2', { className: 'sheet__title', text: lift.name }),
    el('p', { className: 'sheet__next', text: `Next time: ${formatLiftRx(rx)}` }),
    formatLiftNote(rx) ? el('p', { className: 'muted', text: formatLiftNote(rx) }) : null,
    unlockText(lift, ev) ? el('p', { className: 'muted', text: unlockText(lift, ev) }) : null,
    el('p', { className: 'muted', text: `Equipment: ${equipmentText(lift)}.` }),
    el('p', { className: 'cue', text: lift.cue }),
    el('h3', { text: 'How to do it' }),
    howto ? el('ol', { className: 'steps', children: howto.steps.map((t) => el('li', { text: t })) }) : el('p', { text: lift.cue }),
    howto ? el('h3', { text: 'Common mistakes' }) : null,
    howto ? el('ul', { className: 'mistakes', children: howto.mistakes.map((t) => el('li', { text: t })) }) : null,
    el('h3', { text: 'History' }),
    lift.kind === 'lift' && series.length ? lineChart(series, { unit, label: `${lift.name} weight` }) : null,
    history.length
      ? el('ul', { className: 'history', children: history.map((h) => el('li', { children: [
        el('span', { className: 'history__day', text: shortDay(h.day) }),
        el('span', { text: formatGymEntry({ mode: lift.kind === 'cardio' ? 'cardio' : 'lift', ...h }) + (h.deload ? ' · deload' : '') }),
      ] })) })
      : el('p', { className: 'muted', text: 'Not logged yet.' }),
    settingsBlock(ctx, lift),
  ] })
}

export const actions = {
  'lift-save'(target, { ctx, toast }) {
    const box = target.closest('.liftsettings')
    const start = Number.parseFloat(box?.querySelector('[name="start"]')?.value)
    const increment = Number.parseFloat(box?.querySelector('[name="increment"]')?.value)
    if (!Number.isFinite(start) || start < 0 || start > 2000) { toast('Enter a start weight of 0 or more.'); return }
    if (!Number.isFinite(increment) || increment <= 0 || increment > 200) { toast('Enter a step bigger than 0.'); return }
    setLiftOverride(target.dataset.lift, { start: Math.round(start * 10) / 10, increment: Math.round(increment * 10) / 10 }, ctx().state.settings.units)
    toast('Saved')
  },
  'lift-reset'(target, { toast }) {
    setLiftOverride(target.dataset.lift, {})
    toast('Back to the default start weight')
  },
}
