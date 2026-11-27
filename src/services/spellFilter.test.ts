import { describe, expect, it } from 'vitest'
import { makeSpell } from '../test/factories'
import type { QueryFilters } from '../types/query'
import type { SpellViewModel } from '../types/spell'
import { foldText } from '../utils/text'
import { parseSearchQuery } from './searchQuery'
import { filterSpells, spellMatchesFilters } from './spellFilter'

const spells: SpellViewModel[] = [
  makeSpell({
    id: 'fireball',
    school: 'Evocación',
    schoolKey: 'evocation',
    classLevels: [
      { className: 'Sorcerer', level: 3 },
      { className: 'Wizard', level: 3 },
    ],
    searchKeys: foldText('fireball bola de fuego explosión de llamas'),
  }),
  makeSpell({
    id: 'cure-light-wounds',
    school: 'Conjuración',
    schoolKey: 'conjuration',
    classLevels: [
      { className: 'Cleric', level: 1 },
      { className: 'Paladin', level: 2 },
    ],
    domains: [{ domain: 'Healing', level: 2 }],
    searchKeys: foldText('cure light wounds curar heridas leves'),
  }),
  makeSpell({
    id: 'entangle',
    school: 'Transmutación',
    schoolKey: 'transmutation',
    source: 'CAr',
    classLevels: [{ className: 'Druid', level: 1 }],
    domains: [{ domain: 'Plant', level: 1 }],
    searchKeys: foldText('entangle enredar plantas'),
  }),
  makeSpell({
    id: 'odd-school',
    school: 'Rare Magic',
    schoolKey: 'other',
    classLevels: [{ className: 'Wizard', level: 9 }],
    searchKeys: foldText('odd school'),
  }),
]

function ids(query: string): string[] {
  return filterSpells(spells, parseSearchQuery(query), '')
    .map((spell) => spell.id)
    .sort()
}

function filters(overrides: Partial<QueryFilters>): QueryFilters {
  return { source: null, school: null, className: null, level: null, freeText: '', ...overrides }
}

describe('class and domain filters', () => {
  it('filters by canonical class id', () => {
    expect(ids('class=Wizard')).toEqual(['fireball', 'odd-school'])
    expect(ids('class=Sorcerer')).toEqual(['fireball'])
    expect(ids('class=Cleric')).toEqual(['cure-light-wounds'])
  })

  it('resolves English and Spanish class tokens to the same results', () => {
    expect(ids('class=mago')).toEqual(ids('class=Wizard'))
    expect(ids('class=wiz')).toEqual(ids('class=Wizard'))
    expect(ids('class=hechicero')).toEqual(ids('class=Sorcerer'))
    expect(ids('class=hcr')).toEqual(ids('class=Sorcerer'))
    expect(ids('clase=clérigo')).toEqual(ids('class=Cleric'))
  })

  it('treats domains exactly like classes for filtering', () => {
    expect(ids('class=Plant')).toEqual(['entangle'])
    expect(ids('class=vegetal')).toEqual(['entangle'])
    expect(ids('class=Healing')).toEqual(['cure-light-wounds'])
    expect(ids('class=curacion')).toEqual(['cure-light-wounds'])
    expect(ids('class=Fire')).toEqual([])
  })

  it('combines class and level', () => {
    expect(ids('class=Wizard level=3')).toEqual(['fireball'])
    expect(ids('class=wizard nivel=3')).toEqual(['fireball'])
    expect(ids('class=Wizard level=9')).toEqual(['odd-school'])
    expect(ids('class=Druid level=5')).toEqual([])
  })
})

describe('school, level, source and free text', () => {
  it('matches the canonical school key and the localised school label', () => {
    expect(ids('school=evocation')).toEqual(['fireball'])
    expect(ids('school=Evocación')).toEqual(['fireball'])
    expect(ids('school=evocacion')).toEqual(['fireball'])
    expect(ids('escuela=conjuración')).toEqual(['cure-light-wounds'])
  })

  it('falls back to the dataset label for schools without a key', () => {
    expect(ids('school="Rare Magic"')).toEqual(['odd-school'])
    expect(ids('escuela="rare magic"')).toEqual(['odd-school'])
  })

  it('filters by level only', () => {
    expect(ids('level=2')).toEqual(['cure-light-wounds'])
    expect(ids('level=9')).toEqual(['odd-school'])
    expect(ids('level=7')).toEqual([])
  })

  it('matches the source case-insensitively', () => {
    expect(ids('source=SRD')).toEqual(['cure-light-wounds', 'fireball', 'odd-school'])
    expect(ids('source=srd')).toEqual(ids('source=SRD'))
    expect(ids('source=CAr')).toEqual(['entangle'])
    expect(ids('fuente=CAr')).toEqual(['entangle'])
  })

  it('matches free text against the precomputed search keys', () => {
    expect(ids('llamas')).toEqual(['fireball'])
    expect(ids('heridas')).toEqual(['cure-light-wounds'])
    expect(ids('plants')).toEqual([])
  })

  it('combines filters with free text', () => {
    expect(ids('class=mago level=3 llamas')).toEqual(['fireball'])
    expect(ids('class=mago level=3 heridas')).toEqual([])
  })
})

describe('spellMatchesFilters', () => {
  it('accepts a spell with no filters', () => {
    expect(spellMatchesFilters(spells[0], filters({}))).toBe(true)
  })

  it('rejects the free text of another spell', () => {
    expect(spellMatchesFilters(spells[0], filters({ freeText: 'heridas' }))).toBe(false)
  })
})
