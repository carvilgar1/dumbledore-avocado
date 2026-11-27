import type { QueryFilters } from '../types/query'
import type { SpellViewModel } from '../types/spell'
import { foldText } from '../utils/text'

function matchesClassOrDomain(spell: SpellViewModel, classQuery: string | null, level: number | null): boolean {
  const entries = [
    ...spell.classLevels.map((entry) => ({ name: entry.className, level: entry.level })),
    ...spell.domains.map((entry) => ({ name: entry.domain, level: entry.level })),
  ]
  return entries.some(
    (entry) =>
      (classQuery == null || foldText(entry.name) === classQuery) && (level == null || entry.level === level),
  )
}

export function spellMatchesFilters(spell: SpellViewModel, filters: QueryFilters, schoolQuery = foldText(filters.school ?? '')): boolean {
  if (filters.source && spell.source.toLowerCase() !== filters.source.toLowerCase()) {
    return false
  }

  if (schoolQuery && spell.schoolKey !== schoolQuery && foldText(spell.school) !== schoolQuery) {
    return false
  }

  const classQuery = filters.className ? foldText(filters.className) : null
  if ((classQuery != null || filters.level != null) && !matchesClassOrDomain(spell, classQuery, filters.level)) {
    return false
  }

  return !filters.freeText || spell.searchKeys.includes(foldText(filters.freeText))
}

export function filterSpells(spells: SpellViewModel[], filters: QueryFilters, plainText: string): SpellViewModel[] {
  const plainTextQuery = foldText(plainText)
  const schoolQuery = foldText(filters.school ?? '')

  return spells.filter(
    (spell) =>
      spellMatchesFilters(spell, filters, schoolQuery) &&
      (!plainTextQuery || spell.searchKeys.includes(plainTextQuery)),
  )
}
