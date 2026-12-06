// The registry of trackers. Each owns one top-level section of state and
// exports { KEY, defaults(today), load(rootRaw, fromVersion, today) }.
// Adding a tracker (food, later) means adding it here; storage.js composes
// whatever is listed and never needs to know a section's shape.

import * as body from './body.js'
import * as training from './training.js'

export const TRACKERS = [training, body]
