// Gym training: pick the next gym day (A, B, C), then log each lift as one
// weight with reps set by set, resting between sets on a countdown. Finishers
// run as timed intervals. Every exercise ends with an easy/right/hard rating.
// Also the Lifts list (weight history) shown below the start card.
//
// The lift in progress is stored (state.activeTimer), so a reload or a locked
// screen keeps the weight, the sets so far and the rest countdown.

import { GYM_HOWTO } from '../data/gym-howto.js'
import { LIFTS, LIFT_BY_ID } from '../data/lifts.js'
import { hasEquipment } from '../equipment.js'
import { intervalPhase, restRemaining } from '../lifting.js'
import { nextPlanDay, openSession } from '../plan.js'
import {
  addEntry, beginExercise, closeSession, decideDeload, logSet, setActiveWeight, skipRest,
  startClock, startSession, stopClock, toggleSlotSwap, undoSet,
} from '../state.js'
import { convert } from '../units.js'
import { GYM_LINE_BY_ID } from '../data/gym-lines.js'
import { sparkline } from './charts.js'
import { button, el, formatDuration, formatGymEntry, formatLiftNote, formatLiftRx, formatLoad, shortDay } from './dom.js'
import { deloadBanner, gymInfo, liftLink, resolveGym, rxFor } from './gym-common.js'
import { startWarningTexts, warningBox } from './load.js'

const LOC = 'gym'

const PATTERNS = [
  ['squat', 'Squat'], ['hinge', 'Hinge'], ['hip', 'Hips'], ['push', 'Push'], ['pull', 'Pull'],
  ['legs', 'Legs'], ['core', 'Core'], ['stamina', 'Stamina'],
]

function slotNote(res) {
  if (res.status === 'duplicate') return `Same lift as slot ${res.duplicateOf + 1}, so it’s skipped today.`
  if (res.status === 'empty') return 'Needs gym equipment you haven’t marked as owned (More → Gym).'
  if (res.status === 'unknown') return 'This slot’s line no longer exists. Edit it in More → Gym.'
  return null
}

function newLiftBadge(res) {
  if (!res?.primary || !res.firstTime) return null
  return el('span', { className: 'badge badge--new', text: res.unlocked ? 'Unlocked · read the form first' : 'New · read the form first' })
}

function swapButton(slot, dayId, index) {
  if (!slot.alt) return null
  const other = GYM_LINE_BY_ID.get(slot.swapped ? slot.line : slot.alt)
  return button(`Swap to ${other?.name ?? 'the alternative'}`, 'swap-slot', {
    className: 'btn btn--quiet btn--small',
    data: { day: dayId, slot: index },
  })
}

// ---------------------------------------------------------------- pre-session ----

function setupCard() {
  return el('section', { className: 'card', children: [
    el('h2', { text: 'Set up your gym' }),
    el('p', { className: 'muted', text: 'Mark the equipment your gym has. Days A, B and C fill in with lifts you can do there: machines and simple free weights first, barbell lifts later.' }),
    button('Choose gym equipment', 'more-loc', { className: 'btn btn--primary btn--block', data: { loc: 'gym', anchor: 'equipment' } }),
  ] })
}

