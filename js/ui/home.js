// Home: the week's goals as progress rings, Home and Gym, swipeable, with
// what's still to do underneath, weekly-load warnings, the deload note, body
// weight and, after an upgrade, the data-migration message. Renders from
// state; the numbers come from week.js, plan.js, lifting.js and schedule.js.

import { LOCATIONS } from '../data/equipment.js'
import { resolveDay } from '../plan.js'
import { resolveGymDay } from '../gym-plan.js'
import { prescription } from '../progression.js'
import { dismissMigrationNotice } from '../state.js'
import { weekProgress } from '../week.js'
import { card as bodyCard } from './body.js'
import { button, el, formatLiftRx, formatRx, shortDay } from './dom.js'
import { deloadBanner, gymInfo, rxFor } from './gym-common.js'
import { loadWarnings, warningBox } from './load.js'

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

function remainingList(ctx, progress, loc) {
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
            const rxText = loc === 'gym'
              ? formatLiftRx(rxFor(ctx, primary))
              : formatRx(prescription(primary, ctx.derived.evals.get(primary.id), ctx.derived.fingers)) +
                (backoff ? ` · then ${backoff.name}` : '')
            const open = loc === 'gym'
              ? { 'data-action': 'lift', 'data-lift': primary.id }
              : { 'data-action': 'skill', 'data-skill': primary.id }
            return el('li', { className: 'todo__item', children: [
              el('button', {
                className: 'todo__open',
                attrs: { type: 'button', ...open },
                children: [
                  el('span', { className: 'todo__name', text: primary.name }),
                  el('span', { className: 'todo__rx', text: rxText }),
                ],
              }),
            ] })
          }),
        }),
      ],
    })),
  })
}

/** The upgrade message: shown until dismissed, so it can't be missed. */
function migrationCard(ctx) {
  const notice = ctx.state.settings.migrationNotice
  if (!notice) return null
  return el('section', { className: 'card card--notice', attrs: { role: 'status' }, children: [
    el('h2', { text: 'Your data was upgraded' }),
    el('p', { text: `This version of the app stores more (gym lifts, body weight), so your saved data was converted from format ${notice.from} to ${notice.to}${notice.day ? ` on ${shortDay(notice.day)}` : ''}. Your log, skills and settings carried over.` }),
    el('p', { className: 'muted', text: 'An untouched copy of the original is kept on this phone and can be downloaded any time from More → Backup.' }),
    el('div', { className: 'row', children: [
      button('Show me', 'more-loc', { className: 'btn', data: { anchor: 'backup' } }),
      button('Got it', 'dismiss-migration', { className: 'btn btn--primary' }),
    ] }),
  ] })
}

function gymCards(ctx, progress) {
  if (!gymInfo(ctx).hasEquipment) {
    return el('section', { className: 'card', children: [
      el('h2', { text: 'Gym' }),
      el('p', { className: 'muted', text: 'Mark the equipment your gym has, and days A, B and C fill in with lifts you can do there.' }),
      button('Choose gym equipment', 'more-loc', { className: 'btn btn--primary btn--block', data: { loc: 'gym', anchor: 'equipment' } }),
    ] })
  }
  return el('section', { className: 'card', children: [
    el('h2', { text: 'Still to do this week' }),
    deloadBanner(ctx),
    remainingList(ctx, progress, 'gym'),
    button('Go to the gym', 'train-loc', { className: 'btn btn--primary btn--block', data: { loc: 'gym' } }),
  ] })
}

export function render(ctx, view) {
  const loc = view.ring
  const progress = weekFor(ctx, loc)
  const plan = ctx.training.plans[loc]
  const sessionsLine = plan.perWeek && plan.days.length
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

  const warnings = warningBox(loadWarnings(ctx))
  return el('div', { className: 'view', children: [
    migrationCard(ctx),
    ringCard,
    warnings ? el('section', { className: 'card', children: [el('h2', { text: 'This week’s load' }), warnings] }) : null,
    loc === 'gym'
      ? gymCards(ctx, progress)
      : el('section', { className: 'card', children: [
        el('h2', { text: 'Still to do this week' }),
        remainingList(ctx, progress, 'home'),
        button('Go to training', 'train-loc', { className: 'btn btn--primary btn--block', data: { loc: 'home' } }),
      ] }),
    bodyCard(ctx),
  ] })
}

export const actions = {
  ring(target, { setView }) {
    setView({ ring: target.dataset.loc })
  },
  'train-loc'(target, { setView }) {
    setView({ tab: 'train', trainLoc: target.dataset.loc, sheet: null })
    window.scrollTo(0, 0)
  },
  'dismiss-migration'() {
    dismissMigrationNotice()
  },
}

/** Horizontal swipe on the ring card switches location. */
export function swipe(direction, { view, setView }) {
  const ids = LOCATIONS.map((l) => l.id)
  const i = ids.indexOf(view().ring)
  const next = ids[(i + (direction === 'left' ? 1 : -1) + ids.length) % ids.length]
  setView({ ring: next })
}
