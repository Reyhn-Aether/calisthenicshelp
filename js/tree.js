// Unlock rules and tree shape. Pure functions over saved progress — the only
// stored thing is a skill's status; locked/available is always derived, so
// changing prerequisites in the data can never leave stale state.

import { CATEGORIES, SKILLS } from './data/skills.js'

export const SKILL_BY_ID = new Map(SKILLS.map((skill) => [skill.id, skill]))

/** Saved status of a skill: 'untouched' | 'practicing' | 'mastered'. */
export function statusOf(progress, id) {
  const status = progress?.[id]?.status
  return status === 'practicing' || status === 'mastered' ? status : 'untouched'
}

export function isMastered(progress, id) {
  return statusOf(progress, id) === 'mastered'
}

/** Prerequisite skills not yet mastered. Empty means the skill is unlocked. */
export function missingPrereqs(skill, progress) {
  return skill.requires
    .map((id) => SKILL_BY_ID.get(id))
    .filter((prereq) => prereq && !isMastered(progress, prereq.id))
}

export function isUnlocked(skill, progress) {
  return missingPrereqs(skill, progress).length === 0
}

/**
 * Display state of a skill, combining saved status with unlock rules.
 * @returns {'locked' | 'available' | 'practicing' | 'mastered'}
 */
export function displayState(skill, progress) {
  const status = statusOf(progress, skill.id)
  if (status !== 'untouched') return status
  return isUnlocked(skill, progress) ? 'available' : 'locked'
}

/** Skills that list `id` as a prerequisite. */
export function unlockedBy(id) {
  return SKILLS.filter((skill) => skill.requires.includes(id))
}

/**
 * The tree grouped for rendering: categories in declared order, each with its
 * skills sorted by tier then name, plus mastery counts.
 */
export function buildTree(progress) {
  return CATEGORIES.map((category) => {
    const skills = SKILLS
      .filter((skill) => skill.category === category.id)
      .sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name))
      .map((skill) => ({
        skill,
        state: displayState(skill, progress),
        missing: missingPrereqs(skill, progress),
      }))
    return {
      category,
      skills,
      mastered: skills.filter((entry) => entry.state === 'mastered').length,
      total: skills.length,
    }
  })
}

/** Counts across the whole tree, for the header summary. */
export function treeTotals(progress) {
  const counts = { locked: 0, available: 0, practicing: 0, mastered: 0 }
  for (const skill of SKILLS) counts[displayState(skill, progress)] += 1
  return { ...counts, total: SKILLS.length }
}
