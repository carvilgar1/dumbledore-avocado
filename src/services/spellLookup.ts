import type { SpellViewModel } from '../types/spell'
import { asText, normalizeLooseText } from '../utils/text'

type SpellReference = { spellId: string; name: string }

export function buildSummaryLookup(spells: SpellViewModel[]): Map<string, string> {
  const lookup = new Map<string, string>()

  spells.forEach((spell) => {
    const summary = asText(spell.summary)
    if (!summary) {
      return
    }

    lookup.set(spell.id, summary)
    const normalizedName = normalizeLooseText(spell.name)
    if (normalizedName && !lookup.has(normalizedName)) {
      lookup.set(normalizedName, summary)
    }
  })

  return lookup
}

export function findSummary(lookup: Map<string, string>, entry: SpellReference): string | undefined {
  return lookup.get(entry.spellId) ?? lookup.get(normalizeLooseText(entry.name))
}

export function findSpellForEntry(spells: SpellViewModel[], entry: SpellReference): SpellViewModel | undefined {
  return (
    spells.find((spell) => spell.id === entry.spellId) ??
    spells.find((spell) => normalizeLooseText(spell.name) === normalizeLooseText(entry.name))
  )
}

export function spellMatchesId(spell: SpellViewModel, spellId: string): boolean {
  return spell.id === spellId
}
