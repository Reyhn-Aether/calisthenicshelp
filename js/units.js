// Weight units. Pure. Every logged weight carries its own unit; maths runs
// in that unit and converts only when a number is shown or prescribed in the
// other one, rounded to a step that exists on real plates and stacks.

import { LB_PER_KG } from './rules.js'

export const UNITS = ['lb', 'kg']

/** A valid unit, else lb. */
export function unitOr(value) {
  return UNITS.includes(value) ? value : 'lb'
}

/** Convert a weight between units (no rounding). Null stays null. */
export function convert(value, from, to) {
  if (value === null || value === undefined) return null
  if (from === to) return value
  return from === 'kg' ? value * LB_PER_KG : value / LB_PER_KG
}

/** Round to the nearest multiple of `step` (step ≤ 0 rounds to 0.1). */
export function roundTo(value, step) {
  const s = step > 0 ? step : 0.1
  return Math.round(Math.round(value / s) * s * 100) / 100
}

/** Round down to a multiple of `step`, never below 0. */
export function roundDownTo(value, step) {
  const s = step > 0 ? step : 0.1
  return Math.max(0, Math.round(Math.floor(value / s + 1e-9) * s * 100) / 100)
}

/** Round up to a multiple of `step`. */
export function roundUpTo(value, step) {
  const s = step > 0 ? step : 0.1
  return Math.round(Math.ceil(value / s - 1e-9) * s * 100) / 100
}

/** True when two weights (each with a unit) are the same to within a quarter step. */
export function sameWeight(a, aUnit, b, bUnit, tolerance = 0.5) {
  if (a === null || b === null) return a === b
  return Math.abs(convert(a, aUnit, bUnit) - b) <= tolerance
}

/** "45 lb", "20.5 kg"; null → "bodyweight". */
export function formatWeight(value, unit) {
  if (value === null || value === undefined) return 'bodyweight'
  const rounded = Math.round(value * 10) / 10
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)} ${unit}`
}
