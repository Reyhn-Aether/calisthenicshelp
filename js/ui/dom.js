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
    case 'hang': return `${entry.pain ? 'Stopped: finger pain' : entry.completed ? 'Protocol done' : 'Not finished'}${rating}`
    default: return entry.mode
  }
}

/** "Sat 5 Dec" for a day key. */
export function shortDay(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
}
