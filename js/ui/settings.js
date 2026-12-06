// More: equipment, the rotation editor, units, backup and reset.

import { HOME_EQUIPMENT } from '../data/equipment.js'
import { LINES } from '../data/lines.js'
import { LINE_BY_ID } from '../plan.js'
import { SKILL_BY_ID } from '../tree.js'
import { newId, importState, resetAll, setEquipment, setPlan } from '../state.js'
import { loadBackup, preMigrationCopies } from '../storage.js'
import { buildExport, parseImport } from '../transfer.js'
import { button, el } from './dom.js'

const LOC = 'home'

function equipmentCard(ctx) {
  const owned = ctx.training.equipment[LOC] ?? {}
  return el('section', { className: 'card', children: [
    el('h2', { text: 'Home equipment' }),
    el('p', { className: 'muted', text: 'Exercises that need something you don’t own stay hidden.' }),
    el('ul', { className: 'toggles', children: HOME_EQUIPMENT.map((item) => {
      const on = owned[item.id] === true
      return el('li', { children: [button(item.name, 'equip', {
        className: 'toggle' + (on ? ' toggle--on' : ''),
        data: { id: item.id },
        attrs: { role: 'switch', 'aria-checked': String(on) },
      })] })
    }) }),
    el('p', { className: 'muted', text: 'Gym equipment toggles arrive with the gym screens in the next update.' }),
  ] })
}

function lineSelect(slot, dayId, index) {
  return el('select', {
    className: 'select',
    attrs: { 'data-change': 'slot-line', 'data-day': dayId, 'data-slot': index, 'aria-label': `Slot ${index + 1} line` },
    children: [
      ...(LINE_BY_ID.has(slot.line) ? [] : [el('option', { text: 'Unknown line', attrs: { value: slot.line, selected: true } })]),
      ...LINES.map((line) => el('option', { text: line.name, attrs: { value: line.id, selected: line.id === slot.line } })),
    ],
  })
}

function pinSelect(slot, dayId, index) {
  const line = LINE_BY_ID.get(slot.line)
  const ids = (line?.skills ?? []).map((item) => (typeof item === 'string' ? item : item.id))
  return el('select', {
    className: 'select select--small',
    attrs: { 'data-change': 'slot-pin', 'data-day': dayId, 'data-slot': index, 'aria-label': `Slot ${index + 1} exercise` },
    children: [
      el('option', { text: 'Auto (progression)', attrs: { value: '', selected: !slot.pin } }),
      ...ids.map((id) => el('option', { text: `Always: ${pinName(id)}`, attrs: { value: id, selected: slot.pin === id } })),
    ],
  })
}

function pinName(id) {
  return SKILL_BY_ID.get(id)?.name ?? id
}

function rotationCard(ctx) {
  const plan = ctx.training.plans[LOC]
  return el('section', { className: 'card', children: [
    el('h2', { text: 'Home rotation' }),
    el('p', { className: 'muted', text: 'Days run in order, whatever the weekday. Each slot trains the next step of a progression line.' }),
    el('div', { className: 'stepper', children: [
      el('span', { className: 'stepper__label', text: 'Sessions per week' }),
      button('−', 'per-week', { className: 'btn btn--icon', data: { delta: -1 }, attrs: { 'aria-label': 'Fewer sessions' }, disabled: plan.perWeek <= 0 }),
      el('strong', { className: 'stepper__value', text: String(plan.perWeek) }),
      button('+', 'per-week', { className: 'btn btn--icon', data: { delta: 1 }, attrs: { 'aria-label': 'More sessions' }, disabled: plan.perWeek >= 14 }),
    ] }),
    el('ol', { className: 'days', children: plan.days.map((day, d) => el('li', { className: 'dayedit', children: [
      el('div', { className: 'dayedit__head', children: [
        el('input', { className: 'input', attrs: { value: day.name, 'data-change': 'day-name', 'data-day': day.id, 'aria-label': `Day ${d + 1} name`, maxlength: 40 } }),
        button('↑︎', 'day-move', { className: 'btn btn--icon', data: { day: day.id, delta: -1 }, attrs: { 'aria-label': 'Move day up' }, disabled: d === 0 }),
        button('↓︎', 'day-move', { className: 'btn btn--icon', data: { day: day.id, delta: 1 }, attrs: { 'aria-label': 'Move day down' }, disabled: d === plan.days.length - 1 }),
        button('✕', 'day-remove', { className: 'btn btn--icon', data: { day: day.id }, attrs: { 'aria-label': `Remove ${day.name}` } }),
      ] }),
      el('ol', { className: 'slotedit', children: day.slots.map((slot, i) => el('li', { children: [
        lineSelect(slot, day.id, i),
        pinSelect(slot, day.id, i),
        button('✕', 'slot-remove', { className: 'btn btn--icon', data: { day: day.id, slot: i }, attrs: { 'aria-label': `Remove slot ${i + 1}` } }),
      ] })) }),
      button('Add slot', 'slot-add', { className: 'btn btn--quiet', data: { day: day.id } }),
    ] })) }),
    button('Add day', 'day-add', { className: 'btn btn--block' }),
  ] })
}