function startCard(ctx, view) {
  const plan = ctx.training.plans[LOC]
  if (!plan.days.length) {
    return el('section', { className: 'card', children: [
      el('h2', { text: 'No gym rotation yet' }),
      el('p', { className: 'muted', text: 'Add gym days in More → Gym.' }),
      button('Open More', 'more-loc', { className: 'btn btn--primary btn--block', data: { loc: 'gym', anchor: 'rotation' } }),
    ] })
  }
  const next = nextPlanDay(plan, ctx.training.sessions, LOC, ctx.today)
  const day = plan.days.find((d) => d.id === view.pickGymDay) ?? next
  const resolved = resolveGym(ctx, day)
  return el('section', { className: 'card', children: [
    el('p', { className: 'eyebrow', text: day === next ? 'Next gym day' : 'Chosen day' }),
    el('h2', { text: day.name }),
    deloadBanner(ctx),
    el('ol', { className: 'plan', children: resolved.map((res, i) => {
      const slot = day.slots[i]
      if (!res.primary) {
        return el('li', { className: 'plan__item plan__item--off', children: [
          el('span', { text: res.line?.name ?? `Slot ${i + 1}` }),
          el('span', { className: 'plan__rx', text: slotNote(res) ?? '' }),
          swapButton(slot, day.id, i),
        ] })
      }
      const rx = rxFor(ctx, res.primary)
      return el('li', { className: 'plan__item', children: [
        el('div', { className: 'plan__head', children: [liftLink(res.primary), newLiftBadge(res)] }),
        el('span', { className: 'plan__rx', text: formatLiftRx(rx) }),
        swapButton(slot, day.id, i),
      ] })
    }) }),
    warningBox(startWarningTexts(ctx)),
    button(`Start ${day.name}`, 'gym-start', { className: 'btn btn--primary btn--block', data: { day: day.id } }),
    el('label', { className: 'field', children: [
      el('span', { className: 'field__label', text: 'Or pick another day' }),
      el('select', {
        className: 'select',
        attrs: { 'data-change': 'gym-pick-day' },
        children: plan.days.map((d) => el('option', { text: d.name, attrs: { value: d.id, selected: d.id === day.id } })),
      }),
    ] }),
  ] })
}

/** Weights logged for a lift (deload sets left out), in the display unit. */
export function weightSeries(ev, unit) {
  return (ev?.history ?? [])
    .filter((h) => !h.deload && typeof h.weight === 'number')
    .map((h) => ({ day: h.day, value: Math.round(convert(h.weight, h.unit, unit) * 10) / 10 }))
}



function liftsCard(ctx) {
  const { owned, unit } = gymInfo(ctx)
  const evals = ctx.derived.gym.evals
  const shown = LIFTS.filter((lift) => hasEquipment(lift, owned) || (evals.get(lift.id)?.sessions ?? 0) > 0)
  if (!shown.length) return null
  return el('section', { className: 'card', attrs: { id: 'lifts' }, children: [
    el('h2', { text: 'Lifts' }),
    el('p', { className: 'muted', text: 'Everything your gym equipment allows, with your last weight. Tap for form cues, history and start weight.' }),
    ...PATTERNS.map(([pattern, name]) => {
      const group = shown.filter((l) => l.pattern === pattern)
      if (!group.length) return null
      return el('div', { className: 'liftgroup', children: [
        el('h3', { className: 'todo__title', text: name }),
        el('ul', { className: 'todo__list', children: group.map((lift) => {
          const ev = evals.get(lift.id)
          const last = ev?.last
          const series = weightSeries(ev, unit)
          const latest = series[series.length - 1]
          const line = !last ? 'Not logged yet'
            : lift.kind === 'cardio' ? `${ev.sessions} sessions · last ${shortDay(last.day)}`
              : `${latest ? formatLoad(latest.value, unit, lift.perHand) : 'bodyweight'} · last ${shortDay(last.day)}`
          return el('li', { children: [el('button', {
            className: 'todo__open liftrow',
            attrs: { type: 'button', 'data-action': 'lift', 'data-lift': lift.id },
            children: [
              el('span', { className: 'liftrow__text', children: [
                el('span', { className: 'todo__name', text: lift.name }),
                el('span', { className: 'todo__rx', text: line }),
              ] }),
              sparkline(series.map((p) => p.value)),
            ],
          })] })
        }) }),
      ] })
    }),
  ] })
}

// ------------------------------------------------------------------ session ----

