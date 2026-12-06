// The skill sheet: how to do it, what's next, history and "test out". Opened
// from any screen by tapping an exercise.

import { HOWTO } from '../data/howto.js'
import { HOME_EQUIPMENT } from '../data/equipment.js'
import { CATEGORIES } from '../data/skills.js'
import { modeOf, prescription } from '../progression.js'
import { logPlacementTest } from '../state.js'
import { SKILL_BY_ID, displayState, missingPrereqs } from '../tree.js'
import { button, el, formatEntry, formatGoal, formatRx, formatTarget, shortDay } from './dom.js'
import { safetyNote } from './train.js'
import { STATE_LABEL } from './tree-view.js'

const EQUIPMENT_NAME = new Map(HOME_EQUIPMENT.map((e) => [e.id, e.name]))

function equipmentText(skill) {
  if (!skill.equip?.length) return 'No equipment.'
  return skill.equip.map((alt) => alt.map((id) => EQUIPMENT_NAME.get(id) ?? id).join(' + ')).join(' or ')
}

export function render(ctx, sheet) {
  const skill = SKILL_BY_ID.get(sheet.skill)
  if (!skill) return el('p', { text: 'Unknown exercise.' })
  const howto = HOWTO[skill.id]
  const ev = ctx.derived.evals.get(skill.id)
  const state = displayState(skill, ctx.derived, ctx.ownedAll)
  const category = CATEGORIES.find((c) => c.id === skill.category)
  const rx = prescription(skill, ev, ctx.derived.fingers)
  const history = ctx.derived.entries.filter((e) => e.exercise === skill.id).slice(-8).reverse()
  const missing = missingPrereqs(skill, ctx.derived.mastered)
  const testable = modeOf(skill) !== 'hang' && !ctx.derived.mastered.has(skill.id)

  return el('div', { className: 'sheet__body', children: [
    el('p', { className: 'eyebrow', text: `${category?.name ?? ''} · Tier ${skill.tier}` }),
    el('h2', { className: 'sheet__title', text: skill.name }),
    el('p', { className: 'sheet__state', children: [
      el('span', { className: `badge badge--${state}`, text: state === 'hidden' ? 'Needs equipment' : STATE_LABEL[state] }),
      el('span', { text: ` Goal: ${formatGoal(skill.goal)}` }),
    ] }),
    state === 'mastered' ? null : el('p', { className: 'sheet__next', text: `Next time: ${formatRx(rx)}` }),
    rx.mode === 'timed' && state !== 'mastered' ? el('p', { className: 'muted', text: formatTarget(rx) }) : null,
    missing.length ? el('p', { className: 'muted', text: `Unlocks after: ${missing.map((s) => s.name).join(', ')}` }) : null,
    el('p', { className: 'muted', text: `Equipment: ${equipmentText(skill)}` }),
    skill.untimed ? el('p', { className: 'muted', text: 'Untimed: go slow and controlled. Progress comes from finishing the sets and it feeling easy.' }) : null,
    modeOf(skill) === 'hang' ? safetyNote() : null,
    el('h3', { text: 'How to do it' }),
    howto ? el('ol', { className: 'steps', children: howto.steps.map((t) => el('li', { text: t })) }) : el('p', { text: skill.cue }),
    howto ? el('h3', { text: 'Common mistakes' }) : null,
    howto ? el('ul', { className: 'mistakes', children: howto.mistakes.map((t) => el('li', { text: t })) }) : null,
    el('h3', { text: 'History' }),
    history.length
      ? el('ul', { className: 'history', children: history.map((e) => el('li', { children: [
        el('span', { className: 'history__day', text: shortDay(e.day) }),
        el('span', { text: formatEntry(e) }),
      ] })) })
      : el('p', { className: 'muted', text: 'Not logged yet.' }),
    testable ? el('div', { className: 'testout', children: [
      el('p', { className: 'muted', text: `Already have this? Test out if you can do ${formatGoal(skill.goal)} with clean form today. It also clears everything behind it. No XP.` }),
      button('Test out of this skill', 'test-out', { className: 'btn btn--block', data: { skill: skill.id } }),
    ] }) : null,
  ] })
}

export const actions = {
  'test-out'(target, { today, celebrate }) {
    const skill = SKILL_BY_ID.get(target.dataset.skill)
    if (!skill) return
    const ok = window.confirm(`Test out of ${skill.name}?\n\nOnly if you can do ${formatGoal(skill.goal)} with clean form right now. It marks this and every skill behind it as mastered.`)
    if (!ok) return
    celebrate(() => logPlacementTest(skill.id, true, today()))
  },
}