function unitsCard(ctx) {
  const units = ctx.state.settings.units
  return el('section', { className: 'card', children: [
    el('h2', { text: 'Weight units' }),
    el('p', { className: 'muted', text: 'Used for gym lifts and body weight.' }),
    el('div', { className: 'seg', children: ['lb', 'kg'].map((u) => button(u, 'units', {
      className: 'seg__btn' + (u === units ? ' seg__btn--on' : ''),
      data: { units: u },
      attrs: { 'aria-pressed': String(u === units) },
    })) }),
  ] })
}

function backupCard(view) {
  const pending = view.importPending
  return el('section', { className: 'card', children: [
    el('h2', { text: 'Backup' }),
    el('p', { className: 'muted', text: 'Your data lives only on this phone. Export a file now and then, and to move to a new phone.' }),
    button('Export backup file', 'export', { className: 'btn btn--block' }),
    el('label', { className: 'btn btn--block filebtn', children: [
      el('span', { text: 'Import backup file' }),
      el('input', { attrs: { type: 'file', accept: 'application/json,.json', 'data-change': 'import-file', class: 'visually-hidden' } }),
    ] }),
    pending ? el('div', { className: 'confirm', children: [
      el('p', { text: `This file has ${pending.summary.sessions} sessions${pending.summary.firstDay ? ` (${pending.summary.firstDay} to ${pending.summary.lastDay})` : ''}. Importing replaces everything on this phone; the current data is kept as a one-step undo.` }),
      el('div', { className: 'row', children: [
        button('Replace my data', 'import-confirm', { className: 'btn btn--danger' }),
        button('Cancel', 'import-cancel', { className: 'btn btn--quiet' }),
      ] }),
    ] }) : null,
    loadBackup() ? button('Undo last import', 'import-undo', { className: 'btn btn--quiet btn--block' }) : null,
    ...preMigrationCopies().map((copy) => el('div', { className: 'premig', children: [
      el('p', { className: 'muted', text: `Your data from before the upgrade from version ${copy.version} is kept untouched on this phone.` }),
      button(`Download version ${copy.version} data`, 'download-original', { className: 'btn btn--quiet btn--block', data: { version: copy.version } }),
    ] })),
  ] })
}

function dangerCard() {
  return el('section', { className: 'card', children: [
    el('h2', { text: 'Reset' }),
    el('p', { className: 'muted', text: 'Deletes your log, rotation and equipment on this phone. Export first if in doubt.' }),
    button('Reset all data', 'reset', { className: 'btn btn--danger btn--block' }),
  ] })
}

export function render(ctx, view) {
  return el('div', { className: 'view', children: [
    equipmentCard(ctx), rotationCard(ctx), unitsCard(ctx), backupCard(view), dangerCard(),
    el('p', { className: 'footnote', text: `Data stays on this device. Nothing is sent anywhere.` }),
  ] })
}

// ---------------------------------------------------------------- editing ----

function editPlan(ctx, update) {
  const plan = ctx().training.plans[LOC]
  setPlan(LOC, update(structuredClone(plan)))
}

function findDay(plan, id) {
  return plan.days.find((d) => d.id === id)
}

