// Every tunable number in the training rules, in one place. Logic modules
// import these; nothing else hard-codes a threshold. Changing a value here
// re-derives everything (states, XP, plan) from the saved log on next load.

// ---- speed rule (timed rep work) -------------------------------------------

/** Completed attempts used to calibrate before any attempt can count as fast. */
export const CALIBRATION_ATTEMPTS = 3

/** Target time as a share of the baseline (fastest calibration attempt). */
export const TARGET_SHARE = 0.85

/** Consecutive fast-and-easy attempts (or goal-and-easy holds) to master. */
export const MASTERY_STREAK = 2

/** Reps per set added by a rep ramp (goal.startReps) after each fast-and-easy attempt. */
export const REP_STEP = 1

// ---- mixing in the next variation ------------------------------------------

/** The old variation stays as a back-off until the new one has this many completed attempts. */
export const MIX_IN_ATTEMPTS = 3

/** Failed attempts in a row that bring the previous variation back as a back-off. */
export const STRUGGLE_FAILS = 2

// ---- holds -----------------------------------------------------------------

/** Seconds added to last time's worst set when prescribing the next hold. */
export const HOLD_STEP_SECONDS = 5

// ---- hangboard (fixed protocol) --------------------------------------------

export const FINGER_SESSIONS_TO_ADVANCE = 6
export const FINGER_MIN_DAYS_ON_STAGE = 21
export const FINGER_MAX_PER_WEEK = 2
export const FINGER_MIN_GAP_DAYS = 2
export const FINGER_PAIN_PAUSE_DAYS = 7

// ---- XP --------------------------------------------------------------------

/** Share of a skill's tier XP that one logged entry is worth at full credit. */
export const ENTRY_XP_SHARE = 0.1

/** Multipliers on an entry's XP, by outcome. */
export const XP_MULTIPLIER = {
  fastEasy: 1.0,    // fast (or target met) and rated easy
  fastRight: 0.75,  // fast (or target met) and rated right
  slow: 0.5,        // completed but not fast, incl. calibration, rated easy/right
  hard: 0.35,       // completed, rated hard
  incomplete: 0.15, // didn't finish the prescription
  test: 0,          // placement tests prove a skill; they don't pay
}

/** Level L costs LEVEL_BASE + LEVEL_STEP * (L - 1) XP. Slow on purpose. */
export const LEVEL_BASE = 300
export const LEVEL_STEP = 100

// ---- weeks -----------------------------------------------------------------

/** 1 = Monday. Day-of-week numbers follow Date#getDay (0 = Sunday). */
export const WEEK_START = 1
