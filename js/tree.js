// Tree shape and unlock rules. Pure functions over a set of mastered skill
// ids (derived from the log by progression.js) — nothing here is stored, so
// changing prerequisites in the data can never leave stale state.

import { CATEGORIES, SKILLS } from './data/skills.js'
import { hasEquipment } from './equipment.js'

export const SKILL_BY_ID = new Map(SKILLS.map((skill) => [skill.id, skill]))

/** A skill plus every prerequisite behind it, transitively. */
export function prereqClosure(id) {
  const out = new Set()
  const stack = [id]
  while (stack.length) {
    const next = stack.pop()
    if (out.has(next) || !SKILL_BY_ID.has(next)) continue
    out.add(next)
    stack.push(...SKILL_BY_ID.get(next).requires)
  }
  return out
}

/** Prerequisite skills not yet mastered. Empty means the skill is unlocked. */
export function missingPrereqs(skill, mastered) {
  return skill.requires
    .map((id) => SKILL_BY_ID.get(id))
    .filter((prereq) => prereq && !mastered.has(prereq.id))
}

export function isUnlocked(skill, mastered) {
  return missingPrereqs(skill, mastered).length === 0
}

/**
 * Display state of a skill.
 * @param derived  output of progression.derive()
 * @param owned    equipment owned ({ id: true })
 * @returns {'hidden' | 'locked' | 'available' | 'practicing' | 'mastered'}
 */
export function displayState(skill, derived, owned) {
  if (!hasEquipment(skill, owned)) return 'hidden'
  if (derived.mastered.has(skill.id)) return 'mastered'
  if ((derived.evals.get(skill.id)?.attempts ?? 0) > 0) return 'practicing'
  return isUnlocked(skill, derived.mastered) ? 'available' : 'locked'
}

/** Skills that list `id` as a prerequisite. */
export function unlockedBy(id) {
  return SKILLS.filter((skill) => skill.requires.includes(id))
}

/**
 * The tree grouped for rendering: categories in declared order, each with its
 * visible skills sorted by tier then name, plus mastery counts. Skills hidden
 * by equipment are left out and counted.
 */
export function buildTree(derived, owned) {
  return CATEGORIES.map((category) => {
    const all = SKILLS
      .filter((skill) => skill.category === category.id)
      .map((skill) => ({
        skill,
        state: displayState(skill, derived, owned),
        missing: missingPrereqs(skill, derived.mastered),
      }))
    const skills = all
      .filter((entry) => entry.state !== 'hidden')
      .sort((a, b) => a.skill.tier - b.skill.tier || a.skill.name.localeCompare(b.skill.name))
    return {
      category,
      skills,
      hidden: all.length - skills.length,
      mastered: skills.filter((entry) => entry.state === 'mastered').length,
      total: skills.length,
    }
  })
}

/** Counts across the whole tree, for the header summary. */
export function treeTotals(derived, owned) {
  const counts = { hidden: 0, locked: 0, available: 0, practicing: 0, mastered: 0 }
  for (const skill of SKILLS) counts[displayState(skill, derived, owned)] += 1
  return { ...counts, total: SKILLS.length }
}
