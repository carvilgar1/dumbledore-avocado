import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { SpellViewModel } from '../types/spell'
import type { UiLanguage } from '../types/ui'
import { parseSearchQuery } from './searchQuery'
import { buildSearchKeys } from './spellDataset'
import { filterSpells } from './spellFilter'

// Runs against the shipped dataset: the same JSON the app downloads.
function loadDataset(language: UiLanguage): SpellViewModel[] {
  const path = new URL(`../../public/data/dist/spells.full.${language}.json`, import.meta.url)
  const rows = JSON.parse(readFileSync(path, 'utf8')) as SpellViewModel[]
  return rows.map((spell) => ({ ...spell, searchKeys: buildSearchKeys(spell, language) }))
}

const en = loadDataset('en')
const es = loadDataset('es')

function matchingIds(spells: SpellViewModel[], query: string): string[] {
  return filterSpells(spells, parseSearchQuery(query), '')
    .map((spell) => spell.id)
    .sort()
}

// Structural filters must behave identically no matter which locale/dataset is loaded.
// (Free-text search is intentionally locale-aware: it also indexes the displayed labels.)
const PARITY_QUERIES = [
  'class=Wizard',
  'class=wiz',
  'class=mago',
  'clase=mago',
  'class=Sorcerer',
  'class=hcr',
  'class=hechicero',
  'class=Wizard level=3',
  'clase=mago nivel=3',
  'class=Cleric level=1',
  'class=Ranger level=2',
  'class=fuego',
  'class=Fire',
  'class=vegetal',
  'class=Plant',
  'school=evocation',
  'school=Evocación',
  'escuela=Evocación',
  'level=9',
  'source=CAr',
  'source=SRD class=Wizard',
  'fuente=SRD clase=mago',
]

describe('locale parity on the shipped dataset', () => {
  it('both languages contain the same spells', () => {
    expect(en.length).toBeGreaterThan(0)
    expect(new Set(es.map((spell) => spell.id))).toEqual(new Set(en.map((spell) => spell.id)))
  })

  it.each(PARITY_QUERIES)('"%s" selects the same spells in EN and ES', (query) => {
    const enIds = matchingIds(en, query)
    const esIds = matchingIds(es, query)
    expect(enIds.length).toBeGreaterThan(0)
    expect(esIds).toEqual(enIds)
  })

  it('keeps level tags language-neutral and in sync across locales', () => {
    const esById = new Map(es.map((spell) => [spell.id, spell]))
    for (const spell of en) {
      const other = esById.get(spell.id)
      expect(other, spell.id).toBeDefined()
      expect(other?.levelTags.map((tag) => tag.key), spell.id).toEqual(spell.levelTags.map((tag) => tag.key))
      for (const tag of [...spell.levelTags, ...(other?.levelTags ?? [])]) {
        expect(tag, `${spell.id} ${tag.key}`).not.toHaveProperty('label')
        expect(tag.level).toBeGreaterThanOrEqual(0)
        expect(Boolean(tag.classes?.length) !== Boolean(tag.domain), `${spell.id} ${tag.key}`).toBe(true)
      }
    }
  })

  it('indexes the displayed class names so free text works in the active language', () => {
    const sorcererSpell = en.find((spell) => spell.classLevels.some((entry) => entry.className === 'Sorcerer'))
    expect(sorcererSpell).toBeDefined()
    if (!sorcererSpell) {
      return
    }
    expect(sorcererSpell.searchKeys).toContain('sorcerer')
    const esKeys = buildSearchKeys(sorcererSpell, 'es')
    expect(esKeys).toContain('hechicero')
    expect(esKeys).toContain('hcr')
  })

  it('finds Spanish free text only in the Spanish dataset', () => {
    const filters = parseSearchQuery('hechicero')
    expect(filterSpells(es, filters, '').length).toBeGreaterThan(0)
    expect(filterSpells(en, filters, '').length).toBe(0)
  })
})
