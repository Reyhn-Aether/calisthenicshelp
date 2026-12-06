// Train: start a rotation day, then work through its slots. One exercise is
// active at a time (stored in state, so a reload keeps the clock). Timed work
// runs one stopwatch over all sets; holds time each set; untimed reps and
// hangboard sessions just record the result. Every exercise ends with
// "finished?" and an easy/right/hard rating.

import { STAGES, FINGER_SAFETY } from '../data/hangboard.js'
import { nextPlanDay, openSession, resolveDay } from '../plan.js'
import { modeOf, prescription } from '../progression.js'
import { SKILL_BY_ID } from '../tree.js'
import {
  addEntry, beginExercise, cancelExercise, closeSession, secondsBetween, startClock, startSession, stopClock,
  undoHoldSet,
} from '../state.js'
import { button, el, formatDuration, formatEntry, formatRx, formatTarget, shortDay } from './dom.js'
import * as gym from './gym.js'
import { startWarningTexts, warningBox } from './load.js'

const LOC = 'home'

function resolveCtx(ctx) {
  return { derived: ctx.derived, owned: ctx.training.equipment[LOC] ?? {}, today: ctx.today }
}

function rxFor(ctx, skill) {
  return prescription(skill, ctx.derived.evals.get(skill.id), ctx.derived.fingers)
}

const STATUS_TEXT = {
  empty: 'Needs equipment you haven’t marked as owned.',
  unknown: 'This slot’s progression line no longer exists. Edit it in More.',
  maintenance: null,
}

function slotNote(res, day) {
  if (res.status === 'duplicate') return `Same exercise as slot ${res.duplicateOf + 1}, so it’s skipped today.`
  if (res.status === 'resting') {
    const why = { 'pain-pause': 'paused after finger pain', rest: 'resting (48h between sessions)', 'weekly-cap': 'done twice this week' }
    return `Fingers ${why[res.reason] ?? 'resting'} — next allowed ${shortDay(res.until)}.`
  }
  if (res.status === 'blocked') return `Blocked: needs ${res.needs.map((s) => s.name).join(', ')}, which needs equipment you don’t have.`
  return STATUS_TEXT[res.status] ?? null
}

// ---------------------------------------------------------------- pre-session ----

function startCard(ctx, view) {
  const plan = ctx.training.plans[LOC]
  if (!plan.days.length) {
    return el('section', { className: 'card', children: [
      el('h2', { text: 'No rotation yet' }),
      el('p', { className: 'muted', text: 'Add training days to your rotation in More.' }),
      button('Open More', 'tab', { className: 'btn btn--primary btn--block', data: { tab: 'more' } }),
    ] })
  }
  const next = nextPlanDay(plan, ctx.training.sessions, LOC, ctx.today)
  const day = plan.days.find((d) => d.id === view.pickDay) ?? next
  const resolved = resolveDay(day, resolveCtx(ctx))
  return el('section', { className: 'card', children: [
    el('p', { className: 'eyebrow', text: day === next ? 'Next in your rotation' : 'Chosen day' }),
    el('h2', { text: day.name }),
    el('ol', { className: 'plan', children: resolved.map((res, i) => el('li', {
      className: 'plan__item' + (res.primary ? '' : ' plan__item--off'),
      children: res.primary
        ? [skillLink(res.primary), el('span', { className: 'plan__rx', text: formatRx(rxFor(ctx, res.primary)) + (res.backoff ? ` · then ${res.backoff.name}` : '') })]
        : [el('span', { text: `Slot ${i + 1}` }), el('span', { className: 'plan__rx', text: slotNote(res, day) ?? '' })],
    })) }),
    warningBox(startWarningTexts(ctx)),
    button(`Start ${day.name}`, 'start-session', { className: 'btn btn--primary btn--block', data: { day: day.id } }),
    el('label', { className: 'field', children: [
      el('span', { className: 'field__label', text: 'Or pick another day' }),
      el('select', {
        className: 'select',
        attrs: { 'data-change': 'pick-day' },
        children: plan.days.map((d) => el('option', { text: d.name, attrs: { value: d.id, selected: d.id === day.id } })),
      }),
    ] }),
  ] })
}

