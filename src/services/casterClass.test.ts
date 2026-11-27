import { describe, expect, it } from 'vitest'
import { en } from '../i18n/en'
import { es } from '../i18n/es'
import { makeProfile } from '../test/factories'
import { CASTER_CLASSES } from '../constants/classes'
import { casterClassName, characterSummary, clampCharacterLevel, findCasterClass, parseLegacyClassLabel } from './casterClass'

describe('caster classes', () => {
  it('finds a class by its canonical id', () => {
    expect(findCasterClass('Wizard')).toMatchObject({ id: 'Wizard', casting: 'prepared' })
    expect(findCasterClass('Sorcerer')).toMatchObject({ id: 'Sorcerer', casting: 'spontaneous' })
    expect(findCasterClass('NotAClass')).toBeUndefined()
  })

  it('keeps every class id available to characters', () => {
    expect(CASTER_CLASSES.map((definition) => definition.id)).toEqual([
      'Assassin',
      'Bard',
      'Blackguard',
      'Cleric',
      'Druid',
      'Paladin',
      'Ranger',
      'Sorcerer',
      'Warmage',
      'Wizard',
      'Wujen',
    ])
  })

  it('localises the name without changing the stored id', () => {
    expect(casterClassName('Wizard', 'es')).toBe('Mago')
    expect(casterClassName('Wizard', 'en')).toBe('Wizard')
    expect(casterClassName('Wujen', 'es')).toBe('Wu jen')
    expect(casterClassName('Unknown', 'es')).toBe('Unknown')
  })

  it('renders the character summary in the active language', () => {
    const profile = makeProfile({ className: 'Wizard', characterLevel: 7 })
    expect(characterSummary(profile, 'es', es)).toBe('Mago 7')
    expect(characterSummary(profile, 'en', en)).toBe('Wizard 7')
    expect(characterSummary(makeProfile({ className: '', characterLevel: 4 }), 'es', es)).toBe('Nivel 4')
  })
})

describe('parseLegacyClassLabel', () => {
  it('migrates labels written in Spanish', () => {
    expect(parseLegacyClassLabel('Mago 7')).toEqual({ className: 'Wizard', characterLevel: 7 })
    expect(parseLegacyClassLabel('Hechicero 4')).toEqual({ className: 'Sorcerer', characterLevel: 4 })
    expect(parseLegacyClassLabel('Clérigo 2')).toEqual({ className: 'Cleric', characterLevel: 2 })
    expect(parseLegacyClassLabel('Guardia negra 4')).toEqual({ className: 'Blackguard', characterLevel: 4 })
  })

  it('migrates labels written in English', () => {
    expect(parseLegacyClassLabel('Wizard 7')).toEqual({ className: 'Wizard', characterLevel: 7 })
    expect(parseLegacyClassLabel('RANGER 3')).toEqual({ className: 'Ranger', characterLevel: 3 })
  })

  it('prefers the longest matching class name', () => {
    expect(parseLegacyClassLabel('Mago de guerra 9')).toEqual({ className: 'Warmage', characterLevel: 9 })
  })

  it('defaults the level to 1 and the class to empty', () => {
    expect(parseLegacyClassLabel('Bardo')).toEqual({ className: 'Bard', characterLevel: 1 })
    expect(parseLegacyClassLabel('')).toEqual({ className: '', characterLevel: 1 })
    expect(parseLegacyClassLabel(null)).toEqual({ className: '', characterLevel: 1 })
  })

  it('clamps out-of-range levels', () => {
    expect(parseLegacyClassLabel('Mago 25')).toEqual({ className: 'Wizard', characterLevel: 1 })
    expect(clampCharacterLevel(20)).toBe(20)
    expect(clampCharacterLevel(0)).toBe(1)
  })
})
