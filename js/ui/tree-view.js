// Tree: the skill tree by category. Progress comes only from logged practice
// and placement tests; tapping a skill opens its detail sheet.

import { CATEGORIES } from '../data/skills.js'
import { buildTree, treeTotals } from '../tree.js'
import { skillXp } from '../xp.js'
import { el, formatGoal } from './dom.js'

const ALL = 'all'

export const STATE_LABEL = {
  locked: 'Locked',
  available: 'Unlocked',
  practicing: 'Practicing',
  mastered: 'Mastered',
}

function activeCategory(ctx) {
  const saved = ctx.state.settings?.category
  return saved && (saved === ALL || CATEGORIES.some((c) => c.id === saved)) ? saved : ALL
}

function chip(item, current, accent) {
  const node = el('button', {
    className: 'chip' + (item.id === current ? ' chip--on' : ''),
    attrs: { type: 'button', 'data-action': 'category', 'data-category': item.id, 'aria-pressed': String(item.id === current) },
    children: [
      el('span', { text: item.name }),
      item.count ? el('span', { className: 'chip__count', text: item.count }) : null,
    ],
  })
  if (accent) node.style.setProperty('--chip-accent', `var(${accent})`)
  return node
}

function skillCard({ skill, state, missing }) {
  const card = el('button', {
    className: `skill skill--${state}`,
    attrs: { type: 'button', 'data-action': 'skill', 'data-skill': skill.id },
    children: [
      el('div', { className: 'skill__head', children: [
        el('span', { className: 'skill__tier', text: `T${skill.tier}`, attrs: { title: `Tier ${skill.tier}` } }),
        el('h3', { className: 'skill__name', text: skill.name }),
        el('span', { className: 'skill__xp', text: `${skillXp(skill)} XP` }),
      ] }),
      el('p', { className: 'skill__goal', children: [
        el('span', { className: 'skill__badge', text: STATE_LABEL[state] }),
        el('span', { text: formatGoal(skill.goal) }),
      ] }),
      state === 'locked'
        ? el('p', { className: 'skill__needs', text: `Needs ${missing.map((p) => p.name).join(', ')}` })
        : el('p', { className: 'skill__cue', text: skill.cue }),
    ],
  })
  return el('li', { children: [card] })
}

export function render(ctx) {
  const tree = buildTree(ctx.derived, ctx.ownedAll).filter((g) => g.total > 0)
  // A saved filter for a category that's now fully hidden falls back to All.
  const saved = activeCategory(ctx)
  const current = tree.some((g) => g.category.id === saved) ? saved : ALL
  const totals = treeTotals(ctx.derived, ctx.ownedAll)
  const summary = `${totals.mastered} mastered · ${totals.practicing} practicing · ` +
    `${totals.available} unlocked · ${totals.locked} locked` +
    (totals.hidden ? ` · ${totals.hidden} need equipment` : '')

  const sections = tree
    .filter((g) => current === ALL || g.category.id === current)
    .map((group) => {
      const section = el('section', { className: 'category', attrs: { 'data-category': group.category.id }, children: [
        el('div', { className: 'category__head', children: [
          el('h2', { text: group.category.name }),
          el('span', { className: 'category__count', text: `${group.mastered} of ${group.total} mastered` }),
        ] }),
        el('ol', { className: 'skills', children: group.skills.map(skillCard) }),
      ] })
      section.style.setProperty('--accent', `var(${group.category.accent})`)
      return section
    })

  return el('div', { className: 'view view--tree', children: [
    el('p', { className: 'summary', text: summary }),
    el('nav', { className: 'chips', attrs: { 'aria-label': 'Filter by category' }, children: [
      chip({ id: ALL, name: 'All' }, current),
      ...tree.map((g) => chip({ id: g.category.id, name: g.category.name, count: `${g.mastered}/${g.total}` }, current, g.category.accent)),
    ] }),
    ...sections,
  ] })
}

export const actions = {
  category(target, { setSetting }) {
    setSetting('category', target.dataset.category)
  },
}
