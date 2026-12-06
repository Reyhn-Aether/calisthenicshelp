// Equipment you can own, per location. Pure data. Skills reference these ids
// in their `equip` field; anything you haven't toggled on hides the skills
// that need it. The gym profile is filled in Phase 2b.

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
