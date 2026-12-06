// The UI shell: header, tab bar, the skill sheet and toasts, plus one click
// and one change router for every view. Views render whole sections from
// state (and a little transient view state); handlers call state actions and
// the subscription re-renders. The only DOM patching outside a render is the
// running clock's text, ticked once a second while an exercise is timed.

import { dayKey } from './dates.js'
import { SKILLS } from './data/skills.js'
import { ownedAnywhere } from './equipment.js'
import { getDerived, getState, secondsBetween, setSetting, subscribe } from './state.js'
import { storageError } from './storage.js'
import { isUnlocked, SKILL_BY_ID } from './tree.js'
import { levelFromXp, totalXp } from './xp.js'
import { el, formatDuration } from './ui/dom.js'
import * as home from './ui/home.js'
import * as train from './ui/train.js'
import * as treeView from './ui/tree-view.js'
import * as settings from './ui/settings.js'
import * as sheet from './ui/sheet.js'

const VIEWS = { home, train, tree: treeView, more: settings }
const TABS = [
  { id: 'home', name: 'Week' },
  { id: 'train', name: 'Train' },
  { id: 'tree', name: 'Tree' },
  { id: 'more', name: 'More' },
]

// Transient view state: never persisted.
let view = {
  tab: 'home',
  ring: 'home',
  sheet: null,            // { skill }
  pickDay: null,
  result: { completed: true, pain: false },
  holdFinish: false,
  importPending: null,
}

let refs = {}
let toastTimer = null

function context() {
  const state = getState()
  return {
    state,
    training: state.training,
    derived: getDerived(),
    today: dayKey(),
    ownedAll: ownedAnywhere(state.training),
  }
}

function setView(patch) {
  view = { ...view, ...patch }
  render()
}

function toast(message) {
  refs.toast.textContent = message
  refs.toast.classList.add('toast--on')
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => refs.toast.classList.remove('toast--on'), 3600)
}

/**
 * Run a state change and toast what it earned: masteries, unlocks, XP.
 * Compares derived data before and after; nothing is stored.
 */
function celebrate(change) {
  const before = getDerived()
  const xpBefore = totalXp(before)
  const unlockedBefore = new Set(SKILLS.filter((s) => isUnlocked(s, before.mastered)).map((s) => s.id))
  change()
  const after = getDerived()
  const gained = Math.round(totalXp(after) - xpBefore)
  const newlyMastered = [...after.mastered].filter((id) => !before.mastered.has(id))
  const owned = ownedAnywhere(getState().training)
  const newlyUnlocked = SKILLS.filter((s) => !unlockedBefore.has(s.id) && isUnlocked(s, after.mastered) && !after.mastered.has(s.id))
    .filter((s) => !s.equip?.length || s.equip.some((alt) => alt.every((id) => owned[id])))
  const parts = []
  if (newlyMastered.length) parts.push(`Mastered ${newlyMastered.map((id) => SKILL_BY_ID.get(id)?.name).join(', ')}!`)
  if (newlyUnlocked.length) parts.push(`Unlocked ${newlyUnlocked.map((s) => s.name).join(', ')}`)
  if (gained > 0) parts.push(`+${gained} XP`)
  if (parts.length) toast(parts.join(' · '))
}

const api = {
  ctx: context,
  view: () => view,
  setView,
  setSetting,
  toast,
  celebrate,
  today: () => dayKey(),
}

// ------------------------------------------------------------------ render ----

function renderHeader(ctx) {
  const xp = totalXp(ctx.derived)
  const level = levelFromXp(xp)
  refs.level.textContent = String(level.level)
  refs.xpTotal.textContent = `${xp.toLocaleString()} XP`
  refs.xpNext.textContent = `${level.into} / ${level.span} to level ${level.level + 1}`
  refs.xpFill.style.width = `${Math.round(level.fraction * 100)}%`
  refs.xpBar.setAttribute('aria-valuenow', String(level.into))
  refs.xpBar.setAttribute('aria-valuemax', String(level.span))
  refs.xpBar.setAttribute('aria-valuetext', `${level.into} of ${level.span} XP towards level ${level.level + 1}`)
  const error = storageError()
  refs.warning.hidden = !error
  if (error) refs.warning.textContent = 'Progress can’t be saved on this device — storage is full or blocked.'
}

