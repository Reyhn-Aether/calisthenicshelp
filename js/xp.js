// XP and levels. Pure functions over (skill, status) — nothing here reads
// storage or the DOM, and no XP total is ever stored: it is always recomputed
// from skill statuses, so editing skill data or XP values can't leave a stale
// total behind.

import { SKILLS, XP_BY_TIER } from './data/skills.js'

/** Share of a skill's XP granted while practicing, before mastery. */
export const PRACTICING_SHARE = 0.3

/** Full XP a skill is worth at mastery: its override, else its tier value. */
export function skillXp(skill) {
  return skill.xp ?? XP_BY_TIER[skill.tier] ?? 0
}

/** XP currently earned from one skill, given its status. */
export function xpForStatus(skill, status) {
  if (status === 'mastered') return skillXp(skill)
  if (status === 'practicing') return Math.round(skillXp(skill) * PRACTICING_SHARE)
  return 0
}

/** Total XP earned across every skill, derived from saved statuses. */
export function totalXp(progress, skills = SKILLS) {
  return skills.reduce(
    (sum, skill) => sum + xpForStatus(skill, progress[skill.id]?.status),
    0,
  )
}

/** Total XP in the tree if everything were mastered. */
export function maxXp(skills = SKILLS) {
  return skills.reduce((sum, skill) => sum + skillXp(skill), 0)
}

// Level curve: level L costs 200 + 50*(L-1) XP, so levels start quick and
// stretch out. Mastering the whole tree lands somewhere around level 17.
const LEVEL_BASE = 200
const LEVEL_STEP = 50

/** XP needed to go from `level` to `level + 1`. */
export function xpToAdvance(level) {
  return LEVEL_BASE + LEVEL_STEP * (level - 1)
}

/**
 * Level and progress within it for an XP total.
 * @returns {{level: number, xp: number, into: number, span: number, remaining: number, fraction: number}}
 */
export function levelFromXp(xp) {
  let level = 1
  let into = Math.max(0, Math.round(xp))
  let span = xpToAdvance(level)
  while (into >= span) {
    into -= span
    level += 1
    span = xpToAdvance(level)
  }
  return {
    level,
    xp: Math.max(0, Math.round(xp)),
    into,
    span,
    remaining: span - into,
    fraction: span === 0 ? 0 : into / span,
  }
}