function skillLink(skill, label = skill.name) {
  return el('button', { className: 'link', text: label, attrs: { type: 'button', 'data-action': 'skill', 'data-skill': skill.id } })
}

// ------------------------------------------------------------------ session ----

function sessionView(ctx, view, session) {
  const plan = ctx.training.plans[LOC]
  const day = plan.days.find((d) => d.id === session.planDay)
  const active = ctx.training.activeTimer?.sessionId === session.id ? ctx.training.activeTimer : null
  const resolved = day ? resolveDay(day, resolveCtx(ctx)) : []

  const slots = (day?.slots ?? []).map((slot, i) => {
    const logged = session.entries.filter((e) => e.slot === i)
    const res = resolved[i]
    const todo = [res.primary, res.backoff].filter(Boolean).filter((s) => !logged.some((e) => e.exercise === s.id))
    const children = [
      el('p', { className: 'slot__line', text: `${i + 1}. ${res.line?.name ?? (slot.pin ? 'Pinned' : 'Slot')}${res.status === 'maintenance' ? ' · maintenance' : ''}` }),
      ...logged.map((entry) => el('p', { className: 'slot__done', children: [
        el('span', { className: 'tick', text: '✓', attrs: { 'aria-hidden': 'true' } }),
        el('span', { text: `${SKILL_BY_ID.get(entry.exercise)?.name ?? entry.exercise} — ${formatEntry(entry)}` }),
      ] })),
    ]
    if (!logged.length && !res.primary) {
      children.push(el('p', { className: 'muted', text: slotNote(res, day) ?? 'Nothing to train here today.' }))
    }
    todo.forEach((skill) => {
      const rx = rxFor(ctx, skill)
      const isBackoff = skill === res.backoff
      children.push(el('div', { className: 'ex', children: [
        el('div', { className: 'ex__head', children: [
          skillLink(skill, isBackoff ? `Finisher: ${skill.name}` : skill.name),
          el('span', { className: 'ex__rx', text: formatRx(rx) }),
        ] }),
        rx.mode === 'timed' ? el('p', { className: 'ex__target', text: formatTarget(rx) }) : null,
        rx.mode === 'hold' && rx.firstAttempt ? el('p', { className: 'ex__target', text: 'First time: hold as long as form stays clean, up to the goal.' }) : null,
        ctx.training.activeTimer ? null : button(rx.mode === 'timed' ? 'Start timer' : 'Start', 'begin', {
          className: 'btn btn--primary',
          data: { skill: skill.id, slot: i },
        }),
      ] }))
    })
    return el('li', { className: 'slot' + (todo.length ? '' : ' slot--done'), children })
  })

  const started = session.day === ctx.today ? 'today' : shortDay(session.day)
  return el('div', { className: 'view', children: [
    active ? activePanel(ctx, view, active) : null,
    el('section', { className: 'card', children: [
      el('p', { className: 'eyebrow', text: `In progress · started ${started}` }),
      el('h2', { text: day?.name ?? 'Session' }),
      day ? el('ol', { className: 'slots', children: slots }) : el('p', { className: 'muted', text: 'This rotation day was deleted. Finish the session to move on.' }),
      button('Finish session', 'finish-session', { className: 'btn btn--block', data: { session: session.id }, disabled: Boolean(active) }),
    ] }),
  ] })
}

// ------------------------------------------------------------- active panel ----