function sessionView(ctx, view, session) {
  const plan = ctx.training.plans[LOC]
  const day = plan.days.find((d) => d.id === session.planDay)
  const active = ctx.training.activeTimer?.sessionId === session.id ? ctx.training.activeTimer : null
  const resolved = day ? resolveGym(ctx, day) : []

  const slots = (day?.slots ?? []).map((slot, i) => {
    const logged = session.entries.filter((e) => e.slot === i)
    const res = resolved[i]
    const todo = res.primary && !logged.some((e) => e.exercise === res.primary.id) ? res.primary : null
    const children = [
      el('p', { className: 'slot__line', text: `${i + 1}. ${res.line?.name ?? (slot.pin ? 'Pinned' : 'Slot')}` }),
      ...logged.map((entry) => el('p', { className: 'slot__done', children: [
        el('span', { className: 'tick', text: '✓', attrs: { 'aria-hidden': 'true' } }),
        el('span', { text: `${LIFT_BY_ID.get(entry.exercise)?.name ?? entry.exercise} — ${formatGymEntry(entry)}` }),
      ] })),
    ]
    if (!logged.length && !res.primary) {
      children.push(el('p', { className: 'muted', text: slotNote(res) ?? 'Nothing to train here today.' }))
      children.push(swapButton(slot, day.id, i))
    }
    if (todo) {
      const rx = rxFor(ctx, todo)
      children.push(el('div', { className: 'ex', children: [
        el('div', { className: 'ex__head', children: [liftLink(todo), newLiftBadge(res)] }),
        el('span', { className: 'ex__rx', text: formatLiftRx(rx) }),
        el('p', { className: 'ex__target', text: formatLiftNote(rx) }),
        ctx.training.activeTimer ? null : el('div', { className: 'row', children: [
          button('Start', 'gym-begin', { className: 'btn btn--primary', data: { lift: todo.id, slot: i } }),
          swapButton(slot, day.id, i),
        ] }),
      ] }))
    }
    return el('li', { className: 'slot' + (todo ? '' : ' slot--done'), children })
  })

  const started = session.day === ctx.today ? 'today' : shortDay(session.day)
  return [
    active ? activePanel(ctx, view, active, resolved[active.slot]) : null,
    el('section', { className: 'card', children: [
      el('p', { className: 'eyebrow', text: `Gym · in progress · started ${started}` }),
      el('h2', { text: day?.name ?? 'Gym session' }),
      deloadBanner(ctx),
      day ? el('ol', { className: 'slots', children: slots }) : el('p', { className: 'muted', text: 'This gym day was deleted. Finish the session to move on.' }),
      button('Finish session', 'gym-finish-session', { className: 'btn btn--block', data: { session: session.id }, disabled: Boolean(active) }),
    ] }),
  ]
}

// ------------------------------------------------------------- active panel ----

function formReminder(lift, open) {
  const howto = GYM_HOWTO[lift.id]
  if (!howto) return el('p', { className: 'muted', text: lift.cue })
  return el('details', { className: 'formcues', attrs: { open }, children: [
    el('summary', { text: open ? 'Form reminder: read before your first set' : 'Form cues' }),
    el('ol', { className: 'steps', children: howto.steps.map((t) => el('li', { text: t })) }),
    el('p', { className: 'muted', text: 'Watch out for:' }),
    el('ul', { className: 'mistakes', children: howto.mistakes.map((t) => el('li', { text: t })) }),
  ] })
}

function rateButtons() {
  return el('div', { className: 'rate', children: [
    button('Easy', 'gym-rate', { className: 'btn btn--rate btn--easy', data: { rating: 'easy' } }),
    button('Right', 'gym-rate', { className: 'btn btn--rate btn--right', data: { rating: 'right' } }),
    button('Hard', 'gym-rate', { className: 'btn btn--rate btn--hard', data: { rating: 'hard' } }),
  ] })
}

