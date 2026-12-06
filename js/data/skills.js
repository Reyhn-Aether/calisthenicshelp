// Skill tree content. Pure data: no logic, no DOM. Edit freely — the tree,
// unlock rules and XP all derive from what's here.
//
// A skill is one node in the tree:
//   id       stable, kebab-case, prefixed with its category. Never reuse or
//            rename an id — saved progress is keyed by it.
//   name     display name.
//   category one of CATEGORIES below.
//   tier     1..7, depth within its own category. Drives XP and vertical
//            placement. Same-category prerequisites must be a lower tier;
//            cross-category ones (a gate from another line) may be any tier.
//   requires ids that must be mastered before this unlocks. [] = open from
//            the start. May point into another category (hand balance needs push).
//   goal     the prescription, and the standard it is mastered at.
//   cue      one short form note, the thing most worth remembering.
//   xp       optional override of the tier's XP value. Use it where tier
//            understates difficulty — a category's first skill that is gated
//            behind another line is nobody's beginner move.
//   equip    optional equipment, as alternatives: [['pullup-bar'], ['rings']]
//            means a bar or rings. Each inner list must all be owned. Omitted
//            means no equipment. Ids come from data/equipment.js.
//   untimed  optional. Rep work where speed is the wrong goal (slow
//            eccentrics, rehab and mobility drills): it progresses on
//            completion and an easy rating, with no stopwatch target.
//
// Form steps and common mistakes live in data/howto.js, keyed by skill id.

export const CATEGORIES = [
  { id: 'push', name: 'Push', accent: '--accent-push' },
  { id: 'pull', name: 'Pull', accent: '--accent-pull' },
  { id: 'core', name: 'Core', accent: '--accent-core' },
  { id: 'legs', name: 'Legs', accent: '--accent-legs' },
  { id: 'shoulder', name: 'Shoulder Health', accent: '--accent-shoulder' },
  { id: 'mobility', name: 'Mobility', accent: '--accent-mobility' },
  { id: 'hand-balance', name: 'Hand Balance', accent: '--accent-hand-balance' },
  { id: 'straight-arm', name: 'Straight Arm', accent: '--accent-straight-arm' },
  { id: 'fingers', name: 'Fingers', accent: '--accent-fingers' },
]

// Default XP for mastering a skill, by tier. Deeper skills are worth more, so
// the level curve tracks difficulty rather than node count. A skill's own `xp`
// field overrides this.
export const XP_BY_TIER = { 1: 50, 2: 75, 3: 110, 4: 160, 5: 240, 6: 350, 7: 500 }

// goal shapes:
//   { type: 'reps',  sets, reps }                  total reps per set
//   { type: 'each',  sets, reps }                  reps per side
//   startReps on a reps/each goal starts a rep ramp: prescribe startReps per set
//   and climb to reps as attempts come in fast and easy (js/rules.js REP_STEP).
//   { type: 'hold',  sets, seconds }               static hold
//   { type: 'hold',  sets, seconds, side: 'each' } hold per side (log the weaker side)
//   { type: 'hang',  stage }                       hangboard stage; protocol in data/hangboard.js