function activePanel(ctx, view, active) {
  const skill = SKILL_BY_ID.get(active.exercise)
  if (!skill) {
    return el('section', { className: 'card card--active', children: [
      el('p', { text: 'This exercise no longer exists.' }),
      button('Cancel', 'cancel-ex', { className: 'btn' }),
    ] })
  }
  const rx = rxFor(ctx, skill)
  const head = [
    el('p', { className: 'eyebrow', text: 'Now' }),
    el('h2', { children: [skillLink(skill)] }),
    el('p', { className: 'ex__rx', text: formatRx(rx) }),
  ]
  const body = []
  let readyForResult = false

  if (active.mode === 'timed') {
    if (!active.stoppedAt) {
      body.push(
        el('p', { className: 'clock', text: formatDuration(secondsBetween(active.startedAt, Date.now())), attrs: { 'data-clock': active.startedAt, 'aria-live': 'off' } }),
        el('p', { className: 'muted', text: 'Do all the prescribed sets, resting as you need. Stop when the last rep is done.' }),
        button('Stop', 'stop-clock', { className: 'btn btn--primary btn--huge' }),
      )
    } else {
      body.push(el('p', { className: 'clock clock--stopped', text: formatDuration(secondsBetween(active.startedAt, active.stoppedAt)) }))
      readyForResult = true
    }
  } else if (active.mode === 'hold') {
    const n = active.holds.length
    body.push(el('ol', { className: 'sets', children: active.holds.map((s, i) => el('li', { text: `Set ${i + 1}: ${s}s` })) }))
    if (rx.side === 'each') body.push(el('p', { className: 'muted', text: 'Each side: time both, log the weaker one.' }))
    if (active.startedAt) {
      body.push(
        el('p', { className: 'clock', text: formatDuration(secondsBetween(active.startedAt, Date.now())), attrs: { 'data-clock': active.startedAt } }),
        button(`Stop set ${n + 1}`, 'stop-clock', { className: 'btn btn--primary btn--huge' }),
      )
    } else if (n < rx.sets) {
      body.push(el('div', { className: 'row', children: [
        button(`Start set ${n + 1} of ${rx.sets} (aim ${rx.seconds}s)`, 'start-clock', { className: 'btn btn--primary btn--huge' }),
      ] }))
      if (n) body.push(el('div', { className: 'row', children: [button('Undo last set', 'undo-set', { className: 'btn btn--quiet' }), button('Finish early', 'hold-finish', { className: 'btn btn--quiet' })] }))
    } else {
      readyForResult = true
      body.push(button('Undo last set', 'undo-set', { className: 'btn btn--quiet' }))
    }
    if (view.holdFinish) readyForResult = true
  } else {
    readyForResult = true
    if (active.mode === 'hang') {
      const stage = STAGES.find((s) => s.stage === skill.goal.stage)
      body.push(
        el('p', { text: `${stage.edge}, ${stage.grip.toLowerCase()}. ${stage.load}` }),
        el('p', { text: '7 s hang, 3 s rest, 6 times = 1 set. 3 sets, 3 minutes between sets.' }),
        safetyNote(),
      )
    }
  }

  if (readyForResult) body.push(resultForm(active, view, rx))
  body.push(button('Cancel this exercise', 'cancel-ex', { className: 'btn btn--quiet' }))
  return el('section', { className: 'card card--active', children: [...head, ...body] })
}

export function safetyNote() {
  return el('details', { className: 'safety', attrs: { open: true }, children: [
    el('summary', { text: 'Finger safety' }),
    el('ul', { children: FINGER_SAFETY.map((t) => el('li', { text: t })) }),
  ] })
}

function resultForm(active, view, rx) {
  const result = view.result
  const askFinished = active.mode !== 'hold'
  const toggle = (label, key, value) => button(label, 'result', {
    className: 'seg__btn' + (result[key] === value ? ' seg__btn--on' : ''),
    data: { key, value: String(value) },
    attrs: { 'aria-pressed': String(result[key] === value) },
  })
  return el('div', { className: 'result', children: [
    askFinished ? el('p', { className: 'result__q', text: active.mode === 'hang' ? 'Did you finish the protocol?' : `Did you finish all ${rx.sets} sets?` }) : null,
    askFinished ? el('div', { className: 'seg', children: [toggle('Yes', 'completed', true), toggle('No', 'completed', false)] }) : null,
    active.mode === 'hang' ? el('p', { className: 'result__q', text: 'Any finger pain?' }) : null,
    active.mode === 'hang' ? el('div', { className: 'seg', children: [toggle('No', 'pain', false), toggle('Yes', 'pain', true)] }) : null,
    el('p', { className: 'result__q', text: 'How did it feel?' }),
    el('div', { className: 'rate', children: [
      button('Easy', 'rate', { className: 'btn btn--rate btn--easy', data: { rating: 'easy' } }),
      button('Right', 'rate', { className: 'btn btn--rate btn--right', data: { rating: 'right' } }),
      button('Hard', 'rate', { className: 'btn btn--rate btn--hard', data: { rating: 'hard' } }),
    ] }),
  ] })
}

// ---------------------------------------------------------------------- view ----

