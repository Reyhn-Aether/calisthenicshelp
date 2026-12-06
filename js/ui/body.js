// The weekly body weight card: log once a week (a second entry the same week
// replaces the first), with a trend graph and the rate of change. The numbers
// come from body.js; this only presents them in the display unit.

import { weightTrend } from '../body.js'
import { logBodyWeight } from '../state.js'
import { lineChart } from './charts.js'
import { button, el, shortDay } from './dom.js'

const signed = (n, unit) => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${Math.abs(n)} ${unit}`

export function card(ctx) {
  const unit = ctx.state.settings.units
  const trend = weightTrend(ctx.state.body?.weights ?? [], unit, ctx.today)
  const latest = trend.latest
  const stats = []
  if (trend.change4w !== null) stats.push(`${signed(trend.change4w, unit)} over 4 weeks`)
  if (trend.perWeek !== null && latest) {
    const pct = Math.round((trend.perWeek / latest.value) * 1000) / 10
    stats.push(`${signed(trend.perWeek, unit)} a week (${pct > 0 ? '+' : ''}${pct}% of body weight)`)
  }
  return el('section', { className: 'card', attrs: { id: 'body' }, children: [
    el('h2', { text: 'Body weight' }),
    el('p', { className: 'muted', text: latest
      ? `Latest: ${latest.value} ${unit} on ${shortDay(latest.day)}.${trend.loggedThisWeek ? '' : ' Not logged this week yet.'}`
      : 'Weigh in once a week, same time of day (say, first thing on a Monday), to see the trend.' }),
    el('div', { className: 'logrow', children: [
      el('label', { className: 'weight__field', children: [
        el('input', { className: 'input', attrs: {
          type: 'number', inputmode: 'decimal', min: 0, step: 0.1, name: 'bodyweight',
          placeholder: latest ? String(latest.value) : unit === 'kg' ? 'e.g. 70' : 'e.g. 155',
          'aria-label': `Body weight in ${unit}`,
        } }),
        el('span', { className: 'weight__unit', text: unit }),
      ] }),
      button(trend.loggedThisWeek ? 'Update' : 'Log', 'body-log', { className: 'btn btn--primary' }),
    ] }),
    trend.points.length ? lineChart(trend.points, { unit, label: 'Body weight' }) : null,
    stats.length ? el('p', { className: 'muted', text: stats.join(' · ') }) : null,
  ] })
}

export const actions = {
  'body-log'(target, { ctx, toast, today }) {
    const input = target.closest('.card')?.querySelector('[name="bodyweight"]')
    const value = Number.parseFloat(input?.value)
    const unit = ctx().state.settings.units
    if (!Number.isFinite(value) || !logBodyWeight(Math.round(value * 10) / 10, unit, today())) {
      toast(`That doesn’t look like a body weight in ${unit}.`)
      return
    }
    toast('Body weight logged for this week')
  },
}
