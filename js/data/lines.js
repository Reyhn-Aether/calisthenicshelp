// Progression lines: ordered tracks, easiest first, that the planner walks to
// decide what a plan slot trains next. The tree is the picture; lines are the
// order. A skill can sit in more than one line, or in none (then it is only
// reached by pinning it to a slot).
//
// An item is a skill id, or { id, onlyWithout: equipmentId } for a substitute
// that drops out of the line once that equipment is owned (bodyweight pulling
// before a pull-up bar).

export const LINES = [
  {
    id: 'pull-horizontal', name: 'Horizontal pull',
    skills: ['pull-doorframe-row', 'pull-table-row', 'pull-elevated-table-row', 'pull-aussie-row'],
  },
  {
    id: 'pull-vertical', name: 'Vertical pull',
    skills: [
      { id: 'pull-sliding-pulldown', onlyWithout: 'pullup-bar' },
      'pull-dead-hang', 'pull-scapular-pull', 'pull-negative-pullup', 'pull-pullup',
      'pull-wide-pullup', 'pull-archer-pullup', 'pull-one-arm-negative', 'pull-one-arm-pullup',
    ],
  },
  {
    id: 'lockoff', name: 'Lock-offs',
    skills: [
      { id: 'pull-table-row-hold', onlyWithout: 'pullup-bar' },
      'pull-flexed-arm-hang', 'pull-lockoff-90', 'pull-offset-lockoff', 'pull-one-arm-lockoff',
    ],
  },
  {
    id: 'push-horizontal', name: 'Push-ups',
    skills: [
      'push-wall-pushup', 'push-incline-pushup', 'push-full-pushup', 'push-diamond-pushup',
      'push-archer-pushup', 'push-one-arm-pushup',
    ],
  },
  {
    id: 'push-vertical', name: 'Overhead push',
    skills: ['push-pike-pushup', 'hb-wall-hspu-negative', 'hb-wall-hspu', 'hb-freestanding-hspu'],
  },
  {
    id: 'push-dip', name: 'Dips',
    skills: ['push-bench-dip', 'push-bar-dip', 'push-ring-dip'],
  },
  {
    id: 'core-tension', name: 'Core tension',
    skills: [
      'core-dead-bug', 'core-plank', 'core-hollow-hold', 'core-hollow-rock', 'core-tuck-lsit',
      'core-lsit', 'core-v-sit',
    ],
  },
  {
    id: 'core-dynamic', name: 'Leg raises',
    skills: [
      'core-knee-raise', 'core-leg-raise', 'core-hanging-leg-raise', 'core-dragon-flag-tuck',
      'core-dragon-flag',
    ],
  },
  {
    id: 'core-support', name: 'Trunk support',
    skills: ['core-side-plank', 'core-arch-hold'],
  },
  {
    id: 'legs-squat', name: 'Squat',
    skills: [
      'legs-squat', 'legs-split-squat', 'legs-cossack-squat', 'legs-bulgarian-split-squat',
      'legs-assisted-pistol', 'legs-pistol-squat', 'legs-shrimp-squat',
    ],
  },
  {
    id: 'legs-hinge', name: 'Hinge',
    skills: ['legs-glute-bridge', 'legs-single-leg-bridge', 'legs-nordic-negative', 'legs-nordic-curl'],
  },
  {
    id: 'legs-calf', name: 'Calves',
    skills: ['legs-calf-raise', 'legs-single-calf-raise'],
  },
  {
    id: 'shoulder-health', name: 'Shoulder health',
    skills: [
      'sh-scap-pushup', 'sh-wall-slide', 'sh-side-lying-er', 'sh-prone-ytw', 'sh-reverse-snow-angel',
      'sh-band-pull-apart', 'sh-band-external-rotation', 'sh-band-face-pull',
    ],
  },
  {
    id: 'mobility', name: 'Mobility',
    skills: [
      'mob-wrist-prep', 'mob-shoulder-dislocate', 'mob-open-book', 'mob-deep-squat-hold',
      'mob-hip-flexor-stretch', 'mob-pike-fold', 'mob-frog-stretch', 'mob-bridge-hold', 'mob-pancake',
    ],
  },
  {
    id: 'handstand', name: 'Handstand',
    skills: [
      'hb-wall-plank', 'hb-wall-handstand-chest', 'hb-wall-handstand-back', 'hb-kickup',
      'hb-freestanding-handstand',
    ],
  },
  {
    id: 'front-lever', name: 'Front lever',
    skills: ['sa-tuck-front-lever', 'sa-adv-tuck-front-lever', 'sa-straddle-front-lever', 'sa-front-lever'],
  },
  {
    id: 'back-lever', name: 'Back lever',
    skills: ['sa-skin-the-cat', 'sa-tuck-back-lever', 'sa-adv-tuck-back-lever', 'sa-back-lever'],
  },
  {
    id: 'planche', name: 'Planche',
    skills: [
      'sa-support-hold', 'hb-crow', 'sa-tuck-planche', 'sa-adv-tuck-planche', 'sa-straddle-planche',
      'sa-full-planche',
    ],
  },
  {
    id: 'fingers', name: 'Fingers (hangboard)',
    skills: ['fing-repeaters-assisted', 'fing-repeaters-light', 'fing-repeaters-bodyweight'],
  },
]
