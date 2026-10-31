import { useMemo } from 'react'
import type { SpellFilterOptions, SpellViewModel } from '../types/spell'
import { uniqueSortedNumber, uniqueSortedText } from '../utils/collections'

const DEFAULT_SUGGESTIONS = ['source=SRD', 'school=Evocation', 'class=Wizard', 'level=6']

export function useSpellFilterOptions(spells: SpellViewModel[]): SpellFilterOptions {
  return useMemo(() => {
    const sources = uniqueSortedText(spells.map((spell) => spell.source))
    const classes = uniqueSortedText(spells.flatMap((spell) => spell.classLevels.map((entry) => entry.className)))
    const schools = uniqueSortedText(spells.map((spell) => spell.schoolBase))
    const levels = uniqueSortedNumber(spells.flatMap((spell) => spell.classLevels.map((entry) => entry.level)))

    const suggestions = new Set<string>([
      ...DEFAULT_SUGGESTIONS,
      ...sources.map((source) => `source=${source}`),
      ...schools.map((school) => `school=${school}`),
      ...classes.map((className) => `class=${className}`),
      ...levels.map((level) => `level=${level}`),
    ])

    return { sources, classes, schools, levels, suggestions: Array.from(suggestions).sort((a, b) => a.localeCompare(b)) }
  }, [spells])
}
