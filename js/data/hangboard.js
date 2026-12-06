// Hangboard protocol. Pure data, written for this app. Deliberately
// conservative: finger tissue adapts far slower than muscle, so stages advance
// on time and consistency, never on speed or how strong a session felt.
// Advancement and frequency limits live in js/rules.js.

export const FINGER_SAFETY = [
  'Finger pulleys (the bands that hold the tendons to the bone, A2 and A4 are the usual casualties) and tendons adapt over months, much more slowly than muscle. Feeling strong is not the same as being ready for more load.',
  'Always use an open hand (fingers relaxed, not curled over the edge). Never full crimp on a hangboard.',
  'Warm up first: easy pulling, wrist and forearm circles, then a few very light hangs with most of your weight on your feet.',
  'Stop the session at any sharp, popping or localised pain in a finger, and log it as pain. A pain flag drops you back one stage and pauses finger work for a week. If pain persists, see a physio before training fingers again.',
  'Not on consecutive days, not on a hard climbing day, and never to failure.',
]

/** Shared session shape: repeaters, 7 s on / 3 s off. */
export const REPEATER = {
  hangSeconds: 7,
  restSeconds: 3,
  hangsPerSet: 6,
  sets: 3,
  restBetweenSetsSeconds: 180,
}

/** Stages, matched to skills by `goal.stage`. */
export const STAGES = [
  {
    stage: 1,
    edge: '20–25 mm edge or larger',
    grip: 'Open hand',
    load: 'Feet on a chair in front of you, taking roughly half your weight. Adjust so every hang feels comfortable, not hard.',
  },
  {
    stage: 2,
    edge: '20–25 mm edge',
    grip: 'Open hand',
    load: 'Toes lightly on the chair, taking only a little weight. Use it to keep every hang smooth.',
  },
  {
    stage: 3,
    edge: '20 mm edge',
    grip: 'Open hand',
    load: 'Full bodyweight. Beyond this stage, progress is not automated: change one variable at a time, slowly, and only after months of consistent training.',
  },
]
