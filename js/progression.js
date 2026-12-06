// Progression rules: what the log says about each skill. Pure functions —
// sessions in, evaluations out. Nothing here is stored; skill state, mastery,
// targets and prescriptions are recomputed from the log every time.
//
// Every evaluator walks one skill's entries in date order and produces an
// `outcome` per entry ({ completed, targetMet, rating }) for XP, plus the
// facts the planner needs (mastery, baseline/target, next hold time, …).

import { addDays, daysBetween, weekStartKey } from './dates.js'
import { STAGES } from './data/hangboard.js'
import { SKILLS } from './data/skills.js'
import { SKILL_BY_ID, prereqClosure } from './tree.js'
import { deriveGym } from './lifting.js'
import {
  CALIBRATION_ATTEMPTS, FINGER_MAX_PER_WEEK, FINGER_MIN_DAYS_ON_STAGE, FINGER_MIN_GAP_DAYS,
  FINGER_PAIN_PAUSE_DAYS, FINGER_SESSIONS_TO_ADVANCE, HOLD_STEP_SECONDS, MASTERY_STREAK,
  REP_STEP, TARGET_SHARE, WEEK_START,
} from './rules.js'

/** How a skill is logged and progressed: 'timed' | 'reps' | 'hold' | 'hang'. */
export function modeOf(skill) {
  if (skill.goal.type === 'hang') return 'hang'
  if (skill.goal.type === 'hold') return 'hold'
  return skill.untimed ? 'reps' : 'timed'
}

/** Entry modes each skill mode accepts (a skill's data may change mode later). */
const ACCEPTS = {
  timed: ['timed', 'reps'],
  reps: ['timed', 'reps'],
  hold: ['hold'],
  hang: ['hang'],
}

/**
 * Every entry, flattened and ordered by day (ties keep log order), carrying
 * its session's day, id, location and kind.
 */
export function timeline(sessions) {
  return sessions
    .map((session, order) => ({ session, order }))
    .sort((a, b) => (a.session.day < b.session.day ? -1 : a.session.day > b.session.day ? 1 : a.order - b.order))
    .flatMap(({ session }) => session.entries.map((entry) => ({
      ...entry,
      day: session.day,
      sessionId: session.id,
      loc: session.loc,
      kind: session.kind,
    })))
}

// ------------------------------------------------------------- evaluators ----

function blankEval(skill) {
  return {
    id: skill.id,
    mode: modeOf(skill),
    attempts: 0,
    completed: 0,
    failStreak: 0,
    trainedOn: null,   // day mastery was first reached through training
    mastered: false,   // mastered through training right now
    outcomes: [],
    last: null,
  }
}

/** Shared bookkeeping after each entry. */
function step(ev, entry, completed, targetMet, masteryHit, streak) {
  ev.attempts += 1
  if (completed) ev.completed += 1
  ev.failStreak = completed ? 0 : ev.failStreak + 1
  const nextStreak = masteryHit ? streak + 1 : 0
  if (!ev.trainedOn && nextStreak >= MASTERY_STREAK) {
    ev.trainedOn = entry.day
    ev.mastered = true
  }
  ev.outcomes.push({ id: entry.id, day: entry.day, completed, targetMet, rating: entry.rating ?? null })
  ev.last = entry
  return nextStreak
}

/** Rep work done in one attempt: sets × reps per set (per side for 'each'). */
function workUnits(sets, reps) {
  return Math.max(1, sets * reps)
}

/** Reps per set to prescribe before any history: the ramp start, else the goal. */
export function startReps(skill) {
  return skill.goal.startReps ?? skill.goal.reps
}

/**
 * Speed rule, measured as pace (seconds per rep, rest included) so it stays
 * fair while a rep ramp raises the count. For a fixed prescription, pace and
 * time are the same comparison.
 *
 * The first CALIBRATION_ATTEMPTS completed attempts set the baseline pace
 * (the fastest of them); target pace = baseline × TARGET_SHARE. An attempt
 * is fast when completed at or under the target pace set by earlier attempts.
 *
 * Rep ramp (goal.startReps): prescription starts at startReps per set and
 * gains REP_STEP after each fast-and-easy attempt, up to goal.reps.
 * Mastery: MASTERY_STREAK fast-and-easy attempts in a row at the goal reps.
 *
 * `baseline` and `target` are reported in seconds for the next prescription.
 */