function liftBody(ctx, view, active, lift, rx) {
  const body = []
  const unitWord = rx.repUnit === 'sec' ? 'seconds' : 'reps'
  // One weight for the whole exercise.
  if (rx.weight === null && active.weight === null) {
    body.push(el('p', { className: 'weight weight--bw', text: 'Bodyweight' }))
  } else {
    const step = rx.increment || 1
    body.push(el('div', { className: 'weight', children: [
      button('−', 'gym-weight', { className: 'btn btn--icon', data: { delta: -step }, attrs: { 'aria-label': `${step} ${active.unit} lighter` }, disabled: (active.weight ?? 0) <= 0 }),
      el('label', { className: 'weight__field', children: [
        el('input', { className: 'input weight__input', attrs: {
          type: 'number', inputmode: 'decimal', min: 0, step: 'any', value: active.weight ?? 0,
          'data-change': 'gym-weight-input', 'aria-label': `Weight in ${active.unit}`,
        } }),
        el('span', { className: 'weight__unit', text: `${active.unit}${lift.perHand ? ' each' : ''}` }),
      ] }),
      button('+', 'gym-weight', { className: 'btn btn--icon', data: { delta: step }, attrs: { 'aria-label': `${step} ${active.unit} heavier` } }),
    ] }))
  }

  const done = active.reps.length
  body.push(el('ol', { className: 'setlist', children: [
    ...active.reps.map((n, i) => el('li', { className: 'setlist__done', text: `Set ${i + 1}: ${n} ${unitWord}` })),
    ...Array.from({ length: Math.max(0, rx.sets - done) }, (_, k) =>
      el('li', { className: 'setlist__todo', text: `Set ${done + k + 1}: aim ${rx.aim[done + k] ?? rx.reps[0]}` })),
  ] }))

  const now = Date.now()
  const rest = restRemaining(active, now)
  if (rest > 0) {
    body.push(el('div', { className: 'rest', attrs: { role: 'timer' }, children: [
      el('p', { className: 'rest__label', text: 'Rest' }),
      el('p', { className: 'clock', text: formatDuration(rest), attrs: { 'data-rest-until': active.restStartedAt + active.restSec * 1000, 'aria-live': 'off' } }),
      button('Skip rest', 'gym-skip-rest', { className: 'btn btn--quiet' }),
    ] }))
  }

  if (done < rx.sets && !view.liftFinish) {
    const draft = view.repsDraft ?? rx.aim[done] ?? rx.reps[0]
    body.push(
      el('div', { className: 'repsel', children: [
        button('−', 'gym-reps', { className: 'btn btn--icon btn--big', data: { delta: -1, value: draft }, attrs: { 'aria-label': `One fewer ${unitWord.slice(0, -1)}` }, disabled: draft <= 0 }),
        el('div', { className: 'repsel__value', children: [
          el('strong', { text: String(draft) }),
          el('span', { text: unitWord + (rx.side === 'each' ? ' each side' : '') }),
        ] }),
        button('+', 'gym-reps', { className: 'btn btn--icon btn--big', data: { delta: 1, value: draft }, attrs: { 'aria-label': `One more ${unitWord.slice(0, -1)}` } }),
      ] }),
      button(`Log set ${done + 1} of ${rx.sets}`, 'gym-log-set', { className: 'btn btn--primary btn--huge', data: { reps: draft } }),
    )
    if (done) {
      body.push(el('div', { className: 'row', children: [
        button('Undo last set', 'gym-undo-set', { className: 'btn btn--quiet' }),
        button('Finish early', 'gym-finish-early', { className: 'btn btn--quiet' }),
      ] }))
    }
  } else {
    body.push(
      el('p', { className: 'result__q', text: 'How did it feel?' }),
      rateButtons(),
      el('div', { className: 'row', children: [button('Undo last set', 'gym-undo-set', { className: 'btn btn--quiet' })] }),
    )
  }
  return body
}

