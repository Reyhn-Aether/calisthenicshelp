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

// ---- gym: double progression (Phase 2b) -------------------------------------

/** Next lift in a gym line unlocks after this many sessions on the previous one… */
export const LIFT_UNLOCK_SESSIONS = 6
/** …spanning at least this many days (first to latest)… */
export const LIFT_UNLOCK_MIN_DAYS = 21
/** …with none of the last this-many sessions rated hard. */
export const LIFT_UNLOCK_CALM_SESSIONS = 2

/** Sessions at one weight without a rep gain (the gain session counts) that make a stall. */
export const STALL_SESSIONS = 3
/** Sessions in a row with a set below the bottom of the range that make a stall. */
export const STALL_BELOW_RANGE = 2
/** A stall suggests taking this share off the weight. */
export const STALL_REDUCE_SHARE = 0.1

/** Rest between sets, by a lift's rest role. */
export const REST_SECONDS = { main: 120, accessory: 90, core: 60 }

// ---- gym: stamina finisher ---------------------------------------------------

export const FINISHER_START = { rounds: 6, workSec: 20, restSec: 60 }
export const FINISHER_MAX_ROUNDS = 10
export const FINISHER_WORK_STEP = 5
export const FINISHER_REST_STEP = 10
export const FINISHER_MAX_WORK = 30
export const FINISHER_MIN_REST = 30

// ---- gym: deloads -------------------------------------------------------------

/** Training weeks after which a deload is suggested if there are signs of fatigue. */
export const DELOAD_MIN_WEEKS = 6
/** Training weeks after which a deload is always suggested. */
export const DELOAD_MAX_WEEKS = 8
/** Lifts stalling at once that count as a fatigue sign. */
export const DELOAD_STALLED_LIFTS = 2
/** Share of last week's gym entries rated hard that counts as a fatigue sign. */
export const DELOAD_HARD_SHARE = 1 / 3
/** A deload week: working sets per lift, and share of the working weight. */
export const DELOAD_SETS = 2
export const DELOAD_WEIGHT_SHARE = 0.8

// ---- weekly load (home + gym) -------------------------------------------------

/** Most training sessions a week across home and gym. */
export const WEEKLY_SESSION_CAP = 5
/** Fewest rest days (no session anywhere) a week. */
export const MIN_REST_DAYS = 2

// ---- units ----------------------------------------------------------------------

export const LB_PER_KG = 2.2046226218
