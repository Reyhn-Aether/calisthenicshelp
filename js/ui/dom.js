// Small DOM and formatting helpers shared by the views. No state access.

/** Build an element with class names, text and attributes. */
export function el(tag, { className, text, attrs, children } = {}) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text != null) node.textContent = text
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value === false || value == null) continue
      node.setAttribute(key, value === true ? '' : String(value))
    }
  }
  if (children) for (const child of children.flat()) if (child) node.append(child)
  return node
}

/** A button wired to the shell's click router via data-action. */
export function button(label, action, { className = 'btn', data = {}, attrs = {}, disabled = false } = {}) {
  const dataAttrs = Object.fromEntries(Object.entries(data).map(([k, v]) => [`data-${k}`, v]))
  return el('button', {
    className,
    text: label,
    attrs: { type: 'button', 'data-action': action, disabled, ...dataAttrs, ...attrs },
  })
}

/** Seconds as m:ss (or h:mm:ss). */
export function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds ?? 0))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}

/** A skill's standard, as one short line. */
export function formatGoal(goal) {
  if (!goal) return ''
  if (goal.type === 'hang') return `Hangboard protocol, stage ${goal.stage}`
  if (goal.type === 'hold' && goal.side === 'each') return `${goal.sets} × ${goal.seconds}s hold each side`
  if (goal.type === 'hold') return `${goal.sets} × ${goal.seconds}s hold`
  if (goal.type === 'each') return `${goal.sets} × ${goal.reps} each side`
  return `${goal.sets} × ${goal.reps} reps`
}

/** A prescription (progression.prescription) as one short line. */
export function formatRx(rx) {
  if (!rx) return ''
  if (rx.mode === 'hang') return `Stage ${rx.stage}: 3 sets of 6 × (7s hang / 3s rest)`
  if (rx.mode === 'hold') return `${rx.sets} × ${rx.seconds}s hold${rx.side === 'each' ? ' each side' : ''}`
  return `${rx.sets} × ${rx.reps}${rx.side === 'each' ? ' each side' : ' reps'}`
}

/** The speed-rule line under a timed prescription. */
export function formatTarget(rx) {
  if (!rx || rx.mode !== 'timed') return ''
  if (rx.calibrating) {
    const n = rx.calibrationLeft
    return `Setting your baseline: ${n} more timed ${n === 1 ? 'attempt' : 'attempts'}`
  }
  const ramp = rx.goalReps && rx.reps < rx.goalReps ? ` · building to ${rx.goalReps}` : ''
  return `Target ≤ ${formatDuration(rx.target)} (baseline ${formatDuration(rx.baseline)})${ramp}`
}

/** One logged entry, summarised for history lists. */
export function formatEntry(entry) {
  const rating = entry.rating ? ` · ${entry.rating}` : ''
  switch (entry.mode) {
    case 'test': return entry.passed ? 'Placement test passed' : 'Placement test not passed'
    case 'timed': return `${entry.completed ? formatDuration(entry.durationSec) : 'Not finished'}${entry.rx?.reps ? ` · ${entry.rx.sets ?? ''}×${entry.rx.reps}` : ''}${rating}`
    case 'reps': return `${entry.completed ? 'Done' : 'Not finished'}${rating}`
    case 'hold': return `${(entry.holds ?? []).map((s) => `${s}s`).join(' / ') || 'No sets'}${rating}`
    case 'lift': case 'cardio': return formatGymEntry(entry)
    case 'hang': return `${entry.pain ? 'Stopped: finger pain' : entry.completed ? 'Protocol done' : 'Not finished'}${rating}`
    default: return entry.mode
  }
}

/** "Sat 5 Dec" for a day key. */
export function shortDay(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
}

// ------------------------------------------------------------------- gym ----

/** "20 lb", "20 lb each", "bodyweight". */
export function formatLoad(weight, unit, perHand = false) {
  if (weight === null || weight === undefined) return 'bodyweight'
  if (weight === 0) return 'bodyweight'
  const rounded = Math.round(weight * 10) / 10
  return `${rounded} ${unit}${perHand ? ' each' : ''}`
}

/** A lift's rep range for its sets: "3 × 8–12", "3 × 30–45 s each side". */
export function formatRange(rx) {
  const unit = rx.repUnit === 'sec' ? ' s' : ''
  return `${rx.sets} × ${rx.reps[0]}–${rx.reps[1]}${unit}${rx.side === 'each' ? ' each side' : ''}`
}

const ACTION_TEXT = {
  start: 'First time: start light and learn the movement.',
  'add-weight': 'You hit the top of the range: weight goes up.',
  'add-reps': 'Same weight: beat last time by a rep.',
  reduce: 'Stalled, so lighter for now: build back up.',
  top: 'Top of the range: keep every rep clean.',
  deload: 'Deload week: two easy sets, lighter weight.',
}

/** A gym prescription (lifting.liftRx) as one short line. */
export function formatLiftRx(rx) {
  if (!rx) return ''
  if (rx.kind === 'cardio') return `${rx.rounds} × ${rx.workSec} s hard / ${rx.restSec} s easy`
  return `${formatRange(rx)} · ${formatLoad(rx.weight, rx.unit, rx.perHand)}`
}

/** Why the prescription is what it is, plus the reps to aim for. */
export function formatLiftNote(rx) {
  if (!rx || rx.kind === 'cardio') return rx?.deload ? 'Deload week: fewer rounds, easy pace.' : ''
  const aim = rx.action === 'add-reps' ? ` Aim: ${rx.aim.join(' · ')}.` : ''
  return `${ACTION_TEXT[rx.action] ?? ''}${aim}`
}

/** One logged lift or finisher entry. */
export function formatGymEntry(entry) {
  const rating = entry.rating ? ` · ${entry.rating}` : ''
  if (entry.mode === 'cardio') {
    return `${entry.completed ? 'Done' : 'Not finished'}: ${entry.rounds ?? '?'} × ${entry.workSec ?? '?'}/${entry.restSec ?? '?'} s${rating}`
  }
  const load = entry.weight === null || entry.weight === undefined ? 'bodyweight' : `${entry.weight} ${entry.unit}`
  return `${load} · ${(entry.reps ?? []).join(', ') || 'no sets'}${rating}`
}
