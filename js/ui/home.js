// Home: the week's goals as progress rings, Home and Gym, swipeable, with
// what's still to do underneath. Renders from state; no logic of its own
// beyond presentation — the numbers come from week.js and plan.js.

import { LOCATIONS } from '../data/equipment.js'
import { resolveDay } from '../plan.js'
import { resolveGymDay } from '../gym-plan.js'
import { weekProgress } from '../week.js'
import { button, el, formatRx, shortDay } from './dom.js'
import { prescription } from '../progression.js'

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

function ring(progress) {
  const fraction = progress.fraction ?? 0
  const svgNS = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(svgNS, 'svg')
  svg.setAttribute('viewBox', '0 0 120 120')
  svg.setAttribute('class', 'ring__svg')
  svg.setAttribute('aria-hidden', 'true')
  for (const [cls, dash] of [['ring__track', null], ['ring__fill', fraction]]) {
    const circle = document.createElementNS(svgNS, 'circle')
    circle.setAttribute('cx', '60')
    circle.setAttribute('cy', '60')
    circle.setAttribute('r', String(RADIUS))
    circle.setAttribute('class', cls)
    if (dash !== null) {
      circle.setAttribute('stroke-dasharray', `${CIRCUMFERENCE * dash} ${CIRCUMFERENCE}`)
      circle.setAttribute('transform', 'rotate(-90 60 60)')
    }
    svg.append(circle)
  }
  const label = progress.fraction === null ? '—' : `${Math.round(fraction * 100)}%`
  const sub = progress.total ? `${progress.logged} / ${progress.total} done` : 'no goal set'
  return el('div', {
    className: 'ring',
    attrs: {
      role: 'img',
      'aria-label': progress.fraction === null
        ? 'No weekly goal set'
        : `${progress.logged} of ${progress.total} exercises done this week`,
    },
    children: [
      svg,
      el('div', { className: 'ring__center', children: [
        el('strong', { className: 'ring__pct', text: label }),
        el('span', { className: 'ring__sub', text: sub }),
      ] }),
    ],
  })
}

function weekFor(ctx, loc) {
  const plan = ctx.training.plans[loc]
  const owned = ctx.training.equipment[loc] ?? {}
  const resolve = loc === 'gym'
    ? (day) => resolveGymDay(day, { gym: ctx.derived.gym, owned })
    : (day) => resolveDay(day, { derived: ctx.derived, owned, today: ctx.today })
  return weekProgress({
    plan,
    sessions: ctx.training.sessions,
    loc,
    today: ctx.today,
    resolveDay: resolve,
  })
}

function remainingList(ctx, progress) {
  if (!progress.remaining.length) {
    return el('p', { className: 'muted', text: progress.total ? 'All done for this week. Nice work.' : 'Nothing planned.' })
  }
  const byDay = []
  for (const item of progress.remaining) {
    let group = byDay[byDay.length - 1]
    const fresh = !group || group.dayId !== item.dayId || group.sessionId !== item.sessionId || group.slots.has(item.slotIndex)
    if (fresh) {
      group = { dayId: item.dayId, dayName: item.dayName, sessionId: item.sessionId, items: [], slots: new Set() }
      byDay.push(group)
    }
    group.items.push(item)
    group.slots.add(item.slotIndex)
  }
  return el('div', {
    className: 'todo',
    children: byDay.map((group) => el('section', {
      className: 'todo__day',
      children: [
        el('h3', { className: 'todo__title', text: group.sessionId ? `${group.dayName} · in progress` : group.dayName }),
        el('ul', {
          className: 'todo__list',
          children: group.items.map((item) => {
            const { primary, backoff } = item.resolution
            const ev = ctx.derived.evals.get(primary.id)
            return el('li', { className: 'todo__item', children: [
              el('button', {
                className: 'todo__open',
                attrs: { type: 'button', 'data-action': 'skill', 'data-skill': primary.id },
                children: [
                  el('span', { className: 'todo__name', text: primary.name }),
                  el('span', { className: 'todo__rx', text: formatRx(prescription(primary, ev, ctx.derived.fingers)) +
                    (backoff ? ` · then ${backoff.name}` : '') }),
                ],
              }),
            ] })
          }),
        }),
      ],
    })),
  })
}

export function render(ctx, view) {
  const loc = view.ring
  const progress = weekFor(ctx, loc)
  const plan = ctx.training.plans[loc]
  const sessionsLine = plan.perWeek
    ? `${progress.sessionsDone} of ${plan.perWeek} sessions · week of ${shortDay(progress.weekStart)}`
    : `Week of ${shortDay(progress.weekStart)}`

  const ringCard = el('section', {
    className: `ringcard ringcard--${loc}`,
    attrs: { 'data-swipe': 'ring', 'aria-roledescription': 'carousel' },
    children: [
      el('div', { className: 'seg', attrs: { role: 'tablist', 'aria-label': 'Weekly goals for' }, children:
        LOCATIONS.map((l) => button(l.name, 'ring', {
          className: 'seg__btn' + (l.id === loc ? ' seg__btn--on' : ''),
          data: { loc: l.id },
          attrs: { role: 'tab', 'aria-selected': String(l.id === loc) },
        })),
      }),
      ring(progress),
      el('p', { className: 'ringcard__meta', text: sessionsLine }),
      el('div', { className: 'dots', children: LOCATIONS.map((l) => el('span', { className: 'dot' + (l.id === loc ? ' dot--on' : '') })) }),
      el('p', { className: 'hint', text: 'Swipe the ring to switch between Home and Gym.' }),
    ],
  })

  if (loc === 'gym') {
    return el('div', { className: 'view', children: [
      ringCard,
      el('section', { className: 'card', children: [
        el('h2', { text: 'Gym' }),
        el('p', { className: 'muted', text: 'The gym rotation (days A, B and C) is set up. Gym equipment, logging and lifts arrive with the next update.' }),
      ] }),
    ] })
  }

  return el('div', { className: 'view', children: [
    ringCard,
    el('section', { className: 'card', children: [
      el('h2', { text: 'Still to do this week' }),
      remainingList(ctx, progress),
      loc === 'home' ? button('Go to training', 'tab', { className: 'btn btn--primary btn--block', data: { tab: 'train' } }) : null,
    ] }),
  ] })
}

export const actions = {
  ring(target, { setView }) {
    setView({ ring: target.dataset.loc })
  },
}

/** Horizontal swipe on the ring card switches location. */
export function swipe(direction, { view, setView }) {
  const ids = LOCATIONS.map((l) => l.id)
  const i = ids.indexOf(view().ring)
  const next = ids[(i + (direction === 'left' ? 1 : -1) + ids.length) % ids.length]
  setView({ ring: next })
}
