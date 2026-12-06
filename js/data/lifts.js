// Gym lifts and finishers. Pure data: no logic. Lifts are not skills — they
// stay out of the tree and progress by double progression (js/lifting.js).
//
// A lift:
//   id        stable, kebab-case. Never reuse or rename — logged entries use it.
//   name      display name.
//   kind      'lift' (sets × reps × one weight) or 'cardio' (interval finisher).
//   pattern   what it trains, for the Lifts list: squat, hinge, hip, push,
//             pull, legs, core, stamina.
//   equip     alternatives, as for skills: [['seated-row'], ['cable-station']].
//             Ids come from GYM_EQUIPMENT.
//   sets      working sets.
//   reps      [bottom, top] of the rep range for double progression.
//   repUnit   optional 'sec': the "reps" are seconds per set (carries).
//   side      optional 'each': reps (or seconds) are per side.
//   start     starting weight per unit, deliberately light; null = bodyweight
//             with no load to add (it holds at the top of the range).
//             0 = bodyweight, with load added later (hold a plate).
//   increment weight added per unit when the top of the range is reached.
//   perHand   the weight is per dumbbell.
//   assisted  the weight is assistance: less is progress.
//   rest      rest role, a key of REST_SECONDS: main, accessory or core.
//   xp        per-entry XP base and the one-time unlock bonus.
//   cue       one short form note.
//
// Step-by-step form and common mistakes live in data/gym-howto.js.

const MACHINE = 15
const DUMBBELL = 20
const BARBELL = 30
const CORE = 10
const STAMINA = 15

const MAIN = [6, 10]
const COMPOUND = [8, 12]
const ISOLATION = [10, 15]

