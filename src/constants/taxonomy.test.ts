import { describe, expect, it } from 'vitest'
import {
  CASTER_CLASS_DEFINITIONS,
  DOMAIN_DEFINITIONS,
  SCHOOL_DEFINITIONS,
  classAbbreviation,
  className,
  classOrDomainName,
  domainName,
  findClassOrDomainId,
  findSchoolKey,
  levelTagLabel,
  schoolName,
} from './taxonomy'

describe('taxonomy query aliases', () => {
  it('resolves every class token (id, both names, both abbreviations, aliases) to its canonical id', () => {
    for (const definition of CASTER_CLASS_DEFINITIONS) {
      const tokens = [
        definition.id,
        definition.name.es,
        definition.name.en,
        definition.abbr.es,
        definition.abbr.en,
        ...(definition.aliases ?? []),
      ]
      for (const token of tokens) {
        expect(findClassOrDomainId(token), `${definition.id} <- ${token}`).toBe(definition.id)
      }
    }
  })

  it('resolves every domain token to its canonical id', () => {
    for (const definition of DOMAIN_DEFINITIONS) {
      const tokens = [definition.id, definition.name.es, definition.name.en, ...(definition.aliases ?? [])]
      for (const token of tokens) {
        expect(findClassOrDomainId(token), `${definition.id} <- ${token}`).toBe(definition.id)
      }
    }
  })

  it('ignores case, accents and surrounding spaces', () => {
    expect(findClassOrDomainId('  MAGO  ')).toBe('Wizard')
    expect(findClassOrDomainId('Clérigo')).toBe('Cleric')
    expect(findClassOrDomainId('CLERIGO')).toBe('Cleric')
    expect(findClassOrDomainId('Guardia Negra')).toBe('Blackguard')
    expect(findClassOrDomainId('Guerrero')).toBeNull()
  })

  it('does not confuse a class with a domain that shares a prefix', () => {
    expect(findClassOrDomainId('war')).toBe('War')
    expect(findClassOrDomainId('warmage')).toBe('Warmage')
    expect(findClassOrDomainId('magia')).toBe('Magic')
    expect(findClassOrDomainId('mago')).toBe('Wizard')
  })

  it('resolves school names in both languages', () => {
    for (const definition of SCHOOL_DEFINITIONS) {
      expect(findSchoolKey(definition.name.es)).toBe(definition.key)
      expect(findSchoolKey(definition.name.en)).toBe(definition.key)
      expect(findSchoolKey(definition.key)).toBe(definition.key)
    }
    expect(findSchoolKey('Illusion (Phantasm)')).toBeNull()
  })
})

describe('taxonomy labels', () => {
  it('localises class names and abbreviations without changing the canonical id', () => {
    expect(className('Wizard', 'es')).toBe('Mago')
    expect(className('Wizard', 'en')).toBe('Wizard')
    expect(classAbbreviation('Wizard', 'es')).toBe('Mag')
    expect(classAbbreviation('Wizard', 'en')).toBe('Wiz')
    expect(classAbbreviation('Sorcerer', 'es')).toBe('Hcr')
    expect(classAbbreviation('Sorcerer', 'en')).toBe('Sor')
  })

  it('falls back to the id for unknown ids', () => {
    expect(className('Mystic', 'es')).toBe('Mystic')
    expect(domainName('Void', 'en')).toBe('Void')
    expect(classOrDomainName('Fire', 'es')).toBe('Fuego')
    expect(classOrDomainName('Cleric', 'es')).toBe('Clérigo')
    expect(schoolName('evocation', 'es')).toBe('Evocación')
    expect(schoolName('unknown', 'es')).toBeNull()
  })

  it('renders level tags with the selected locale', () => {
    const arcane = { key: 'sorwiz-3', level: 3, classes: ['Sorcerer', 'Wizard'] }
    expect(levelTagLabel(arcane, 'en')).toBe('Sor/Wiz 3')
    expect(levelTagLabel(arcane, 'es')).toBe('Hcr/Mag 3')

    const domain = { key: 'fire-2', level: 2, domain: 'Fire' }
    expect(levelTagLabel(domain, 'en')).toBe('Fire 2')
    expect(levelTagLabel(domain, 'es')).toBe('Fuego 2')

    const single = { key: 'cleric-1', level: 1, classes: ['Cleric'] }
    expect(levelTagLabel(single, 'es')).toBe('Clr 1')
  })
})
