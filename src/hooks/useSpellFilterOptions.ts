import { useMemo } from 'react'
import { classOrDomainName, schoolName } from '../constants/taxonomy'
import { useI18n } from '../i18n/I18nContext'
import type { SpellFilterOption, SpellFilterOptions, SpellViewModel } from '../types/spell'
import type { UiLanguage } from '../types/ui'
import { uniqueSortedNumber, uniqueSortedText } from '../utils/collections'

const DEFAULT_SUGGESTIONS = ['source=SRD', 'school=evocation', 'class=Wizard', 'level=6']

function toLocalizedOptions(
  ids: string[],
  labelOf: (id: string) => string,
  language: UiLanguage,
): SpellFilterOption[] {
  return uniqueSortedText(ids)
    .map((value) => ({ value, label: labelOf(value) }))
    .sort((a, b) => a.label.localeCompare(b.label, language))
}

export function useSpellFilterOptions(spells: SpellViewModel[]): SpellFilterOptions {
  const { language } = useI18n()

  return useMemo(() => {
    const sources = uniqueSortedText(spells.map((spell) => spell.source))
    // Values are always canonical ids; only the label depends on the selected locale.
    const classes = toLocalizedOptions(
      spells.flatMap((spell) => [
        ...spell.classLevels.map((entry) => entry.className),
        ...spell.domains.map((entry) => entry.domain),
      ]),
      (id) => classOrDomainName(id, language),
      language,
    )

    // A school with no dictionary entry (unknown source school) falls back to the most
    // frequent label the dataset carries for that key.
    const schoolLabelCounts = new Map<string, Map<string, number>>()
    spells.forEach((spell) => {
      const counts = schoolLabelCounts.get(spell.schoolKey) ?? new Map<string, number>()
      counts.set(spell.school, (counts.get(spell.school) ?? 0) + 1)
      schoolLabelCounts.set(spell.schoolKey, counts)
    })
    const schools = [...schoolLabelCounts.entries()]
      .map(([value, counts]) => {
        const fallback = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0]
        return { value, label: schoolName(value, language) ?? fallback }
      })
      .sort((a, b) => a.label.localeCompare(b.label, language))
    const levels = uniqueSortedNumber(
      spells.flatMap((spell) => [
        ...spell.classLevels.map((entry) => entry.level),
        ...spell.domains.map((entry) => entry.level),
      ]),
    )

    const suggestions = new Set<string>([
      ...DEFAULT_SUGGESTIONS,
      ...sources.map((source) => `source=${source}`),
      ...schools.map((school) => `school=${school.value}`),
      ...classes.map((entry) => `class=${entry.value}`),
      ...levels.map((level) => `level=${level}`),
    ])

    return { sources, classes, schools, levels, suggestions: [...suggestions] }
  }, [spells, language])
}