function renderTabs(ctx) {
  const active = Boolean(ctx.training.activeTimer)
  refs.tabs.replaceChildren(...TABS.map((tab) => el('button', {
    className: 'tab' + (tab.id === view.tab ? ' tab--on' : ''),
    attrs: { type: 'button', 'data-action': 'tab', 'data-tab': tab.id, 'aria-current': tab.id === view.tab ? 'page' : null },
    children: [
      el('span', { className: `tab__icon tab__icon--${tab.id}`, attrs: { 'aria-hidden': 'true' } }),
      el('span', { text: tab.name }),
      tab.id === 'train' && active ? el('span', { className: 'tab__dot', attrs: { 'aria-label': 'exercise in progress' } }) : null,
    ],
  })))
}

function renderSheet(ctx) {
  if (!view.sheet) {
    if (refs.sheet.open) refs.sheet.close()
    return
  }
  refs.sheetBody.replaceChildren(sheet.render(ctx, view.sheet))
  if (!refs.sheet.open) refs.sheet.showModal()
}

function render() {
  const ctx = context()
  renderHeader(ctx)
  renderTabs(ctx)
  const scroll = window.scrollY
  refs.main.replaceChildren(VIEWS[view.tab].render(ctx, view))
  window.scrollTo(0, scroll)
  renderSheet(ctx)
  tickClocks()
}

/** Update running clocks in place: the one sanctioned non-render DOM write. */
function tickClocks() {
  for (const node of document.querySelectorAll('[data-clock]')) {
    node.textContent = formatDuration(secondsBetween(Number(node.dataset.clock), Date.now()))
  }
}

// ------------------------------------------------------------------ events ----

const ACTIONS = {
  tab(target) {
    setView({ tab: target.dataset.tab, sheet: null })
    window.scrollTo(0, 0)
  },
  skill(target) {
    setView({ sheet: { skill: target.dataset.skill } })
  },
  'close-sheet'() {
    setView({ sheet: null })
  },
  ...home.actions,
  ...train.actions,
  ...treeView.actions,
  ...settings.actions,
  ...sheet.actions,
}

const CHANGES = { ...train.changes, ...settings.changes }

function onClick(event) {
  const target = event.target.closest('[data-action]')
  if (!target || target.disabled) return
  const handler = ACTIONS[target.dataset.action]
  if (handler) handler(target, api)
}

function onChange(event) {
  const target = event.target.closest('[data-change]')
  if (!target) return
  const handler = CHANGES[target.dataset.change]
  if (handler) handler(target, api)
}

/** Horizontal swipes on [data-swipe] areas; vertical scrolling is untouched. */
function wireSwipe() {
  let start = null
  document.addEventListener('pointerdown', (event) => {
    const area = event.target.closest('[data-swipe]')
    start = area ? { x: event.clientX, y: event.clientY, area: area.dataset.swipe } : null
  })
  document.addEventListener('pointerup', (event) => {
    if (!start) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    const area = start.area
    start = null
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    if (area === 'ring') home.swipe(dx < 0 ? 'left' : 'right', api)
  })
  document.addEventListener('pointercancel', () => { start = null })
}

export function init() {
  refs = {
    level: document.getElementById('levelValue'),
    xpTotal: document.getElementById('xpTotal'),
    xpNext: document.getElementById('xpNext'),
    xpBar: document.getElementById('xpBar'),
    xpFill: document.getElementById('xpFill'),
    warning: document.getElementById('warning'),
    main: document.getElementById('main'),
    tabs: document.getElementById('tabs'),
    sheet: document.getElementById('sheet'),
    sheetBody: document.getElementById('sheetBody'),
    toast: document.getElementById('toast'),
  }
  document.addEventListener('click', onClick)
  document.addEventListener('change', onChange)
  refs.sheet.addEventListener('close', () => { if (view.sheet) setView({ sheet: null }) })
  refs.sheet.addEventListener('click', (event) => {
    if (event.target === refs.sheet) setView({ sheet: null }) // tap on the backdrop
  })
  wireSwipe()
  // An exercise in progress (e.g. after a reload) opens on the Train tab.
  if (getState().training.activeTimer) view.tab = 'train'
  subscribe(render)
  render()
  window.setInterval(tickClocks, 1000)
  document.addEventListener('visibilitychange', () => {
    // Coming back to the app on a new day re-derives "today".
    if (document.visibilityState === 'visible') render()
  })
}
