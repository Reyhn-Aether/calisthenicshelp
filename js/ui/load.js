// Weekly load across home and gym, in words: the session cap and rest days
// (rules from js/schedule.js). Warns only; nothing here blocks a session.

import { planLoad, startWarnings, weekLoad } from '../schedule.js'
import { button, el } from './dom.js'

const s = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

/** Words for one warning code from schedule.js. */
export function warningText(w, load = {}) {
  switch (w.code) {
    case 'over-cap':
      if ('total' in w) return `Your plan has ${s(w.total, 'session')} a week (home ${load.home}, gym ${load.gym}); the cap is ${w.cap}. Lower sessions per week in More.`
      if ('after' in w) return `Another session today makes ${w.after} this week, over the cap of ${w.cap}. A rest day may serve you better.`
      return `${s(w.done, 'session')} this week, over the cap of ${w.cap}. Rest if you can.`
    case 'too-many-days':
      return `${s(w.needed, 'session')} at one place can’t fit around the rest days (only ${w.available} training days a week).`
    case 'plan-over-cap':
      return `Finishing this week’s plan would make ${w.planned} sessions, over the cap of ${w.cap}. Skip one rather than squeeze it in.`
    case 'rest-squeeze':
      return `Finishing the plan now leaves at most ${s(w.maxRestLeft, 'rest day')} this week (aim for ${w.minRestDays}). Pair a home session with a gym day.`
    case 'rest-days':
      return `Training today leaves ${s(w.restLeft, 'rest day')} this week (aim for ${w.minRestDays}).`
    default:
      return w.code
  }
}

/** The plan's and this week's warnings, as sentences. */
export function loadWarnings(ctx) {
  const plan = planLoad(ctx.training.plans)
  const week = weekLoad({ sessions: ctx.training.sessions, plans: ctx.training.plans, today: ctx.today })
  return [
    ...plan.warnings.map((w) => warningText(w, plan)),
    ...week.warnings.map((w) => warningText(w, plan)),
  ]
}

/** Warnings for starting a session today, as sentences. */
export function startWarningTexts(ctx) {
  return startWarnings({ sessions: ctx.training.sessions, today: ctx.today }).map((w) => warningText(w))
}

/** A warning box, or null when there is nothing to say. */
export function warningBox(texts) {
  if (!texts.length) return null
  return el('div', { className: 'notice notice--warn', attrs: { role: 'status' }, children: texts.map((t) => el('p', { text: t })) })
}

/** The weekly load summary for More: numbers, sharing advice and warnings. */
export function loadCard(ctx) {
  const plan = planLoad(ctx.training.plans)
  const week = weekLoad({ sessions: ctx.training.sessions, plans: ctx.training.plans, today: ctx.today })
  return el('section', { className: 'card', attrs: { id: 'load' }, children: [
    el('h2', { text: 'Weekly load' }),
    el('p', { text: `Plan: ${plan.home} home + ${plan.gym} gym = ${s(plan.total, 'session')} a week. Cap: ${plan.cap}, with at least ${s(plan.minRestDays, 'rest day')}.` }),
    el('p', { className: 'muted', text: `This week so far: ${s(week.done, 'session')} on ${s(week.trainingDays.length, 'day')}.` }),
    plan.sharedDays ? el('p', { className: 'muted', text: `To keep the rest days, ${s(plan.sharedDays, 'home session')} will need to share a day with the gym.` }) : null,
    el('p', { className: 'muted', text: 'A home and a gym session on one day count as 2 sessions but 1 training day. These are warnings only.' }),
    warningBox(loadWarnings(ctx)),
    button('Edit sessions per week', 'more-loc', { className: 'btn btn--quiet btn--block', data: { loc: 'home', anchor: 'rotation' } }),
  ] })
}
