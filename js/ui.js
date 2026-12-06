// Rendering and event wiring. Reads state, writes through the state actions,
// and re-renders whole sections rather than patching nodes in handlers.

import { CATEGORIES, SKILLS } from './data/skills.js'
import {
  getProgress, getState, resetAll, setSetting, setSkillStatus, subscribe,
} from './state.js'
import { storageError } from './storage.js'
import { buildTree, isUnlocked, statusOf, treeTotals } from './tree.js'
import { levelFromXp, maxXp, skillXp, totalXp } from './xp.js'

const ALL = 'all'

/** Build an element with class names, text and attributes. */
function el(tag, { className, text, attrs, children } = {}) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text != null) node.textContent = text
  if (attrs) for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value)
  if (children) for (const child of children) if (child) node.append(child)
  return node
}

/** A skill's standard, as one short line. */
export function formatGoal(goal) {
  if (!goal) return ''
  if (goal.type === 'hold') return `${goal.sets} × ${goal.seconds}s hold`
  if (goal.type === 'each') return `${goal.sets} × ${goal.reps} each side`
  return `${goal.sets} × ${goal.reps} reps`
}

const STATE_LABEL = {
  locked: 'Locked',
  available: 'Unlocked',
  practicing: 'Practicing',
  mastered: 'Mastered',
}

let refs = {}
let toastTimer = null

function activeCategory() {
  const saved = getState().settings?.category
  return saved && (saved === ALL || CATEGORIES.some((c) => c.id === saved)) ? saved : ALL
}

// --------------------------------------------------------------- header ----

function renderHeader() {
  const progress = getProgress()
  const xp = totalXp(progress)
  const level = levelFromXp(xp)
  const totals = treeTotals(progress)

  refs.level.textContent = String(level.level)
  refs.xpTotal.textContent = `${xp.toLocaleString()} XP`
  refs.xpNext.textContent = `${level.into} / ${level.span} to level ${level.level + 1}`
  refs.xpFill.style.width = `${Math.round(level.fraction * 100)}%`
  refs.xpBar.setAttribute('aria-valuenow', String(level.into))
  refs.xpBar.setAttribute('aria-valuemax', String(level.span))
  refs.xpBar.setAttribute(
    'aria-valuetext',
    `${level.into} of ${level.span} XP towards level ${level.level + 1}`,
  )
  refs.summary.textContent =
    `${totals.mastered} mastered · ${totals.practicing} practicing · ` +
    `${totals.available} unlocked · ${totals.locked} locked · ` +
    `${Math.round((xp / maxXp()) * 100)}% of the tree`
}

// ---------------------------------------------------------------- chips ----

function renderChips() {
  const current = activeCategory()
  const progress = getProgress()
  const tree = buildTree(progress)
  refs.chips.replaceChildren(
    chip({ id: ALL, name: 'All', count: null }, current),
    ...tree.map((group) =>
      chip(
        { id: group.category.id, name: group.category.name, count: `${group.mastered}/${group.total}` },
        current,
        group.category.accent,
      ),
    ),
  )
}

function chip(item, current, accent) {
  const button = el('button', {
    className: 'chip' + (item.id === current ? ' chip--on' : ''),
    attrs: {
      type: 'button',
      'data-category': item.id,
      'aria-pressed': String(item.id === current),
    },
    children: [
      el('span', { text: item.name }),
      item.count ? el('span', { className: 'chip__count', text: item.count }) : null,
    ],
  })
  if (accent) button.style.setProperty('--chip-accent', `var(${accent})`)
  return button
}

// ----------------------------------------------------------------- tree ----

function renderTree() {
  const progress = getProgress()
  const current = activeCategory()
  const tree = buildTree(progress).filter(
    (group) => current === ALL || group.category.id === current,
  )
  refs.tree.replaceChildren(...tree.map(categorySection))
}

function categorySection(group) {
  const section = el('section', { className: 'category', attrs: { 'data-category': group.category.id } })
  section.style.setProperty('--accent', `var(${group.category.accent})`)
  section.append(
    el('div', {
      className: 'category__head',
      children: [
        el('h2', { text: group.category.name }),
        el('span', {
          className: 'category__count',
          text: `${group.mastered} of ${group.total} mastered`,
        }),
      ],
    }),
    el('ol', {
      className: 'skills',
      children: group.skills.map((entry) => skillCard(entry)),
    }),
  )
  return section
}

