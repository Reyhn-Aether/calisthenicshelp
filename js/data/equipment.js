// Equipment you can own, per location. Pure data. Skills and lifts reference
// these ids in their `equip` field; anything you haven't toggled on hides what
// needs it. Nothing at the gym is assumed: every item starts off and the user
// toggles what their gym actually has.

export const LOCATIONS = [
  { id: 'home', name: 'Home' },
  { id: 'gym', name: 'Gym' },
]

export const HOME_EQUIPMENT = [
  { id: 'pullup-bar', name: 'Pull-up bar' },
  { id: 'hangboard', name: 'Hangboard' },
  { id: 'rings', name: 'Gymnastic rings' },
  { id: 'bands', name: 'Resistance bands' },
  { id: 'parallettes', name: 'Parallettes' },
  { id: 'dip-bars', name: 'Dip bars or station' },
]

/** Groups for the gym toggle list. */
export const GYM_GROUPS = [
  { id: 'machines', name: 'Machines' },
  { id: 'free', name: 'Free weights and benches' },
  { id: 'cardio', name: 'Cardio' },
]

/** Gym equipment. All off until toggled. */
export const GYM_EQUIPMENT = [
  { id: 'leg-press', name: 'Leg press', group: 'machines' },
  { id: 'chest-press', name: 'Chest press machine', group: 'machines' },
  { id: 'shoulder-press', name: 'Shoulder press machine', group: 'machines' },
  { id: 'lat-pulldown', name: 'Lat pulldown', group: 'machines' },
  { id: 'seated-row', name: 'Seated row machine', group: 'machines' },
  { id: 'cable-station', name: 'Cable station (adjustable pulley)', group: 'machines' },
  { id: 'leg-curl', name: 'Leg curl machine', group: 'machines' },
  { id: 'leg-extension', name: 'Leg extension machine', group: 'machines' },
  { id: 'glute-drive', name: 'Hip thrust / glute machine', group: 'machines' },
  { id: 'back-extension', name: 'Back extension bench (45°)', group: 'machines' },
  { id: 'captains-chair', name: 'Captain’s chair (knee raise station)', group: 'machines' },
  { id: 'dumbbells', name: 'Dumbbells', group: 'free' },
  { id: 'adjustable-bench', name: 'Adjustable bench', group: 'free' },
  { id: 'barbell', name: 'Barbell and plates', group: 'free' },
  { id: 'squat-rack', name: 'Squat rack or power cage', group: 'free' },
  { id: 'bench-press-station', name: 'Bench press station (bench with rack)', group: 'free' },
  { id: 'trap-bar', name: 'Trap (hex) bar', group: 'free' },
  { id: 'ab-wheel', name: 'Ab wheel', group: 'free' },
  { id: 'rower', name: 'Rowing machine', group: 'cardio' },
  { id: 'bike', name: 'Exercise bike', group: 'cardio' },
  { id: 'air-bike', name: 'Air (fan) bike', group: 'cardio' },
  { id: 'sled', name: 'Sled and turf', group: 'cardio' },
]