function download(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = el('a', { attrs: { href: url, download: filename } })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const actions = {
  equip(target, { ctx }) {
    const id = target.dataset.id
    setEquipment(LOC, id, ctx().training.equipment[LOC]?.[id] !== true)
  },
  'per-week'(target, { ctx }) {
    editPlan(ctx, (plan) => ({ ...plan, perWeek: Math.min(14, Math.max(0, plan.perWeek + Number(target.dataset.delta))) }))
  },
  'day-add'(target, { ctx }) {
    editPlan(ctx, (plan) => ({ ...plan, days: [...plan.days, { id: newId('d'), name: `Day ${plan.days.length + 1}`, slots: [{ line: 'pull-horizontal', pin: null }] }] }))
  },
  'day-remove'(target, { ctx }) {
    const day = findDay(ctx().training.plans[LOC], target.dataset.day)
    if (!day || !window.confirm(`Remove “${day.name}” from the rotation? Past sessions stay in your log.`)) return
    editPlan(ctx, (plan) => ({ ...plan, days: plan.days.filter((d) => d.id !== day.id) }))
  },
  'day-move'(target, { ctx }) {
    editPlan(ctx, (plan) => {
      const i = plan.days.findIndex((d) => d.id === target.dataset.day)
      const j = i + Number(target.dataset.delta)
      if (i < 0 || j < 0 || j >= plan.days.length) return plan
      const days = [...plan.days]
      ;[days[i], days[j]] = [days[j], days[i]]
      return { ...plan, days }
    })
  },
  'slot-add'(target, { ctx }) {
    editPlan(ctx, (plan) => {
      findDay(plan, target.dataset.day)?.slots.push({ line: 'mobility', pin: null })
      return plan
    })
  },
  'slot-remove'(target, { ctx }) {
    editPlan(ctx, (plan) => {
      findDay(plan, target.dataset.day)?.slots.splice(Number(target.dataset.slot), 1)
      return plan
    })
  },
  units(target, { setSetting }) {
    setSetting('units', target.dataset.units)
  },
  'download-original'(target, { today, toast }) {
    const copy = preMigrationCopies().find((c) => String(c.version) === target.dataset.version)
    if (!copy) return
    download(`calisthenicshelp-backup-original-v${copy.version}-${today()}.json`, copy.raw)
    toast('Original data downloaded')
  },
  export(target, { ctx, today, toast }) {
    const file = buildExport(ctx().state, today())
    download(file.filename, file.text)
    toast('Backup downloaded')
  },
  'import-confirm'(target, { view, setView, toast }) {
    const pending = view().importPending
    if (!pending) return
    importState(pending.state)
    setView({ importPending: null })
    toast('Backup imported')
  },
  'import-cancel'(target, { setView }) { setView({ importPending: null }) },
  'import-undo'(target, { toast }) {
    const backup = loadBackup()
    if (!backup || !window.confirm('Put back the data that the last import replaced?')) return
    importState(backup)
    toast('Import undone')
  },
  reset(target, { setView, toast, today }) {
    if (!window.confirm('Reset all training data, including your log? This cannot be undone.')) return
    resetAll(today())
    setView({ tab: 'home' })
    toast('All data reset')
  },
}

export const changes = {
  'day-name'(target, { ctx }) {
    const name = target.value.trim() || 'Day'
    editPlan(ctx, (plan) => {
      const day = findDay(plan, target.dataset.day)
      if (day) day.name = name
      return plan
    })
  },
  'slot-line'(target, { ctx }) {
    editPlan(ctx, (plan) => {
      const slot = findDay(plan, target.dataset.day)?.slots[Number(target.dataset.slot)]
      if (slot) { slot.line = target.value; slot.pin = null }
      return plan
    })
  },
  'slot-pin'(target, { ctx }) {
    editPlan(ctx, (plan) => {
      const slot = findDay(plan, target.dataset.day)?.slots[Number(target.dataset.slot)]
      if (slot) slot.pin = target.value || null
      return plan
    })
  },
  'import-file'(target, { setView, toast, today }) {
    const file = target.files?.[0]
    target.value = ''
    if (!file) return
    file.text().then((text) => {
      const result = parseImport(text, today())
      if (!result.ok) { toast(result.error); return }
      setView({ importPending: result })
    }).catch(() => toast('That file couldn’t be read.'))
  },
}

