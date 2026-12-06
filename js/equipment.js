// Equipment gating. Pure: an "owned" map is { [equipmentId]: true }.

/** True when the owned map satisfies one of the skill's equipment alternatives. */
export function hasEquipment(skill, owned = {}) {
  const alternatives = skill.equip
  if (!alternatives || !alternatives.length) return true
  return alternatives.some((needs) => needs.every((id) => owned[id] === true))
}

/** Equipment owned at one location. */
export function ownedAt(section, loc) {
  return section?.equipment?.[loc] ?? {}
}

/** Equipment owned anywhere — what the tree shows. */
export function ownedAnywhere(section) {
  return { ...ownedAt(section, 'gym'), ...ownedAt(section, 'home') }
}