export function evaluateTimed(skill, entries) {
  const { sets: goalSets, reps: goalReps } = skill.goal
  const ev = { ...blankEval(skill), baselinePace: null, targetPace: null, paces: [], nextReps: startReps(skill) }
  let streak = 0
  for (const entry of entries) {
    const duration = entry.mode === 'timed' ? entry.durationSec : null
    const completed = entry.completed === true
    const reps = Number.isInteger(entry.rx?.reps) ? entry.rx.reps : ev.nextReps
    const sets = Number.isInteger(entry.rx?.sets) ? entry.rx.sets : goalSets
    const timed = completed && typeof duration === 'number' && duration > 0
    const pace = timed ? duration / workUnits(sets, reps) : null
    const fast = timed && ev.targetPace !== null && pace <= ev.targetPace + 1e-9
    const fastEasy = fast && entry.rating === 'easy'
    streak = step(ev, entry, completed, fast, fastEasy && reps >= goalReps, streak)
    if (fastEasy && reps >= ev.nextReps && ev.nextReps < goalReps) {
      ev.nextReps = Math.min(goalReps, reps + REP_STEP)
    }
    if (timed) {
      ev.paces.push(pace)
      if (ev.paces.length === CALIBRATION_ATTEMPTS) {
        ev.baselinePace = Math.min(...ev.paces)
        ev.targetPace = ev.baselinePace * TARGET_SHARE
      }
    }
  }
  const units = workUnits(goalSets, ev.nextReps)
  ev.calibrating = ev.baselinePace === null
  ev.baseline = ev.calibrating ? null : Math.round(ev.baselinePace * units * 10) / 10
  ev.target = ev.calibrating ? null : Math.round(ev.targetPace * units * 10) / 10
  return ev
}

/**
 * Untimed rep work (eccentrics, rehab and mobility drills): the target is
 * simply finishing the prescription. Mastery: completed and easy, twice running.
 */
export function evaluateReps(skill, entries) {
  const ev = blankEval(skill)
  let streak = 0
  for (const entry of entries) {
    const completed = entry.completed === true
    streak = step(ev, entry, completed, completed, completed && entry.rating === 'easy', streak)
  }
  return ev
}

/**
 * Holds progress on duration. Prescribed seconds per set = min(goal, last
 * time's worst set + HOLD_STEP_SECONDS); before any attempt, the goal itself.
 * Target met = every set at or over the prescription. Mastery: every set at
 * the goal and rated easy, twice running.
 */
export function evaluateHold(skill, entries) {
  const { sets, seconds: goal } = skill.goal
  const ev = { ...blankEval(skill), prescribed: goal, firstAttempt: true }
  let streak = 0
  for (const entry of entries) {
    const holds = (entry.holds ?? []).slice(0, sets)
    const completed = holds.length >= sets
    const targetMet = completed && holds.every((s) => s >= ev.prescribed)
    const atGoal = completed && holds.every((s) => s >= goal)
    streak = step(ev, entry, completed, targetMet, atGoal && entry.rating === 'easy', streak)
    if (holds.length) ev.prescribed = Math.min(goal, Math.min(...holds) + HOLD_STEP_SECONDS)
    ev.firstAttempt = false
  }
  return ev
}

/**
 * Hangboard, evaluated across all stages together. Not the speed rule: a
 * stage advances after FINGER_SESSIONS_TO_ADVANCE qualifying sessions (done,
 * not hard, no pain) spanning at least FINGER_MIN_DAYS_ON_STAGE days. A hard
 * or unfinished session restarts the count. Pain drops a stage and pauses
 * finger work for FINGER_PAIN_PAUSE_DAYS.
 */
export function evaluateFingers(hangEntries) {
  const stageSkills = SKILLS.filter((s) => s.goal.type === 'hang')
  const maxStage = Math.max(...stageSkills.map((s) => s.goal.stage))
  const evals = new Map(stageSkills.map((s) => [s.id, blankEval(s)]))
  const firstMastered = {}
  let stage = 1
  let qualifying = []
  let pausedUntil = null
  const days = []

  for (const entry of hangEntries) {
    const skill = SKILL_BY_ID.get(entry.exercise)
    const ev = evals.get(entry.exercise)
    if (!skill || !ev) continue
    days.push(entry.day)
    const completed = entry.completed === true && !entry.pain
    step(ev, entry, completed, completed, false, 0)

    if (entry.pain) {
      stage = Math.max(1, stage - 1)
      qualifying = []
      pausedUntil = addDays(entry.day, FINGER_PAIN_PAUSE_DAYS)
      continue
    }
    if (skill.goal.stage !== stage) continue
    if (!completed || entry.rating === 'hard') {
      qualifying = []
      continue
    }
    qualifying.push(entry.day)
    if (qualifying.length >= FINGER_SESSIONS_TO_ADVANCE &&
        daysBetween(qualifying[0], entry.day) >= FINGER_MIN_DAYS_ON_STAGE) {
      firstMastered[stage] ??= entry.day
      stage = Math.min(stage + 1, maxStage + 1)
      qualifying = []
    }
  }

  for (const skill of stageSkills) {
    const ev = evals.get(skill.id)
    ev.trainedOn = firstMastered[skill.goal.stage] ?? null
    ev.mastered = skill.goal.stage < stage
  }
  return {
    evals,
    stage,           // the stage to train now; maxStage + 1 = protocol complete
    complete: stage > maxStage,
    qualifying: qualifying.length,
    stageStartedOn: qualifying[0] ?? null,
    pausedUntil,
    days,
  }
}