function cardioBody(ctx, view, active, rx) {
  const body = []
  if (!active.startedAt && !view.cardioManual) {
    body.push(
      el('p', { className: 'muted', text: 'Warm up for a couple of minutes first. The timer calls each hard and easy phase; the phone buzzes at each change while the screen is on.' }),
      button('Start intervals', 'gym-interval-start', { className: 'btn btn--primary btn--huge' }),
      button('Log without the timer', 'gym-cardio-manual', { className: 'btn btn--quiet btn--block' }),
    )
    return body
  }
  if (active.startedAt && !active.stoppedAt) {
    const phase = intervalPhase(rx, (Date.now() - active.startedAt) / 1000)
    body.push(
      el('div', { className: `interval interval--${phase.phase}`, attrs: {
        role: 'timer', 'data-interval-start': active.startedAt, 'data-rounds': rx.rounds, 'data-work': rx.workSec, 'data-rest': rx.restSec,
      }, children: [intervalText(phase)] }),
      button('Stop', 'gym-interval-stop', { className: 'btn btn--primary btn--huge' }),
    )
    return body
  }
  const result = view.result
  const toggle = (label, value) => button(label, 'result', {
    className: 'seg__btn' + (result.completed === value ? ' seg__btn--on' : ''),
    data: { key: 'completed', value: String(value) },
    attrs: { 'aria-pressed': String(result.completed === value) },
  })
  body.push(
    el('p', { className: 'result__q', text: `Did you finish all ${rx.rounds} rounds?` }),
    el('div', { className: 'seg', children: [toggle('Yes', true), toggle('No', false)] }),
    el('p', { className: 'result__q', text: 'How did it feel?' }),
    rateButtons(),
  )
  return body
}

/** The interval timer's text. Also used by the shell's once-a-second tick. */
export function intervalText(phase) {
  const node = el('div', { className: 'interval__inner', children: [
    el('p', { className: 'interval__phase', text: phase.phase === 'done' ? 'Done: cool down' : phase.phase === 'work' ? 'Hard' : 'Easy' }),
    el('p', { className: 'clock', text: phase.phase === 'done' ? '0:00' : formatDuration(phase.left) }),
    el('p', { className: 'muted', text: phase.phase === 'done' ? `All ${phase.rounds} rounds` : `Round ${phase.round} of ${phase.rounds}` }),
  ] })
  return node
}

function activePanel(ctx, view, active, res) {
  const lift = LIFT_BY_ID.get(active.exercise)
  if (!lift) {
    return el('section', { className: 'card card--active', children: [
      el('p', { text: 'This lift no longer exists.' }),
      button('Cancel', 'cancel-ex', { className: 'btn' }),
    ] })
  }
  const rx = rxFor(ctx, lift)
  const firstTime = (ctx.derived.gym.evals.get(lift.id)?.sessions ?? 0) === 0
  return el('section', { className: 'card card--active', children: [
    el('p', { className: 'eyebrow', text: res?.unlocked ? 'Now · newly unlocked' : 'Now' }),
    el('h2', { children: [liftLink(lift)] }),
    el('p', { className: 'ex__rx', text: formatLiftRx(rx) }),
    formatLiftNote(rx) ? el('p', { className: 'ex__target', text: formatLiftNote(rx) }) : null,
    formReminder(lift, firstTime),
    ...(active.mode === 'cardio' ? cardioBody(ctx, view, active, rx) : liftBody(ctx, view, active, lift, rx)),
    button('Cancel this exercise', 'cancel-ex', { className: 'btn btn--quiet' }),
  ] })
}

// ---------------------------------------------------------------------- view ----

/** The gym half of the Train tab: an array of cards. */
export function render(ctx, view) {
  if (!gymInfo(ctx).hasEquipment && !openSession(ctx.training.sessions, LOC, ctx.today)) return [setupCard()]
  const session = openSession(ctx.training.sessions, LOC, ctx.today)
  if (session) return sessionView(ctx, view, session)
  return [startCard(ctx, view), liftsCard(ctx)]
}

