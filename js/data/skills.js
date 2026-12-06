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
//   goal     the standard this skill is "mastered" at. Display only in Phase 1;
//            Phase 2's logger checks against it.
//   cue      one short form note, the thing most worth remembering.
//   xp       optional override of the tier's XP value. Use it where tier
//            understates difficulty — a category's first skill that is gated
//            behind another line is nobody's beginner move.

export const CATEGORIES = [
  { id: 'push', name: 'Push', accent: '--accent-push' },
  { id: 'pull', name: 'Pull', accent: '--accent-pull' },
  { id: 'core', name: 'Core', accent: '--accent-core' },
  { id: 'legs', name: 'Legs', accent: '--accent-legs' },
  { id: 'hand-balance', name: 'Hand Balance', accent: '--accent-hand-balance' },
  { id: 'straight-arm', name: 'Straight Arm', accent: '--accent-straight-arm' },
]

// Default XP for mastering a skill, by tier. Deeper skills are worth more, so
// the level curve tracks difficulty rather than node count. A skill's own `xp`
// field overrides this.
export const XP_BY_TIER = { 1: 50, 2: 75, 3: 110, 4: 160, 5: 240, 6: 350, 7: 500 }

// goal shapes:
//   { type: 'reps',  sets, reps }        total reps per set
//   { type: 'each',  sets, reps }        reps per side
//   { type: 'hold',  sets, seconds }     static hold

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
    requires: ['push-incline-pushup'], goal: { type: 'reps', sets: 3, reps: 15 },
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
    cue: 'Depth to upper arms parallel, no deeper at first.',
  },
  {
    id: 'push-ring-dip', name: 'Ring Dip', category: 'push', tier: 5,
    requires: ['push-bar-dip'], goal: { type: 'reps', sets: 3, reps: 8 },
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
    cue: 'Relax into it, but keep shoulders active, not slack.',
  },
  {
    id: 'pull-aussie-row', name: 'Australian Row', category: 'pull', tier: 2,
    requires: ['pull-dead-hang'], goal: { type: 'reps', sets: 3, reps: 15 },
    cue: 'Chest to the bar, body in one line.',
  },
  {
    id: 'pull-scapular-pull', name: 'Scapular Pull', category: 'pull', tier: 2,
    requires: ['pull-dead-hang'], goal: { type: 'reps', sets: 3, reps: 10 },
    cue: 'Arms stay straight — only the shoulder blades move.',
  },
  {
    id: 'pull-negative-pullup', name: 'Negative Pull-up', category: 'pull', tier: 3,
    requires: ['pull-scapular-pull'], goal: { type: 'reps', sets: 3, reps: 5 },
    cue: 'Five slow seconds down, every rep.',
  },
  {
    id: 'pull-pullup', name: 'Pull-up', category: 'pull', tier: 4,
    requires: ['pull-negative-pullup', 'pull-aussie-row'], goal: { type: 'reps', sets: 3, reps: 8 },
    cue: 'Chin over the bar, full hang at the bottom.',
  },
  {
    id: 'pull-wide-pullup', name: 'Wide Pull-up', category: 'pull', tier: 5,
    requires: ['pull-pullup'], goal: { type: 'reps', sets: 3, reps: 8 },
    cue: 'Drive the elbows down, not back.',
  },
  {
    id: 'pull-archer-pullup', name: 'Archer Pull-up', category: 'pull', tier: 5,
    requires: ['pull-pullup'], goal: { type: 'each', sets: 3, reps: 5 },
    cue: 'Pull to one hand; the other arm guides only.',
  },
  {
    id: 'pull-one-arm-negative', name: 'One-Arm Negative', category: 'pull', tier: 6,
    requires: ['pull-archer-pullup'], goal: { type: 'each', sets: 3, reps: 3 },
    cue: 'Control the whole way; stop the set when it drops.',
  },
  {
    id: 'pull-one-arm-pullup', name: 'One-Arm Pull-up', category: 'pull', tier: 7,
    requires: ['pull-one-arm-negative'], goal: { type: 'each', sets: 2, reps: 1 },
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
    cue: 'Go slowly into the stretch — this builds the shoulders for levers.',
  },
  {
    id: 'sa-tuck-back-lever', name: 'Tuck Back Lever', category: 'straight-arm', tier: 3,
    requires: ['sa-skin-the-cat'], goal: { type: 'hold', sets: 3, seconds: 20 },
    cue: 'Arms straight. Protract and keep the elbows locked.',
  },
  {
    id: 'sa-tuck-front-lever', name: 'Tuck Front Lever', category: 'straight-arm', tier: 3,
    requires: ['pull-pullup', 'core-hollow-hold'], goal: { type: 'hold', sets: 3, seconds: 20 },
    cue: 'Pull the bar towards your hips with straight arms.',
  },
  {
    id: 'sa-adv-tuck-back-lever', name: 'Adv. Tuck Back Lever', category: 'straight-arm', tier: 4,
    requires: ['sa-tuck-back-lever'], goal: { type: 'hold', sets: 3, seconds: 15 },
    cue: 'Open the hips, keep the knees tucked.',
  },
  {
    id: 'sa-adv-tuck-front-lever', name: 'Adv. Tuck Front Lever', category: 'straight-arm', tier: 4,
    requires: ['sa-tuck-front-lever'], goal: { type: 'hold', sets: 3, seconds: 15 },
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
    cue: 'Straddle first, then close the legs over months.',
  },
  {
    id: 'sa-straddle-front-lever', name: 'Straddle Front Lever', category: 'straight-arm', tier: 5,
    requires: ['sa-adv-tuck-front-lever'], goal: { type: 'hold', sets: 3, seconds: 10 },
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
]
