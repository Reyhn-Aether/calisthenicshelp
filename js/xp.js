// XP and levels. Pure functions over derived progression — nothing here reads
// storage or the DOM, and no XP total is ever stored: it is replayed from the
// log, so retuning a constant re-scores all history consistently.
//
// Two sources:
//   per entry   tierXp × ENTRY_XP_SHARE × multiplier (how fast and how it felt)
//   per skill   a one-time bonus of its tier XP when mastered through
//               training (not when cleared by a placement test)

import { SKILLS, XP_BY_TIER } from './data/skills.js'
import { SKILL_BY_ID } from './tree.js'
import { ENTRY_XP_SHARE, LEVEL_BASE, LEVEL_STEP, XP_MULTIPLIER } from './rules.js'

/** Full XP a skill is worth at mastery: its override, else its tier value. */
export function skillXp(skill) {
  return skill.xp ?? XP_BY_TIER[skill.tier] ?? 0
}

/** Which multiplier an entry outcome earns. */
export function outcomeKey({ completed, targetMet, rating }) {
  if (!completed) return 'incomplete'
  if (rating === 'hard') return 'hard'
  if (!targetMet) return 'slow'
  return rating === 'easy' ? 'fastEasy' : 'fastRight'
}

/** XP for one entry outcome of a skill. */
export function entryXp(skill, outcome) {
  return skillXp(skill) * ENTRY_XP_SHARE * XP_MULTIPLIER[outcomeKey(outcome)]
}

/** True when a skill's training mastery earns its bonus: not already cleared by a test. */
export function earnsBonus(ev, testedOn) {
  return Boolean(ev?.trainedOn) && (!testedOn || ev.trainedOn < testedOn)
}

/**
 * Every XP award in the log, and the total.
 * @param derived output of progression.derive()
 */
export function xpLedger(derived) {
  const entries = []
  const bonuses = []
  for (const [id, ev] of derived.evals) {
    const skill = SKILL_BY_ID.get(id)
    if (!skill) continue
    for (const outcome of ev.outcomes) {
      entries.push({ id: outcome.id, skill: id, day: outcome.day, key: outcomeKey(outcome), xp: entryXp(skill, outcome) })
    }
    if (earnsBonus(ev, derived.tested.get(id))) {
      bonuses.push({ skill: id, day: ev.trainedOn, xp: skillXp(skill) })
    }
  }
  const raw = entries.reduce((sum, e) => sum + e.xp, 0) + bonuses.reduce((sum, b) => sum + b.xp, 0)
  return { entries, bonuses, total: Math.round(raw) }
}

/** Total XP, derived from the log. */
export function totalXp(derived) {
  return xpLedger(derived).total
}

/** Sum of every skill's mastery value — the tree's size in XP. */
export function treeXp(skills = SKILLS) {
  return skills.reduce((sum, skill) => sum + skillXp(skill), 0)
}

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