function entryFrom(ctx, active, view, rating) {
  const lift = LIFT_BY_ID.get(active.exercise)
  const rx = rxFor(ctx, lift)
  const base = { exercise: active.exercise, slot: active.slot, rating }
  if (active.mode === 'cardio') {
    const plan = { rounds: rx.rounds, workSec: rx.workSec, restSec: rx.restSec }
    return { ...base, mode: 'cardio', completed: view.result.completed, ...plan, rx: plan }
  }
  return {
    ...base,
    mode: 'lift',
    weight: active.weight,
    unit: active.unit,
    reps: active.reps,
    rx: { sets: rx.sets, reps: rx.reps, weight: rx.weight },
  }
}

const resetView = { repsDraft: null, liftFinish: false, cardioManual: false, result: { completed: true, pain: false } }

export const actions = {
  'gym-start'(target, { setView, today }) {
    startSession(LOC, target.dataset.day, today())
    setView({ pickGymDay: null })
  },
  'gym-begin'(target, { setView, ctx }) {
    const c = ctx()
    const lift = LIFT_BY_ID.get(target.dataset.lift)
    const session = openSession(c.training.sessions, LOC, c.today)
    if (!lift || !session) return
    const rx = rxFor(c, lift)
    setView(resetView)
    beginExercise({
      sessionId: session.id,
      slot: Number(target.dataset.slot),
      exercise: lift.id,
      mode: lift.kind === 'cardio' ? 'cardio' : 'lift',
      weight: rx.kind === 'lift' ? rx.weight : null,
      unit: gymInfo(c).unit,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  },
  'gym-weight'(target, { ctx }) {
    const active = ctx().training.activeTimer
    if (!active) return
    const next = Math.max(0, Math.round(((active.weight ?? 0) + Number(target.dataset.delta)) * 100) / 100)
    setActiveWeight(next)
  },
  'gym-reps'(target, { setView }) {
    setView({ repsDraft: Math.max(0, Number(target.dataset.value) + Number(target.dataset.delta)) })
  },
  'gym-log-set'(target, { ctx, setView }) {
    const c = ctx()
    const active = c.training.activeTimer
    const lift = active && LIFT_BY_ID.get(active.exercise)
    if (!lift) return
    const rx = rxFor(c, lift)
    const reps = Number(target.dataset.reps)
    const last = active.reps.length + 1 >= rx.sets
    logSet(reps, last ? 0 : rx.rest)
    setView({ repsDraft: null })
  },
  'gym-undo-set'(target, { setView }) {
    setView({ liftFinish: false, repsDraft: null })
    undoSet()
  },
  'gym-finish-early'(target, { setView }) { setView({ liftFinish: true }) },
  'gym-skip-rest'() { skipRest() },
  'gym-interval-start'() { startClock() },
  'gym-interval-stop'() { stopClock() },
  'gym-cardio-manual'(target, { setView }) { setView({ cardioManual: true }) },
  'gym-rate'(target, { ctx, view, setView, celebrate }) {
    const c = ctx()
    const active = c.training.activeTimer
    if (!active) return
    const entry = entryFrom(c, active, view(), target.dataset.rating)
    celebrate(() => addEntry(active.sessionId, entry))
    setView(resetView)
  },
  'gym-finish-session'(target, { toast }) {
    closeSession(target.dataset.session)
    toast('Gym session finished')
  },
  'swap-slot'(target) {
    toggleSlotSwap(LOC, target.dataset.day, Number(target.dataset.slot))
  },
  deload(target, { today, toast }) {
    decideDeload(target.dataset.decision, today())
    toast(target.dataset.decision === 'taken' ? 'Deload week on: lighter gym sessions this week' : 'Okay, it’ll ask again next week')
  },
  lift(target, { setView }) {
    setView({ sheet: { lift: target.dataset.lift } })
  },
}

export const changes = {
  'gym-pick-day'(target, { setView }) { setView({ pickGymDay: target.value }) },
  'gym-weight-input'(target) {
    const value = Number.parseFloat(target.value)
    if (Number.isFinite(value) && value >= 0) setActiveWeight(Math.round(value * 10) / 10)
  },
}

