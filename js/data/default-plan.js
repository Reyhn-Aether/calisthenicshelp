// The starting home rotation. Pure data; copied into state on first run, then
// the user's own edits win. Slots name a progression line (data/lines.js);
// the planner fills in the exercise.
//
// Weighting: pulling appears in every day (plus a lock-off slot), core tension
// twice, shoulder health twice, push twice as antagonist work, legs and
// mobility kept in the mix. Five slots fits 30–45 minutes. Two sessions a
// week: with three gym days that keeps the week within the session cap
// (rules.js WEEKLY_SESSION_CAP).

export const DEFAULT_HOME_PLAN = {
  perWeek: 2,
  days: [
    {
      id: 'd1', name: 'Pull + Core',
      slots: [
        { line: 'pull-horizontal' },
        { line: 'lockoff' },
        { line: 'core-tension' },
        { line: 'shoulder-health' },
        { line: 'mobility' },
      ],
    },
    {
      id: 'd2', name: 'Push + Legs',
      slots: [
        { line: 'push-horizontal' },
        { line: 'push-vertical' },
        { line: 'legs-squat' },
        { line: 'shoulder-health' },
        { line: 'mobility' },
      ],
    },
    {
      id: 'd3', name: 'Pull + Legs',
      slots: [
        { line: 'pull-vertical' },
        { line: 'pull-horizontal' },
        { line: 'push-dip' },
        { line: 'legs-hinge' },
        { line: 'core-tension' },
      ],
    },
  ],
}

/**
 * The starting gym rotation: three full-body days, each with a main lift, a
 * push, a pull, a leg/hip movement, core work and a stamina finisher. Gym
 * pulling stays at rows and pulldowns, since climbing covers the rest. Day C's
 * carry can be swapped for ab-wheel rollouts with one toggle (`alt` +
 * `swapped`). Slots name gym lines (data/gym-lines.js).
 */
export const DEFAULT_GYM_PLAN = {
  perWeek: 3,
  days: [
    {
      id: 'gA', name: 'Day A',
      slots: [
        { line: 'g-squat' },
        { line: 'g-press-h' },
        { line: 'g-row-cable' },
        { line: 'g-leg-curl' },
        { line: 'g-core-antirot' },
        { line: 'g-finish-row' },
      ],
    },
    {
      id: 'gB', name: 'Day B',
      slots: [
        { line: 'g-hinge' },
        { line: 'g-press-v' },
        { line: 'g-pulldown' },
        { line: 'g-split-squat' },
        { line: 'g-core-flex' },
        { line: 'g-finish-bike' },
      ],
    },
    {
      id: 'gC', name: 'Day C',
      slots: [
        { line: 'g-hip-thrust' },
        { line: 'g-press-incline' },
        { line: 'g-row-db' },
        { line: 'g-leg-ext' },
        { line: 'g-core-carry', alt: 'g-core-rollout', swapped: false },
        { line: 'g-finish-sled' },
      ],
    },
  ],
}

/**
 * Placement tests seeded on first run: skills already within reach. Full
 * push-ups are deliberately not here — they start as practice on a rep ramp
 * (3 × 10 towards 3 × 15) instead.
 */
export const SEED_PLACEMENTS = ['push-wall-pushup', 'push-incline-pushup', 'legs-squat', 'core-plank']
