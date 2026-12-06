// The starting home rotation. Pure data; copied into state on first run, then
// the user's own edits win. Slots name a progression line (data/lines.js);
// the planner fills in the exercise.
//
// Weighting: pulling appears in every day (plus a lock-off slot), core tension
// twice, shoulder health twice, push twice as antagonist work, legs and
// mobility kept in the mix. Five slots fits 30–45 minutes.

export const DEFAULT_HOME_PLAN = {
  perWeek: 3,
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

export const DEFAULT_GYM_PLAN = { perWeek: 0, days: [] }

/**
 * Placement tests seeded on first run: skills already within reach. Full
 * push-ups are deliberately not here — they start as practice on a rep ramp
 * (3 × 10 towards 3 × 15) instead.
 */
export const SEED_PLACEMENTS = ['push-wall-pushup', 'push-incline-pushup', 'legs-squat', 'core-plank']
