import type { QueryFilters } from '../types/query'
import type { SpellViewModel } from '../types/spell'
import { normalizeLooseText } from '../utils/text'
import { extractSchoolBase } from './spellContent'

export function spellMatchesFilters(
  spell: SpellViewModel,
  filters: QueryFilters,
  schoolQuery = filters.school ? normalizeLooseText(extractSchoolBase(filters.school)) : null,
): boolean {
  if (filters.source && spell.source.toLowerCase() !== filters.source.toLowerCase()) {
    return false
  }

  if (schoolQuery != null && normalizeLooseText(spell.schoolBase) !== schoolQuery) {
    return false
  }

  const classQuery = filters.className?.toLowerCase() ?? null
  if (classQuery != null || filters.level != null) {
    const hasMatchingEntry = spell.classLevels.some(
      (entry) =>
        (classQuery == null || entry.className.toLowerCase() === classQuery) &&
        (filters.level == null || entry.level === filters.level),
    )
    if (!hasMatchingEntry) {
      return false
    }
  }

  return !filters.freeText || spell.searchBlob.includes(filters.freeText)
}

export function filterSpells(spells: SpellViewModel[], filters: QueryFilters, plainText: string): SpellViewModel[] {
  const plainTextQuery = plainText.trim().toLowerCase()
  const schoolQuery = filters.school ? normalizeLooseText(extractSchoolBase(filters.school)) : null

  return spells.filter(
    (spell) =>
      spellMatchesFilters(spell, filters, schoolQuery) && (!plainTextQuery || spell.searchBlob.includes(plainTextQuery)),
  )
}