export const LIFTS = [
  // ---------------------------------------------------------------- squat --
  {
    id: 'leg-press', name: 'Leg press', kind: 'lift', pattern: 'squat',
    equip: [['leg-press']], sets: 3, reps: MAIN,
    start: { lb: 90, kg: 40 }, increment: { lb: 10, kg: 5 }, rest: 'main', xp: MACHINE,
    cue: 'Lower until your hips want to curl off the pad, then stop there.',
  },
  {
    id: 'goblet-squat', name: 'Goblet squat', kind: 'lift', pattern: 'squat',
    equip: [['dumbbells']], sets: 3, reps: MAIN,
    start: { lb: 20, kg: 8 }, increment: { lb: 5, kg: 2 }, rest: 'main', xp: DUMBBELL,
    cue: 'Elbows inside the knees at the bottom; chest stays proud.',
  },
  {
    id: 'back-squat', name: 'Barbell back squat', kind: 'lift', pattern: 'squat',
    equip: [['barbell', 'squat-rack']], sets: 3, reps: MAIN,
    start: { lb: 45, kg: 20 }, increment: { lb: 5, kg: 2.5 }, rest: 'main', xp: BARBELL,
    cue: 'Set the safety pins first. Big breath, brace, then sit down between your heels.',
  },
  // ---------------------------------------------------------------- hinge --
  {
    id: 'back-extension', name: 'Back extension (45°)', kind: 'lift', pattern: 'hinge',
    equip: [['back-extension']], sets: 3, reps: ISOLATION,
    start: { lb: 0, kg: 0 }, increment: { lb: 5, kg: 2.5 }, rest: 'accessory', xp: MACHINE,
    cue: 'Hinge at the hips over the pad; stop when your body is a straight line.',
  },
  {
    id: 'db-rdl', name: 'Dumbbell Romanian deadlift', kind: 'lift', pattern: 'hinge',
    equip: [['dumbbells']], sets: 3, reps: COMPOUND, perHand: true,
    start: { lb: 20, kg: 8 }, increment: { lb: 5, kg: 2 }, rest: 'main', xp: DUMBBELL,
    cue: 'Push the hips back and slide the weights down your thighs; stop at a hamstring stretch.',
  },
  {
    id: 'trap-bar-deadlift', name: 'Trap bar deadlift', kind: 'lift', pattern: 'hinge',
    equip: [['trap-bar']], sets: 3, reps: MAIN,
    start: { lb: 65, kg: 30 }, increment: { lb: 10, kg: 5 }, rest: 'main', xp: BARBELL,
    cue: 'Stand in the middle, grip, brace, then push the floor away.',
  },
  {
    id: 'barbell-deadlift', name: 'Barbell deadlift', kind: 'lift', pattern: 'hinge',
    equip: [['barbell']], sets: 3, reps: MAIN,
    start: { lb: 95, kg: 40 }, increment: { lb: 10, kg: 5 }, rest: 'main', xp: BARBELL,
    cue: 'Bar over mid-foot, shins to the bar, pull the slack out before it leaves the floor.',
  },
  // ------------------------------------------------------------------ hip --
  {
    id: 'glute-drive', name: 'Hip thrust machine', kind: 'lift', pattern: 'hip',
    equip: [['glute-drive']], sets: 3, reps: MAIN,
    start: { lb: 45, kg: 20 }, increment: { lb: 10, kg: 5 }, rest: 'main', xp: MACHINE,
    cue: 'Chin tucked, ribs down; finish with a hard squeeze, not an arched back.',
  },
  {
    id: 'db-hip-thrust', name: 'Dumbbell hip thrust', kind: 'lift', pattern: 'hip',
    equip: [['dumbbells', 'adjustable-bench']], sets: 3, reps: COMPOUND,
    start: { lb: 25, kg: 10 }, increment: { lb: 5, kg: 2 }, rest: 'main', xp: DUMBBELL,
    cue: 'Shoulder blades on the bench edge, shins vertical at the top.',
  },
  {
    id: 'barbell-hip-thrust', name: 'Barbell hip thrust', kind: 'lift', pattern: 'hip',
    equip: [['barbell', 'adjustable-bench']], sets: 3, reps: MAIN,
    start: { lb: 65, kg: 30 }, increment: { lb: 10, kg: 5 }, rest: 'main', xp: BARBELL,
    cue: 'Pad the bar. Drive through the heels and lock out with the glutes.',
  },
  // ----------------------------------------------------------------- push --
  {
    id: 'chest-press', name: 'Chest press machine', kind: 'lift', pattern: 'push',
    equip: [['chest-press']], sets: 3, reps: COMPOUND,
    start: { lb: 40, kg: 20 }, increment: { lb: 5, kg: 2.5 }, rest: 'accessory', xp: MACHINE,
    cue: 'Handles level with mid-chest; shoulder blades stay pinned to the pad.',
  },
  {
    id: 'db-bench-press', name: 'Dumbbell bench press', kind: 'lift', pattern: 'push',
    equip: [['dumbbells', 'adjustable-bench']], sets: 3, reps: COMPOUND, perHand: true,
    start: { lb: 20, kg: 8 }, increment: { lb: 5, kg: 2 }, rest: 'accessory', xp: DUMBBELL,
    cue: 'Lower to the sides of your chest with forearms vertical.',
  },
  {
    id: 'barbell-bench-press', name: 'Barbell bench press', kind: 'lift', pattern: 'push',
    equip: [['barbell', 'bench-press-station']], sets: 3, reps: MAIN,
    start: { lb: 45, kg: 20 }, increment: { lb: 5, kg: 2.5 }, rest: 'main', xp: BARBELL,
    cue: 'Use safeties or a spotter. Touch low on the chest, press back over the shoulders.',
  },
  {
    id: 'shoulder-press-machine', name: 'Shoulder press machine', kind: 'lift', pattern: 'push',
    equip: [['shoulder-press']], sets: 3, reps: COMPOUND,
    start: { lb: 30, kg: 15 }, increment: { lb: 5, kg: 2.5 }, rest: 'accessory', xp: MACHINE,
    cue: 'Handles start at chin height; press without shrugging.',
  },
  {
    id: 'db-shoulder-press', name: 'Seated dumbbell shoulder press', kind: 'lift', pattern: 'push',
    equip: [['dumbbells', 'adjustable-bench']], sets: 3, reps: COMPOUND, perHand: true,
    start: { lb: 15, kg: 6 }, increment: { lb: 5, kg: 2 }, rest: 'accessory', xp: DUMBBELL,
    cue: 'Back against the upright bench; press up and slightly in.',
  },
  {
    id: 'barbell-ohp', name: 'Standing overhead press', kind: 'lift', pattern: 'push',
    equip: [['barbell', 'squat-rack']], sets: 3, reps: MAIN,
    start: { lb: 45, kg: 20 }, increment: { lb: 5, kg: 2.5 }, rest: 'main', xp: BARBELL,
    cue: 'Squeeze glutes, move the head back, press, then bring the head through.',
  },
  {
    id: 'incline-db-press', name: 'Incline dumbbell press', kind: 'lift', pattern: 'push',
    equip: [['dumbbells', 'adjustable-bench']], sets: 3, reps: COMPOUND, perHand: true,
    start: { lb: 15, kg: 6 }, increment: { lb: 5, kg: 2 }, rest: 'accessory', xp: DUMBBELL,
    cue: 'Bench at a low incline; lower to the upper chest.',
  },
  // ----------------------------------------------------------------- pull --
  {
    id: 'seated-cable-row', name: 'Seated row', kind: 'lift', pattern: 'pull',
    equip: [['seated-row'], ['cable-station']], sets: 3, reps: COMPOUND,
    start: { lb: 50, kg: 22.5 }, increment: { lb: 5, kg: 2.5 }, rest: 'accessory', xp: MACHINE,
    cue: 'Sit tall; pull elbows past your ribs without leaning back.',
  },
  {
    id: 'lat-pulldown', name: 'Lat pulldown', kind: 'lift', pattern: 'pull',
    equip: [['lat-pulldown'], ['cable-station']], sets: 3, reps: COMPOUND,
    start: { lb: 50, kg: 22.5 }, increment: { lb: 5, kg: 2.5 }, rest: 'accessory', xp: MACHINE,
    cue: 'Pull the bar to your upper chest, elbows down and slightly back.',
  },
  {
    id: 'one-arm-db-row', name: 'One-arm dumbbell row', kind: 'lift', pattern: 'pull',
    equip: [['dumbbells', 'adjustable-bench']], sets: 3, reps: COMPOUND, side: 'each',
    start: { lb: 25, kg: 10 }, increment: { lb: 5, kg: 2 }, rest: 'accessory', xp: DUMBBELL,
    cue: 'Brace on the bench; row towards the hip, not the armpit.',
  },
  {
    id: 'barbell-row', name: 'Barbell row', kind: 'lift', pattern: 'pull',
    equip: [['barbell']], sets: 3, reps: COMPOUND,
    start: { lb: 65, kg: 30 }, increment: { lb: 5, kg: 2.5 }, rest: 'accessory', xp: BARBELL,
    cue: 'Torso fixed at about 45°; pull to the lower ribs without heaving.',
  },
  // ----------------------------------------------------------------- legs --
  {
    id: 'leg-curl', name: 'Leg curl', kind: 'lift', pattern: 'legs',
    equip: [['leg-curl']], sets: 3, reps: ISOLATION,
    start: { lb: 40, kg: 20 }, increment: { lb: 5, kg: 2.5 }, rest: 'accessory', xp: MACHINE,
    cue: 'Line the knee up with the machine’s pivot; lower slowly.',
  },
  {
    id: 'leg-extension', name: 'Leg extension', kind: 'lift', pattern: 'legs',
    equip: [['leg-extension']], sets: 3, reps: ISOLATION,
    start: { lb: 40, kg: 20 }, increment: { lb: 5, kg: 2.5 }, rest: 'accessory', xp: MACHINE,
    cue: 'Knee at the pivot; pause at the top, lower under control.',
  },
  {
    id: 'db-split-squat', name: 'Dumbbell split squat', kind: 'lift', pattern: 'legs',
    equip: [['dumbbells']], sets: 3, reps: COMPOUND, side: 'each', perHand: true,
    start: { lb: 15, kg: 6 }, increment: { lb: 5, kg: 2 }, rest: 'accessory', xp: DUMBBELL,
    cue: 'Long stance; drop the back knee straight down.',
  },
  {
    id: 'db-walking-lunge', name: 'Dumbbell walking lunge', kind: 'lift', pattern: 'legs',
    equip: [['dumbbells']], sets: 3, reps: COMPOUND, side: 'each', perHand: true,
    start: { lb: 15, kg: 6 }, increment: { lb: 5, kg: 2 }, rest: 'accessory', xp: DUMBBELL,
    cue: 'Step long enough that the front shin stays near vertical.',
  },
  {
    id: 'db-bulgarian-split-squat', name: 'Bulgarian split squat', kind: 'lift', pattern: 'legs',
    equip: [['dumbbells', 'adjustable-bench']], sets: 3, reps: COMPOUND, side: 'each', perHand: true,
    start: { lb: 10, kg: 4 }, increment: { lb: 5, kg: 2 }, rest: 'accessory', xp: DUMBBELL,
    cue: 'Rear foot laces-down on the bench; most of the weight on the front leg.',
  },
  // ----------------------------------------------------------------- core --
  {
    id: 'pallof-press', name: 'Pallof press', kind: 'lift', pattern: 'core',
    equip: [['cable-station']], sets: 3, reps: ISOLATION, side: 'each',
    start: { lb: 15, kg: 7.5 }, increment: { lb: 5, kg: 2.5 }, rest: 'core', xp: CORE,
    cue: 'Press straight out and resist the twist; hips stay square.',
  },
  {
    id: 'cable-crunch', name: 'Kneeling cable crunch', kind: 'lift', pattern: 'core',
    equip: [['cable-station']], sets: 3, reps: ISOLATION,
    start: { lb: 40, kg: 20 }, increment: { lb: 5, kg: 2.5 }, rest: 'core', xp: CORE,
    cue: 'Curl the ribs towards the hips; the hips stay still.',
  },
  {
    id: 'hanging-knee-raise', name: 'Hanging knee raise (captain’s chair)', kind: 'lift', pattern: 'core',
    equip: [['captains-chair']], sets: 3, reps: ISOLATION,
    start: null, increment: null, rest: 'core', xp: CORE,
    cue: 'Tilt the pelvis up at the top; no swinging.',
  },
  {
    id: 'hanging-leg-raise', name: 'Straight-leg raise (captain’s chair)', kind: 'lift', pattern: 'core',
    equip: [['captains-chair']], sets: 3, reps: COMPOUND,
    start: null, increment: null, rest: 'core', xp: CORE,
    cue: 'Legs straight, raise to hip height or higher, lower slowly.',
  },
  {
    id: 'suitcase-carry', name: 'Suitcase carry', kind: 'lift', pattern: 'core',
    equip: [['dumbbells']], sets: 3, reps: [30, 45], repUnit: 'sec', side: 'each',
    start: { lb: 30, kg: 12 }, increment: { lb: 5, kg: 2 }, rest: 'core', xp: CORE,
    cue: 'One heavy dumbbell; walk tall without leaning towards it.',
  },
  {
    id: 'ab-wheel-rollout', name: 'Kneeling ab-wheel rollout', kind: 'lift', pattern: 'core',
    equip: [['ab-wheel']], sets: 3, reps: [6, 12],
    start: null, increment: null, rest: 'core', xp: CORE,
    cue: 'Ribs down, hips forward; roll only as far as you can without the back sagging.',
  },
  // -------------------------------------------------------------- stamina --
  {
    id: 'rower-intervals', name: 'Rower intervals', kind: 'cardio', pattern: 'stamina',
    equip: [['rower']], rest: 'core', xp: STAMINA,
    cue: 'Legs, then body, then arms; reverse on the way back.',
  },
  {
    id: 'bike-intervals', name: 'Bike intervals', kind: 'cardio', pattern: 'stamina',
    equip: [['bike'], ['air-bike']], rest: 'core', xp: STAMINA,
    cue: 'Seat at hip height; spin hard on the work, easy on the rest.',
  },
  {
    id: 'sled-push', name: 'Sled push intervals', kind: 'cardio', pattern: 'stamina',
    equip: [['sled']], rest: 'core', xp: STAMINA,
    cue: 'Arms long, body at 45°, short fast steps.',
  },
]

export const LIFT_BY_ID = new Map(LIFTS.map((lift) => [lift.id, lift]))
