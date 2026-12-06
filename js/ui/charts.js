// Tiny inline SVG charts: a line over time for body weight and lift history.
// No library. The SVG scales to its container through its viewBox, so it can
// never push the page wider than the screen.

import { daysBetween } from '../dates.js'
import { el, shortDay } from './dom.js'

const NS = 'http://www.w3.org/2000/svg'
const W = 320
const PAD = { top: 12, right: 10, bottom: 22, left: 40 }

function svgEl(tag, attrs = {}, text = null) {
  const node = document.createElementNS(NS, tag)
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value))
  if (text !== null) node.textContent = text
  return node
}

const fmt = (n) => (Math.round(n * 10) / 10).toString()

/**
 * A line chart of values over days.
 * @param points [{ day, value }] oldest first; values in one unit
 * @param opts   { height = 140, unit = '', label } label is the accessible name
 */
export function lineChart(points, { height = 140, unit = '', label = 'Trend' } = {}) {
  const usable = points.filter((p) => typeof p.value === 'number' && Number.isFinite(p.value))
  if (!usable.length) return el('p', { className: 'muted', text: 'Nothing logged yet.' })

  const first = usable[0].day
  const span = Math.max(1, daysBetween(first, usable[usable.length - 1].day))
  let lo = Math.min(...usable.map((p) => p.value))
  let hi = Math.max(...usable.map((p) => p.value))
  if (hi - lo < 1) { lo -= 1; hi += 1 }
  const pad = (hi - lo) * 0.1
  lo -= pad
  hi += pad

  const x = (day) => PAD.left + (daysBetween(first, day) / span) * (W - PAD.left - PAD.right)
  const y = (value) => PAD.top + (1 - (value - lo) / (hi - lo)) * (height - PAD.top - PAD.bottom)

  const svg = svgEl('svg', {
    viewBox: `0 0 ${W} ${height}`,
    class: 'chart',
    role: 'img',
    'aria-label': `${label}: ${usable.length} points, from ${fmt(usable[0].value)} to ${fmt(usable[usable.length - 1].value)} ${unit}`.trim(),
    preserveAspectRatio: 'xMidYMid meet',
  })
  for (const value of [hi - pad, lo + pad]) {
    svg.append(
      svgEl('line', { x1: PAD.left, x2: W - PAD.right, y1: y(value), y2: y(value), class: 'chart__grid' }),
      svgEl('text', { x: PAD.left - 6, y: y(value) + 4, 'text-anchor': 'end', class: 'chart__label' }, fmt(value)),
    )
  }
  if (usable.length > 1) {
    svg.append(svgEl('polyline', { points: usable.map((p) => `${x(p.day)},${y(p.value)}`).join(' '), class: 'chart__line' }))
  }
  for (const p of usable) svg.append(svgEl('circle', { cx: x(p.day), cy: y(p.value), r: 3, class: 'chart__dot' }))
  svg.append(svgEl('text', { x: PAD.left, y: height - 6, 'text-anchor': 'start', class: 'chart__label' }, shortDay(first)))
  if (usable.length > 1) {
    svg.append(svgEl('text', { x: W - PAD.right, y: height - 6, 'text-anchor': 'end', class: 'chart__label' }, shortDay(usable[usable.length - 1].day)))
  }
  return svg
}

/** A small sparkline for list rows (no labels). */
export function sparkline(values, { width = 72, height = 24 } = {}) {
  const usable = values.filter((v) => typeof v === 'number' && Number.isFinite(v))
  if (usable.length < 2) return null
  const lo = Math.min(...usable)
  const hi = Math.max(...usable)
  const range = hi - lo || 1
  const step = width / (usable.length - 1)
  const pts = usable.map((v, i) => `${(i * step).toFixed(1)},${(height - 2 - ((v - lo) / range) * (height - 4)).toFixed(1)}`)
  const svg = svgEl('svg', { viewBox: `0 0 ${width} ${height}`, class: 'spark', 'aria-hidden': 'true' })
  svg.append(svgEl('polyline', { points: pts.join(' '), class: 'chart__line' }))
  return svg
}