function skillCard({ skill, state, missing }) {
  const card = el('li', {
    className: `skill skill--${state}`,
    attrs: { 'data-id': skill.id },
  })

  card.append(
    el('div', {
      className: 'skill__head',
      children: [
        el('span', { className: 'skill__tier', text: `T${skill.tier}`, attrs: { title: `Tier ${skill.tier}` } }),
        el('h3', { className: 'skill__name', text: skill.name }),
        el('span', { className: 'skill__xp', text: `${skillXp(skill)} XP` }),
      ],
    }),
    el('p', {
      className: 'skill__goal',
      children: [
        el('span', { className: 'skill__badge', text: STATE_LABEL[state] }),
        el('span', { text: formatGoal(skill.goal) }),
      ],
    }),
  )

  if (state === 'locked') {
    card.append(
      el('p', {
        className: 'skill__needs',
        text: `Needs ${missing.map((prereq) => prereq.name).join(', ')}`,
      }),
    )
    return card
  }

  card.append(el('p', { className: 'skill__cue', text: skill.cue }))

  const status = statusOf(getProgress(), skill.id)
  card.append(
    el('div', {
      className: 'skill__actions',
      children: [
        actionButton(skill.id, 'practicing', 'Practicing', status === 'practicing'),
        actionButton(skill.id, 'mastered', 'Mastered', status === 'mastered'),
      ],
    }),
  )
  return card
}

function actionButton(id, action, label, on) {
  return el('button', {
    className: 'action' + (on ? ' action--on' : ''),
    text: label,
    attrs: {
      type: 'button',
      'data-action': action,
      'data-id': id,
      'aria-pressed': String(on),
    },
  })
}

// ---------------------------------------------------------------- toast ----

function toast(message) {
  refs.toast.textContent = message
  refs.toast.classList.add('toast--on')
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => refs.toast.classList.remove('toast--on'), 3200)
}

// --------------------------------------------------------------- events ----

function unlockedIds(progress) {
  return new Set(SKILLS.filter((skill) => isUnlocked(skill, progress)).map((s) => s.id))
}

function onTreeClick(event) {
  const button = event.target.closest('button[data-action]')
  if (!button) return
  const { id, action } = button.dataset
  const before = unlockedIds(getProgress())
  const xpBefore = totalXp(getProgress())

  const next = setSkillStatus(id, action)

  const progress = getProgress()
  const fresh = SKILLS.filter(
    (skill) => !before.has(skill.id) && isUnlocked(skill, progress),
  )
  const gained = totalXp(progress) - xpBefore

  if (fresh.length) {
    toast(`Unlocked ${fresh.map((skill) => skill.name).join(', ')}`)
  } else if (gained > 0) {
    toast(`+${gained} XP`)
  } else if (next === null) {
    toast(`${gained} XP`)
  }
}

function onChipClick(event) {
  const button = event.target.closest('button[data-category]')
  if (!button) return
  setSetting('category', button.dataset.category)
  refs.tree.scrollIntoView({ block: 'start', behavior: 'smooth' })
}

function onReset() {
  const ok = window.confirm('Reset all skill progress? This cannot be undone.')
  if (!ok) return
  resetAll()
  toast('Progress reset')
}

// ----------------------------------------------------------------- init ----

function renderAll() {
  renderHeader()
  renderChips()
  renderTree()
  const error = storageError()
  refs.warning.hidden = !error
  if (error) {
    refs.warning.textContent =
      'Progress can’t be saved on this device — storage is full or blocked.'
  }
}

export function init() {
  refs = {
    level: document.getElementById('levelValue'),
    xpTotal: document.getElementById('xpTotal'),
    xpNext: document.getElementById('xpNext'),
    xpBar: document.getElementById('xpBar'),
    xpFill: document.getElementById('xpFill'),
    summary: document.getElementById('summary'),
    chips: document.getElementById('chips'),
    tree: document.getElementById('tree'),
    toast: document.getElementById('toast'),
    warning: document.getElementById('warning'),
    reset: document.getElementById('resetButton'),
  }

  refs.tree.addEventListener('click', onTreeClick)
  refs.chips.addEventListener('click', onChipClick)
  refs.reset.addEventListener('click', onReset)
  subscribe(renderAll)
  renderAll()
}
