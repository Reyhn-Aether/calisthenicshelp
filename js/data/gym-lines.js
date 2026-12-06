// Gym lines: what a gym plan slot trains. Pure data.
//
// A progression line is ordered easiest first — machine, then dumbbell, then
// barbell. The planner trains the first owned lift whose successor hasn't been
// unlocked yet (rules: LIFT_UNLOCK_* in js/rules.js). A choice line (finishers)
// has no progression: the slot takes the first lift you have equipment for,
// so each day can prefer a different machine.
//
// An item is a lift id, or { id, onlyWithout: equipmentId } for a fallback
// that drops out once that equipment is owned.
//
// Gym line ids start with "g-" so they can never collide with home lines.

export const GYM_LINES = [
  // ---- main lifts
  { id: 'g-squat', name: 'Squat', kind: 'progression', lifts: ['leg-press', 'goblet-squat', 'back-squat'] },
  {
    id: 'g-hinge', name: 'Hinge', kind: 'progression',
    lifts: ['back-extension', 'db-rdl', 'trap-bar-deadlift', 'barbell-deadlift'],
  },
  {
    id: 'g-hip-thrust', name: 'Hip thrust', kind: 'progression',
    lifts: ['glute-drive', { id: 'db-hip-thrust', onlyWithout: 'glute-drive' }, 'barbell-hip-thrust'],
  },
  // ---- push
  { id: 'g-press-h', name: 'Horizontal press', kind: 'progression', lifts: ['chest-press', 'db-bench-press', 'barbell-bench-press'] },
  { id: 'g-press-v', name: 'Vertical press', kind: 'progression', lifts: ['shoulder-press-machine', 'db-shoulder-press', 'barbell-ohp'] },
  { id: 'g-press-incline', name: 'Incline press', kind: 'progression', lifts: ['incline-db-press'] },
  // ---- pull
  { id: 'g-row-cable', name: 'Seated row', kind: 'progression', lifts: ['seated-cable-row'] },
  { id: 'g-pulldown', name: 'Pulldown', kind: 'progression', lifts: ['lat-pulldown'] },
  { id: 'g-row-db', name: 'Free-weight row', kind: 'progression', lifts: ['one-arm-db-row', 'barbell-row'] },
  // ---- legs and hips
  { id: 'g-leg-curl', name: 'Hamstring curl', kind: 'progression', lifts: ['leg-curl'] },
  { id: 'g-leg-ext', name: 'Knee extension', kind: 'progression', lifts: ['leg-extension'] },
  {
    id: 'g-split-squat', name: 'Single-leg', kind: 'progression',
    lifts: ['db-split-squat', 'db-walking-lunge', 'db-bulgarian-split-squat'],
  },
  // ---- core
  { id: 'g-core-antirot', name: 'Anti-rotation', kind: 'progression', lifts: ['pallof-press'] },
  { id: 'g-core-flex', name: 'Trunk flexion', kind: 'progression', lifts: ['cable-crunch', 'hanging-knee-raise', 'hanging-leg-raise'] },
  { id: 'g-core-carry', name: 'Loaded carry', kind: 'progression', lifts: ['suitcase-carry'] },
  { id: 'g-core-rollout', name: 'Ab-wheel rollout', kind: 'progression', lifts: ['ab-wheel-rollout'] },
  // ---- stamina finishers (first owned wins)
  { id: 'g-finish-row', name: 'Finisher (rower first)', kind: 'choice', lifts: ['rower-intervals', 'bike-intervals', 'sled-push'] },
  { id: 'g-finish-bike', name: 'Finisher (bike first)', kind: 'choice', lifts: ['bike-intervals', 'sled-push', 'rower-intervals'] },
  { id: 'g-finish-sled', name: 'Finisher (sled first)', kind: 'choice', lifts: ['sled-push', 'rower-intervals', 'bike-intervals'] },
]

export const GYM_LINE_BY_ID = new Map(GYM_LINES.map((line) => [line.id, line]))