/**
 * Whether finger work is allowed today: respects the pain pause, the minimum
 * gap between sessions and the weekly cap.
 * @returns {{ ok: true } | { ok: false, reason: 'pain-pause' | 'rest' | 'weekly-cap', until: string }}
 */
export function fingerAvailability(fingers, today) {
  if (fingers.pausedUntil && today < fingers.pausedUntil) {
    return { ok: false, reason: 'pain-pause', until: fingers.pausedUntil }
  }
  const last = fingers.days[fingers.days.length - 1]
  if (last && daysBetween(last, today) < FINGER_MIN_GAP_DAYS) {
    return { ok: false, reason: 'rest', until: addDays(last, FINGER_MIN_GAP_DAYS) }
  }
  const weekStart = weekStartKey(today, WEEK_START)
  const thisWeek = new Set(fingers.days.filter((day) => day >= weekStart && day <= today)).size
  if (thisWeek >= FINGER_MAX_PER_WEEK) {
    return { ok: false, reason: 'weekly-cap', until: addDays(weekStart, 7) }
  }
  return { ok: true }
}

/**
 * What to do next time for a skill, from its evaluation: the numbers the
 * logger shows and stores as the entry's x.
 * @returns {{ mode, sets, reps?, seconds?, side?, stage?, target?, baseline?, calibrating?, calibrationLeft?, firstAttempt? }}
 */
export function prescription(skill, ev, fingers) {
  const goal = skill.goal
  const mode = modeOf(skill)
  if (mode === 'hang') {
    const stage = STAGES.find((s) => s.stage === goal.stage)
    return { mode, stage: goal.stage, protocol: stage, current: fingers?.stage === goal.stage }
  }
  if (mode === 'hold') {
    return { mode, sets: goal.sets, seconds: ev?.prescribed ?? goal.seconds, side: goal.side ?? null, firstAttempt: ev?.firstAttempt ?? true }
  }
  const side = goal.type === 'each' ? 'each' : null
  if (mode === 'reps') return { mode, sets: goal.sets, reps: goal.reps, side }
  return {
    mode,
    sets: goal.sets,
    reps: ev?.nextReps ?? startReps(skill),
    goalReps: goal.reps,
    side,
    target: ev?.target ?? null,
    baseline: ev?.baseline ?? null,
    calibrating: ev?.calibrating ?? true,
    calibrationLeft: Math.max(0, CALIBRATION_ATTEMPTS - (ev?.paces?.length ?? 0)),
  }
}

// ------------------------------------------------------------------ derive ----

/**
 * Everything the app knows about training, derived from the stored section.
 * @returns {{
 *   entries: object[],
 *   evals: Map<string, object>,
 *   fingers: object,
 *   tested: Map<string, string>,     skill id -> day it was cleared by a placement test
 *   mastered: Set<string>,
 *   masteredOn: Map<string, string>, skill id -> first day mastered (test or training)
 *   gym: { evals, unlocks },          gym lifts (lifting.deriveGym)
 * }}
 */
export function derive(section) {
  const entries = timeline(section?.sessions ?? [])

  // Placement tests: a pass clears the skill and every prerequisite behind it.
  // Hangboard stages can't be tested out of — finger loading must be earned.
  const tested = new Map()
  for (const entry of entries) {
    if (entry.mode !== 'test' || !entry.passed) continue
    const skill = SKILL_BY_ID.get(entry.exercise)
    if (!skill || modeOf(skill) === 'hang') continue
    for (const id of prereqClosure(skill.id)) if (!tested.has(id)) tested.set(id, entry.day)
  }

  const bySkill = new Map()
  for (const entry of entries) {
    if (entry.mode === 'test' || entry.mode === 'lift' || entry.mode === 'cardio') continue
    if (!bySkill.has(entry.exercise)) bySkill.set(entry.exercise, [])
    bySkill.get(entry.exercise).push(entry)
  }

  const evals = new Map()
  const hang = []
  for (const skill of SKILLS) {
    const mode = modeOf(skill)
    const own = (bySkill.get(skill.id) ?? []).filter((entry) => ACCEPTS[mode].includes(entry.mode))
    if (mode === 'hang') hang.push(...own)
    else if (mode === 'hold') evals.set(skill.id, evaluateHold(skill, own))
    else if (mode === 'reps') evals.set(skill.id, evaluateReps(skill, own))
    else evals.set(skill.id, evaluateTimed(skill, own))
  }
  hang.sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0))
  const fingers = evaluateFingers(hang)
  for (const [id, ev] of fingers.evals) evals.set(id, ev)

  const mastered = new Set(tested.keys())
  const masteredOn = new Map(tested)
  for (const [id, ev] of evals) {
    if (ev.mastered) mastered.add(id)
    if (ev.trainedOn && (!masteredOn.has(id) || ev.trainedOn < masteredOn.get(id))) {
      masteredOn.set(id, ev.trainedOn)
    }
  }

  return { entries, evals, fingers, tested, mastered, masteredOn, gym: deriveGym(section, entries) }
}