export const SKILLS = [
  // ---------------------------------------------------------------- Push ----
  {
    id: 'push-wall-pushup', name: 'Wall Push-up', category: 'push', tier: 1,
    requires: [], goal: { type: 'reps', sets: 3, reps: 20 },
    cue: 'Body in one line — no sagging hips.',
  },
  {
    id: 'push-incline-pushup', name: 'Incline Push-up', category: 'push', tier: 2,
    requires: ['push-wall-pushup'], goal: { type: 'reps', sets: 3, reps: 15 },
    cue: 'Lower the surface as it gets easy.',
  },
  {
    id: 'push-full-pushup', name: 'Full Push-up', category: 'push', tier: 3,
    requires: ['push-incline-pushup'], goal: { type: 'reps', sets: 3, reps: 15, startReps: 10 },
    cue: 'Elbows back at ~45°, chest to the floor.',
  },
  {
    id: 'push-diamond-pushup', name: 'Diamond Push-up', category: 'push', tier: 4,
    requires: ['push-full-pushup'], goal: { type: 'reps', sets: 3, reps: 12 },
    cue: 'Hands together under the sternum.',
  },
  {
    id: 'push-archer-pushup', name: 'Archer Push-up', category: 'push', tier: 5,
    requires: ['push-diamond-pushup'], goal: { type: 'each', sets: 3, reps: 8 },
    cue: 'Straight arm stays straight; weight shifts, hips do not.',
  },
  {
    id: 'push-one-arm-pushup', name: 'One-Arm Push-up', category: 'push', tier: 6,
    requires: ['push-archer-pushup'], goal: { type: 'each', sets: 3, reps: 3 },
    cue: 'Brace hard — resist the twist, feet wide.',
  },
  {
    id: 'push-bench-dip', name: 'Bench Dip', category: 'push', tier: 3,
    requires: ['push-incline-pushup'], goal: { type: 'reps', sets: 3, reps: 15 },
    cue: 'Shoulders down, not shrugged to the ears.',
  },
  {
    id: 'push-bar-dip', name: 'Parallel Bar Dip', category: 'push', tier: 4,
    requires: ['push-bench-dip'], goal: { type: 'reps', sets: 3, reps: 10 },
    equip: [['dip-bars']],
    cue: 'Depth to upper arms parallel, no deeper at first.',
  },
  {
    id: 'push-ring-dip', name: 'Ring Dip', category: 'push', tier: 5,
    requires: ['push-bar-dip'], goal: { type: 'reps', sets: 3, reps: 8 },
    equip: [['rings']],
    cue: 'Rings turned out at the top.',
  },
  {
    id: 'push-pike-pushup', name: 'Pike Push-up', category: 'push', tier: 4,
    requires: ['push-full-pushup'], goal: { type: 'reps', sets: 3, reps: 10 },
    cue: 'Hips high, crown of the head to the floor.',
  },

  // ---------------------------------------------------------------- Pull ----
  {
    id: 'pull-dead-hang', name: 'Dead Hang', category: 'pull', tier: 1,
    requires: [], goal: { type: 'hold', sets: 3, seconds: 45 },
    equip: [['pullup-bar'], ['rings'], ['hangboard']],
    cue: 'Relax into it, but keep shoulders active, not slack.',
  },
  {
    id: 'pull-aussie-row', name: 'Australian Row', category: 'pull', tier: 2,
    requires: ['pull-dead-hang'], goal: { type: 'reps', sets: 3, reps: 15 },
    equip: [['rings'], ['pullup-bar']],
    cue: 'Chest to the bar, body in one line.',
  },
  {
    id: 'pull-scapular-pull', name: 'Scapular Pull', category: 'pull', tier: 2,
    requires: ['pull-dead-hang'], goal: { type: 'reps', sets: 3, reps: 10 },
    equip: [['pullup-bar'], ['rings']],
    cue: 'Arms stay straight — only the shoulder blades move.',
  },
  {
    id: 'pull-negative-pullup', name: 'Negative Pull-up', category: 'pull', tier: 3,
    requires: ['pull-scapular-pull'], goal: { type: 'reps', sets: 3, reps: 5 },
    equip: [['pullup-bar'], ['rings']], untimed: true,
    cue: 'Five slow seconds down, every rep.',
  },
  {
    id: 'pull-pullup', name: 'Pull-up', category: 'pull', tier: 4,
    requires: ['pull-negative-pullup', 'pull-table-row'], goal: { type: 'reps', sets: 3, reps: 8 },
    equip: [['pullup-bar'], ['rings']],
    cue: 'Chin over the bar, full hang at the bottom.',
  },
  {
    id: 'pull-wide-pullup', name: 'Wide Pull-up', category: 'pull', tier: 5,
    requires: ['pull-pullup'], goal: { type: 'reps', sets: 3, reps: 8 },
    equip: [['pullup-bar'], ['rings']],
    cue: 'Drive the elbows down, not back.',
  },
  {
    id: 'pull-archer-pullup', name: 'Archer Pull-up', category: 'pull', tier: 5,
    requires: ['pull-pullup'], goal: { type: 'each', sets: 3, reps: 5 },
    equip: [['pullup-bar'], ['rings']],
    cue: 'Pull to one hand; the other arm guides only.',
  },
  {
    id: 'pull-one-arm-negative', name: 'One-Arm Negative', category: 'pull', tier: 6,
    requires: ['pull-archer-pullup'], goal: { type: 'each', sets: 3, reps: 3 },
    equip: [['pullup-bar'], ['rings']], untimed: true,
    cue: 'Control the whole way; stop the set when it drops.',
  },
  {
    id: 'pull-one-arm-pullup', name: 'One-Arm Pull-up', category: 'pull', tier: 7,
    requires: ['pull-one-arm-negative'], goal: { type: 'each', sets: 2, reps: 1 },
    equip: [['pullup-bar'], ['rings']],
    cue: 'Years, not months. Mind the elbows.',
  },

  // ---------------------------------------------------------------- Core ----
  {
    id: 'core-plank', name: 'Plank', category: 'core', tier: 1,
    requires: [], goal: { type: 'hold', sets: 3, seconds: 60 },
    cue: 'Tuck the pelvis — ribs down, glutes on.',
  },
  {
    id: 'core-hollow-hold', name: 'Hollow Hold', category: 'core', tier: 1,
    requires: [], goal: { type: 'hold', sets: 3, seconds: 45 },
    cue: 'Lower back pressed flat to the floor.',
  },
  {
    id: 'core-knee-raise', name: 'Lying Knee Raise', category: 'core', tier: 2,
    requires: ['core-hollow-hold'], goal: { type: 'reps', sets: 3, reps: 15 },
    cue: 'Curl the pelvis; don’t just swing the legs.',
  },
  {
    id: 'core-leg-raise', name: 'Lying Leg Raise', category: 'core', tier: 3,
    requires: ['core-knee-raise'], goal: { type: 'reps', sets: 3, reps: 12 },
    cue: 'Legs straight, lower back glued down.',
  },
  {
    id: 'core-tuck-lsit', name: 'Tuck L-sit', category: 'core', tier: 3,
    requires: ['core-hollow-hold'], goal: { type: 'hold', sets: 3, seconds: 30 },
    cue: 'Push the floor away, shoulders down.',
  },
  {
    id: 'core-hanging-leg-raise', name: 'Hanging Leg Raise', category: 'core', tier: 4,
    requires: ['core-leg-raise', 'pull-dead-hang'], goal: { type: 'reps', sets: 3, reps: 10 },
    equip: [['pullup-bar'], ['rings']],
    cue: 'No swing — pause at the bottom.',
  },
  {
    id: 'core-lsit', name: 'L-sit', category: 'core', tier: 4,
    requires: ['core-tuck-lsit', 'core-leg-raise'], goal: { type: 'hold', sets: 3, seconds: 20 },
    cue: 'Knees locked, toes pointed, hips open.',
  },
  {
    id: 'core-dragon-flag-tuck', name: 'Tuck Dragon Flag', category: 'core', tier: 4,
    requires: ['core-leg-raise'], goal: { type: 'reps', sets: 3, reps: 8 },
    cue: 'Whole body moves as one rigid piece.',
  },
  {
    id: 'core-dragon-flag', name: 'Dragon Flag', category: 'core', tier: 5,
    requires: ['core-dragon-flag-tuck'], goal: { type: 'reps', sets: 3, reps: 5 },
    cue: 'Only the shoulders stay down. Don’t pike.',
  },
  {
    id: 'core-v-sit', name: 'V-sit', category: 'core', tier: 5,
    requires: ['core-lsit'], goal: { type: 'hold', sets: 3, seconds: 10 },
    cue: 'Compression work is the bottleneck, not strength.',
  },

  // ---------------------------------------------------------------- Legs ----
  {
    id: 'legs-squat', name: 'Bodyweight Squat', category: 'legs', tier: 1,
    requires: [], goal: { type: 'reps', sets: 3, reps: 25 },
    cue: 'Full depth, heels down, knees track the toes.',
  },
  {
    id: 'legs-calf-raise', name: 'Calf Raise', category: 'legs', tier: 1,
    requires: [], goal: { type: 'reps', sets: 3, reps: 25 },
    cue: 'Full stretch at the bottom, pause at the top.',
  },
  {
    id: 'legs-single-calf-raise', name: 'Single-Leg Calf Raise', category: 'legs', tier: 2,
    requires: ['legs-calf-raise'], goal: { type: 'each', sets: 3, reps: 15 },
    cue: 'Fingertips on a wall for balance only.',
  },
  {
    id: 'legs-split-squat', name: 'Split Squat', category: 'legs', tier: 2,
    requires: ['legs-squat'], goal: { type: 'each', sets: 3, reps: 15 },
    cue: 'Back knee to just above the floor.',
  },
  {
    id: 'legs-jump-squat', name: 'Jump Squat', category: 'legs', tier: 3,
    requires: ['legs-squat'], goal: { type: 'reps', sets: 3, reps: 15 },
    cue: 'Land quietly — absorb through the hips.',
  },
  {
    id: 'legs-bulgarian-split-squat', name: 'Bulgarian Split Squat', category: 'legs', tier: 3,
    requires: ['legs-split-squat'], goal: { type: 'each', sets: 3, reps: 12 },
    cue: 'Front shin vertical, torso slightly forward.',
  },
  {
    id: 'legs-nordic-negative', name: 'Nordic Curl Negative', category: 'legs', tier: 3,
    requires: ['legs-split-squat'], goal: { type: 'reps', sets: 3, reps: 5 },
    untimed: true,
    cue: 'Hips extended the whole way down. Hamstrings bite fast.',
  },
  {
    id: 'legs-assisted-pistol', name: 'Assisted Pistol Squat', category: 'legs', tier: 4,
    requires: ['legs-bulgarian-split-squat'], goal: { type: 'each', sets: 3, reps: 8 },
    cue: 'Hold a door frame; take less help each week.',
  },
  {
    id: 'legs-nordic-curl', name: 'Nordic Curl', category: 'legs', tier: 4,
    requires: ['legs-nordic-negative'], goal: { type: 'reps', sets: 3, reps: 5 },
    cue: 'Pull yourself back up without a hip hinge.',
  },
  {
    id: 'legs-pistol-squat', name: 'Pistol Squat', category: 'legs', tier: 5,
    requires: ['legs-assisted-pistol'], goal: { type: 'each', sets: 3, reps: 5 },
    cue: 'Ankle mobility first; free leg stays off the floor.',
  },
  {
    id: 'legs-shrimp-squat', name: 'Shrimp Squat', category: 'legs', tier: 5,
    requires: ['legs-assisted-pistol'], goal: { type: 'each', sets: 3, reps: 5 },
    cue: 'Back knee touches down behind you, torso upright.',
  },

  // -------------------------------------------------------- Hand Balance ----
  {
    id: 'hb-crow', name: 'Crow Pose', category: 'hand-balance', tier: 1, xp: 110,
    requires: ['push-incline-pushup'], goal: { type: 'hold', sets: 3, seconds: 30 },
    cue: 'Round the back, knees high on the arms, look forward.',
  },
  {
    id: 'hb-wall-plank', name: 'Wall Plank', category: 'hand-balance', tier: 1, xp: 120,
    requires: ['push-full-pushup'], goal: { type: 'hold', sets: 3, seconds: 45 },
    cue: 'Feet on the wall, hips stacked — learn the line.',
  },
  {
    id: 'hb-wall-handstand-chest', name: 'Chest-to-Wall Handstand', category: 'hand-balance', tier: 2, xp: 150,
    requires: ['hb-wall-plank'], goal: { type: 'hold', sets: 3, seconds: 45 },
    cue: 'Toes and nose to the wall; ribs down, no banana.',
  },
  {
    id: 'hb-wall-handstand-back', name: 'Back-to-Wall Handstand', category: 'hand-balance', tier: 3,
    requires: ['hb-wall-handstand-chest'], goal: { type: 'hold', sets: 3, seconds: 60 },
    cue: 'Heels light on the wall, not resting.',
  },
  {
    id: 'hb-kickup', name: 'Handstand Kick-up', category: 'hand-balance', tier: 4,
    requires: ['hb-wall-handstand-back'], goal: { type: 'reps', sets: 3, reps: 10 },
    untimed: true,
    cue: 'Learn the bail (pirouette out) before the entry.',
  },
  {
    id: 'hb-freestanding-handstand', name: 'Freestanding Handstand', category: 'hand-balance', tier: 5,
    requires: ['hb-kickup'], goal: { type: 'hold', sets: 3, seconds: 30 },
    cue: 'Balance comes from the fingers, not the hips.',
  },
  {
    id: 'hb-wall-hspu-negative', name: 'Wall HSPU Negative', category: 'hand-balance', tier: 5,
    requires: ['hb-wall-handstand-chest', 'push-pike-pushup'], goal: { type: 'reps', sets: 3, reps: 5 },
    untimed: true,
    cue: 'Slow down to the head; mats under you.',
  },
  {
    id: 'hb-wall-hspu', name: 'Wall Handstand Push-up', category: 'hand-balance', tier: 6,
    requires: ['hb-wall-hspu-negative'], goal: { type: 'reps', sets: 3, reps: 5 },
    cue: 'Head to the floor, full lockout at the top.',
  },
  {
    id: 'hb-freestanding-hspu', name: 'Freestanding HSPU', category: 'hand-balance', tier: 7,
    requires: ['hb-wall-hspu', 'hb-freestanding-handstand'], goal: { type: 'reps', sets: 2, reps: 3 },
    cue: 'Balance first, strength second.',
  },

  // -------------------------------------------------------- Straight Arm ----
  {
    id: 'sa-support-hold', name: 'Support Hold', category: 'straight-arm', tier: 1, xp: 110,
    requires: ['push-bench-dip'], goal: { type: 'hold', sets: 3, seconds: 60 },
    cue: 'Elbows locked, shoulders depressed, hips under.',
  },
  {
    id: 'sa-skin-the-cat', name: 'Skin the Cat', category: 'straight-arm', tier: 2, xp: 130,
    requires: ['pull-dead-hang'], goal: { type: 'reps', sets: 3, reps: 5 },
    equip: [['pullup-bar'], ['rings']], untimed: true,
    cue: 'Go slowly into the stretch — this builds the shoulders for levers.',
  },
  {
    id: 'sa-tuck-back-lever', name: 'Tuck Back Lever', category: 'straight-arm', tier: 3,
    requires: ['sa-skin-the-cat'], goal: { type: 'hold', sets: 3, seconds: 20 },
    equip: [['pullup-bar'], ['rings']],
    cue: 'Arms straight. Protract and keep the elbows locked.',
  },
  {
    id: 'sa-tuck-front-lever', name: 'Tuck Front Lever', category: 'straight-arm', tier: 3,
    requires: ['pull-pullup', 'core-hollow-hold'], goal: { type: 'hold', sets: 3, seconds: 20 },
    equip: [['pullup-bar'], ['rings']],
    cue: 'Pull the bar towards your hips with straight arms.',
  },
  {
    id: 'sa-adv-tuck-back-lever', name: 'Adv. Tuck Back Lever', category: 'straight-arm', tier: 4,
    requires: ['sa-tuck-back-lever'], goal: { type: 'hold', sets: 3, seconds: 15 },
    equip: [['pullup-bar'], ['rings']],
    cue: 'Open the hips, keep the knees tucked.',
  },
  {
    id: 'sa-adv-tuck-front-lever', name: 'Adv. Tuck Front Lever', category: 'straight-arm', tier: 4,
    requires: ['sa-tuck-front-lever'], goal: { type: 'hold', sets: 3, seconds: 15 },
    equip: [['pullup-bar'], ['rings']],
    cue: 'Flat back, hips at shoulder height.',
  },
  {
    id: 'sa-tuck-planche', name: 'Tuck Planche', category: 'straight-arm', tier: 4,
    requires: ['sa-support-hold', 'hb-crow'], goal: { type: 'hold', sets: 3, seconds: 20 },
    cue: 'Lean until the feet leave — elbows must stay locked.',
  },
  {
    id: 'sa-back-lever', name: 'Back Lever', category: 'straight-arm', tier: 5,
    requires: ['sa-adv-tuck-back-lever'], goal: { type: 'hold', sets: 3, seconds: 10 },
    equip: [['pullup-bar'], ['rings']],
    cue: 'Straddle first, then close the legs over months.',
  },
  {
    id: 'sa-straddle-front-lever', name: 'Straddle Front Lever', category: 'straight-arm', tier: 5,
    requires: ['sa-adv-tuck-front-lever'], goal: { type: 'hold', sets: 3, seconds: 10 },
    equip: [['pullup-bar'], ['rings']],
    cue: 'Wider straddle is easier — narrow it as it gets light.',
  },
  {
    id: 'sa-adv-tuck-planche', name: 'Adv. Tuck Planche', category: 'straight-arm', tier: 5,
    requires: ['sa-tuck-planche'], goal: { type: 'hold', sets: 3, seconds: 15 },
    cue: 'Flat back, more lean. Wrists need their own prep.',
  },
  {
    id: 'sa-front-lever', name: 'Front Lever', category: 'straight-arm', tier: 6,
    requires: ['sa-straddle-front-lever'], goal: { type: 'hold', sets: 3, seconds: 10 },
    equip: [['pullup-bar'], ['rings']],
    cue: 'One line from heels to hands, parallel to the floor.',
  },
  {
    id: 'sa-straddle-planche', name: 'Straddle Planche', category: 'straight-arm', tier: 6,
    requires: ['sa-adv-tuck-planche'], goal: { type: 'hold', sets: 3, seconds: 10 },
    cue: 'Lean further than feels sane; scapulae protracted.',
  },
  {
    id: 'sa-full-planche', name: 'Full Planche', category: 'straight-arm', tier: 7,
    requires: ['sa-straddle-planche'], goal: { type: 'hold', sets: 2, seconds: 5 },
    cue: 'The long game. Patience beats intensity here.',
  },

  // ======================================================= Added in 2a ======

  // ----------------------------------------------- Pull: no-bar substitutes ----
  {
    id: 'pull-doorframe-row', name: 'Doorframe Row', category: 'pull', tier: 1,
    requires: [], goal: { type: 'reps', sets: 3, reps: 15 },
    cue: 'Squeeze the shoulder blades together before the elbows bend.',
  },
  {
    id: 'pull-table-row', name: 'Table Row', category: 'pull', tier: 2,
    requires: ['pull-doorframe-row'], goal: { type: 'reps', sets: 3, reps: 12 },
    cue: 'Test the table first. Chest to the edge, body rigid.',
  },
  {
    id: 'pull-sliding-pulldown', name: 'Floor Slide Pulldown', category: 'pull', tier: 1,
    requires: [], goal: { type: 'reps', sets: 3, reps: 10 },
    cue: 'Pull with the lats — hands stay planted, body slides.',
  },
  {
    id: 'pull-elevated-table-row', name: 'Feet-Elevated Table Row', category: 'pull', tier: 3,
    requires: ['pull-table-row'], goal: { type: 'reps', sets: 3, reps: 10 },
    cue: 'Feet on a chair, body flat — no hip sag at the top.',
  },
  {
    id: 'pull-table-row-hold', name: 'Table Row Top Hold', category: 'pull', tier: 3,
    requires: ['pull-table-row'], goal: { type: 'hold', sets: 3, seconds: 20 },
    cue: 'Lock off at the top: chest at the edge, elbows tight.',
  },

  // -------------------------------------------------------- Pull: lock-offs ----
  {
    id: 'pull-flexed-arm-hang', name: 'Flexed-Arm Hang', category: 'pull', tier: 3,
    requires: ['pull-scapular-pull'], goal: { type: 'hold', sets: 3, seconds: 20 },
    equip: [['pullup-bar'], ['rings']],
    cue: 'Chin above the bar, shoulders pulled down, not shrugged.',
  },
  {
    id: 'pull-lockoff-90', name: '90° Lock-off', category: 'pull', tier: 5,
    requires: ['pull-pullup', 'pull-flexed-arm-hang'], goal: { type: 'hold', sets: 3, seconds: 10 },
    equip: [['pullup-bar'], ['rings']],
    cue: 'Elbows at a right angle; hold still, don’t sink.',
  },
  {
    id: 'pull-offset-lockoff', name: 'Offset Lock-off', category: 'pull', tier: 6,
    requires: ['pull-lockoff-90', 'pull-archer-pullup'], goal: { type: 'hold', sets: 3, seconds: 8, side: 'each' },
    equip: [['pullup-bar']],
    cue: 'Top hand works, low hand on a towel only steadies.',
  },
  {
    id: 'pull-one-arm-lockoff', name: 'One-Arm Lock-off', category: 'pull', tier: 7,
    requires: ['pull-offset-lockoff'], goal: { type: 'hold', sets: 3, seconds: 5, side: 'each' },
    equip: [['pullup-bar']],
    cue: 'Start high and hold; lower slowly out of it, never drop.',
  },

  // --------------------------------------------------------- Core: tension ----
  {
    id: 'core-dead-bug', name: 'Dead Bug', category: 'core', tier: 1,
    requires: [], goal: { type: 'each', sets: 3, reps: 10 }, untimed: true,
    cue: 'Lower back stays pinned while the limbs move.',
  },
  {
    id: 'core-side-plank', name: 'Side Plank', category: 'core', tier: 1,
    requires: [], goal: { type: 'hold', sets: 3, seconds: 30, side: 'each' },
    cue: 'Hips high and stacked — a straight line ear to ankle.',
  },
  {
    id: 'core-arch-hold', name: 'Arch Hold', category: 'core', tier: 1,
    requires: [], goal: { type: 'hold', sets: 3, seconds: 30 },
    cue: 'Long body, glutes on, neck in line — reach, don’t crank.',
  },
  {
    id: 'core-hollow-rock', name: 'Hollow Rock', category: 'core', tier: 2,
    requires: ['core-hollow-hold'], goal: { type: 'reps', sets: 3, reps: 15 },
    cue: 'Keep the hollow shape; the rock comes from the whole body.',
  },

  // ------------------------------------------------------------ Legs: hinge ----
  {
    id: 'legs-glute-bridge', name: 'Glute Bridge', category: 'legs', tier: 1,
    requires: [], goal: { type: 'reps', sets: 3, reps: 20 },
    cue: 'Drive through the heels; ribs down, no back arch.',
  },
  {
    id: 'legs-single-leg-bridge', name: 'Single-Leg Glute Bridge', category: 'legs', tier: 2,
    requires: ['legs-glute-bridge'], goal: { type: 'each', sets: 3, reps: 12 },
    cue: 'Hips stay level — don’t let the free side drop.',
  },
  {
    id: 'legs-cossack-squat', name: 'Cossack Squat', category: 'legs', tier: 2,
    requires: ['legs-squat'], goal: { type: 'each', sets: 3, reps: 8 },
    cue: 'Heel of the bent leg down; straight-leg toes point up.',
  },

  // -------------------------------------------------------- Shoulder Health ----
  {
    id: 'sh-scap-pushup', name: 'Scapular Push-up', category: 'shoulder', tier: 1,
    requires: [], goal: { type: 'reps', sets: 3, reps: 12 }, untimed: true,
    cue: 'Arms straight; only the shoulder blades move.',
  },
  {
    id: 'sh-wall-slide', name: 'Wall Slide', category: 'shoulder', tier: 1,
    requires: [], goal: { type: 'reps', sets: 3, reps: 12 }, untimed: true,
    cue: 'Forearms on the wall; slide up without shrugging.',
  },
  {
    id: 'sh-side-lying-er', name: 'Side-Lying External Rotation', category: 'shoulder', tier: 1,
    requires: [], goal: { type: 'each', sets: 3, reps: 15 }, untimed: true,
    cue: 'Elbow pinned to the side; rotate, don’t lift.',
  },
  {
    id: 'sh-prone-ytw', name: 'Prone Y-T-W', category: 'shoulder', tier: 1,
    requires: [], goal: { type: 'reps', sets: 3, reps: 8 }, untimed: true,
    cue: 'Thumbs up, small lifts, shoulder blades lead.',
  },
  {
    id: 'sh-reverse-snow-angel', name: 'Reverse Snow Angel', category: 'shoulder', tier: 2,
    requires: ['sh-prone-ytw'], goal: { type: 'reps', sets: 3, reps: 10 }, untimed: true,
    cue: 'Hands hover the whole arc; slow is the point.',
  },
  {
    id: 'sh-band-pull-apart', name: 'Band Pull-apart', category: 'shoulder', tier: 2,
    requires: ['sh-wall-slide'], goal: { type: 'reps', sets: 3, reps: 15 }, untimed: true,
    equip: [['bands']],
    cue: 'Straight arms, band to the chest, ribs stay down.',
  },
  {
    id: 'sh-band-external-rotation', name: 'Band External Rotation', category: 'shoulder', tier: 2,
    requires: ['sh-side-lying-er'], goal: { type: 'each', sets: 3, reps: 15 }, untimed: true,
    equip: [['bands']],
    cue: 'Towel between elbow and ribs; rotate out slowly.',
  },
  {
    id: 'sh-band-face-pull', name: 'Band Face Pull', category: 'shoulder', tier: 3,
    requires: ['sh-band-pull-apart'], goal: { type: 'reps', sets: 3, reps: 15 }, untimed: true,
    equip: [['bands']],
    cue: 'Pull to the forehead and rotate the hands back.',
  },

  // ---------------------------------------------------------------- Mobility ----
  {
    id: 'mob-wrist-prep', name: 'Wrist Prep', category: 'mobility', tier: 1,
    requires: [], goal: { type: 'reps', sets: 2, reps: 10 }, untimed: true,
    cue: 'Gentle loading in every direction before any hand work.',
  },
  {
    id: 'mob-shoulder-dislocate', name: 'Towel Shoulder Pass-through', category: 'mobility', tier: 1,
    requires: [], goal: { type: 'reps', sets: 3, reps: 10 }, untimed: true,
    cue: 'Wide grip, straight arms; narrow it only when it’s easy.',
  },
  {
    id: 'mob-open-book', name: 'Open Book Rotation', category: 'mobility', tier: 1,
    requires: [], goal: { type: 'each', sets: 2, reps: 8 }, untimed: true,
    cue: 'Knees stay stacked; rotate through the upper back.',
  },
  {
    id: 'mob-deep-squat-hold', name: 'Deep Squat Hold', category: 'mobility', tier: 1,
    requires: [], goal: { type: 'hold', sets: 3, seconds: 60 },
    cue: 'Heels down, chest up, elbows gently push the knees out.',
  },
  {
    id: 'mob-hip-flexor-stretch', name: 'Half-Kneeling Hip Flexor Stretch', category: 'mobility', tier: 1,
    requires: [], goal: { type: 'hold', sets: 2, seconds: 45, side: 'each' },
    cue: 'Tuck the pelvis first; the stretch comes from that, not lunging.',
  },
  {
    id: 'mob-pike-fold', name: 'Pike Fold', category: 'mobility', tier: 1,
    requires: [], goal: { type: 'hold', sets: 3, seconds: 45 },
    cue: 'Hinge from the hips with a long spine; bend the knees if needed.',
  },
  {
    id: 'mob-frog-stretch', name: 'Frog Stretch', category: 'mobility', tier: 2,
    requires: ['mob-deep-squat-hold'], goal: { type: 'hold', sets: 3, seconds: 45 },
    cue: 'Knees wide, shins parallel, ease the hips back.',
  },
  {
    id: 'mob-bridge-hold', name: 'Bridge Hold', category: 'mobility', tier: 2,
    requires: ['mob-shoulder-dislocate'], goal: { type: 'hold', sets: 3, seconds: 20 },
    cue: 'Push through the shoulders, not just the lower back.',
  },
  {
    id: 'mob-pancake', name: 'Pancake Stretch', category: 'mobility', tier: 3,
    requires: ['mob-frog-stretch', 'mob-pike-fold'], goal: { type: 'hold', sets: 3, seconds: 60 },
    cue: 'Tilt the pelvis forward; chest leads, not the head.',
  },

  // ----------------------------------------------------------------- Fingers ----
  // Fixed protocol, not the speed rule. Stages and safety text: data/hangboard.js.
  {
    id: 'fing-repeaters-assisted', name: 'Assisted Repeaters', category: 'fingers', tier: 1, xp: 160,
    requires: ['pull-dead-hang'], goal: { type: 'hang', stage: 1 },
    equip: [['hangboard']],
    cue: 'Open hand, feet on a chair taking a lot of the weight.',
  },
  {
    id: 'fing-repeaters-light', name: 'Light-Assist Repeaters', category: 'fingers', tier: 2, xp: 240,
    requires: ['fing-repeaters-assisted'], goal: { type: 'hang', stage: 2 },
    equip: [['hangboard']],
    cue: 'Toes only on the chair now. Still open hand.',
  },
  {
    id: 'fing-repeaters-bodyweight', name: 'Bodyweight Repeaters', category: 'fingers', tier: 3, xp: 350,
    requires: ['fing-repeaters-light'], goal: { type: 'hang', stage: 3 },
    equip: [['hangboard']],
    cue: 'Full bodyweight on the 20 mm edge, open hand, no crimp.',
  },
]