/**
 * Which half of Train to show: the one the user picked, else the location of
 * the exercise in progress, else an open gym session (with no open home one),
 * else home.
 */
export function trainLoc(ctx, view) {
  if (view.trainLoc) return view.trainLoc
  const active = ctx.training.activeTimer
  if (active) {
    const session = ctx.training.sessions.find((s) => s.id === active.sessionId)
    if (session) return session.loc
  }
  if (openSession(ctx.training.sessions, 'gym', ctx.today) && !openSession(ctx.training.sessions, LOC, ctx.today)) return 'gym'
  return LOC
}

function locSwitch(loc) {
  return el('div', { className: 'seg', attrs: { role: 'tablist', 'aria-label': 'Train at' }, children:
    [['home', 'Home'], ['gym', 'Gym']].map(([id, name]) => button(name, 'train-loc', {
      className: 'seg__btn' + (id === loc ? ' seg__btn--on' : ''),
      data: { loc: id },
      attrs: { role: 'tab', 'aria-selected': String(id === loc) },
    })),
  })
}

export function render(ctx, view) {
  const loc = trainLoc(ctx, view)
  if (loc === 'gym') return el('div', { className: 'view', children: [locSwitch(loc), ...gym.render(ctx, view)] })
  const session = openSession(ctx.training.sessions, LOC, ctx.today)
  const content = session ? sessionView(ctx, view, session) : el('div', { className: 'view', children: [startCard(ctx, view)] })
  content.prepend(locSwitch(loc))
  return content
}

/** Build the entry for the active exercise from the result form. */
function entryFrom(ctx, active, view, rating) {
  const skill = SKILL_BY_ID.get(active.exercise)
  const rx = rxFor(ctx, skill)
  const base = { exercise: active.exercise, slot: active.slot, rating }
  if (active.mode === 'timed') {
    return { ...base, mode: 'timed', completed: view.result.completed, durationSec: secondsBetween(active.startedAt, active.stoppedAt), rx: { sets: rx.sets, reps: rx.reps } }
  }
  if (active.mode === 'hold') return { ...base, mode: 'hold', holds: active.holds, rx: { sets: rx.sets, seconds: rx.seconds } }
  if (active.mode === 'hang') return { ...base, mode: 'hang', completed: view.result.completed && !view.result.pain, pain: view.result.pain }
  return { ...base, mode: 'reps', completed: view.result.completed, rx: { sets: rx.sets, reps: rx.reps } }
}

export const actions = {
  'start-session'(target, { setView, today }) {
    startSession(LOC, target.dataset.day, today())
    setView({ pickDay: null })
  },
  begin(target, { setView, ctx }) {
    const skill = SKILL_BY_ID.get(target.dataset.skill)
    const session = openSession(ctx().training.sessions, LOC, ctx().today)
    if (!skill || !session) return
    setView({ result: { completed: true, pain: false }, holdFinish: false })
    beginExercise({ sessionId: session.id, slot: Number(target.dataset.slot), exercise: skill.id, mode: modeOf(skill) })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  },
  'start-clock'() { startClock() },
  'stop-clock'() { stopClock() },
  'undo-set'(target, { setView }) { setView({ holdFinish: false }); undoHoldSet() },
  'hold-finish'(target, { setView }) { setView({ holdFinish: true }) },
  'cancel-ex'(target, { setView }) {
    if (!window.confirm('Cancel this exercise? Nothing will be logged.')) return
    // Shared by home and gym: clear both screens' per-exercise view state.
    setView({ holdFinish: false, repsDraft: null, liftFinish: false, cardioManual: false })
    cancelExercise()
  },
  result(target, { view, setView }) {
    setView({ result: { ...view().result, [target.dataset.key]: target.dataset.value === 'true' } })
  },
  rate(target, { ctx, view, setView, celebrate }) {
    const c = ctx()
    const active = c.training.activeTimer
    if (!active) return
    const entry = entryFrom(c, active, view(), target.dataset.rating)
    celebrate(() => addEntry(active.sessionId, entry))
    setView({ holdFinish: false, result: { completed: true, pain: false } })
  },
  'finish-session'(target, { toast }) {
    closeSession(target.dataset.session)
    toast('Session finished')
  },
}

export const changes = {
  'pick-day'(target, { setView }) { setView({ pickDay: target.value }) },
}
