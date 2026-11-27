import { describe, expect, it } from 'vitest'
import { makeProfile, withSlots } from '../test/factories'
import {
  adjustSlotsPerDay,
  createProfile,
  duplicateProfile,
  getSlotStatus,
  getSlotTotals,
  normalizeProfile,
  resetProfile,
  restProfile,
  updateProfileDetails,
} from './spellbookProfile'

describe('createProfile', () => {
  it('starts empty with a slot entry for every spell level', () => {
    const profile = createProfile('Aria')
    expect(profile.id.startsWith('profile-')).toBe(true)
    expect(profile.name).toBe('Aria')
    expect(profile.className).toBe('')
    expect(profile.characterLevel).toBe(1)
    expect(profile.isPreparedSpellcasting).toBe(false)
    expect(Object.keys(profile.slotsPerDay)).toHaveLength(11)
    expect(profile.slotsPerDay['0']).toBe(0)
    expect(profile.slotsPerDay['10']).toBe(0)
    expect(profile.bookSpells).toEqual([])
    expect(profile.preparedSpells).toEqual([])
    expect(profile.castHistory).toEqual([])
  })

  it('honours the caster type, class and level', () => {
    const profile = createProfile('Borin', true, 'Cleric', 8)
    expect(profile.isPreparedSpellcasting).toBe(true)
    expect(profile.className).toBe('Cleric')
    expect(profile.characterLevel).toBe(8)
  })
})

describe('updateProfileDetails', () => {
  it('trims the name, keeps canonical class ids and clamps the level', () => {
    const profile = makeProfile({ name: 'Old' })
    const updated = updateProfileDetails(profile, { name: '  New  ', className: 'Wizard', characterLevel: 25 })
    // The dialog stores the canonical id; the label is only a rendering concern.
    expect(updated.name).toBe('New')
    expect(updated.className).toBe('Wizard')
    expect(updated.characterLevel).toBe(1)
  })

  it('keeps the previous name when the input is blank', () => {
    const profile = makeProfile({ name: 'Keep me' })
    expect(updateProfileDetails(profile, { name: '   ', className: '', characterLevel: 3 }).name).toBe('Keep me')
  })

  it('floors fractional levels', () => {
    expect(updateProfileDetails(makeProfile(), { name: 'X', className: '', characterLevel: 12.9 }).characterLevel).toBe(12)
  })
})

describe('duplicateProfile', () => {
  it('creates an independent copy with a new id', () => {
    const original = makeProfile({ id: 'profile-1', name: 'Original' })
    original.bookSpells.push({ id: 'b1', spellId: 'fireball', name: 'Fireball', level: 3 })
    const copy = duplicateProfile(original, 'Original (copy)')

    expect(copy.id).not.toBe(original.id)
    expect(copy.name).toBe('Original (copy)')
    expect(copy.bookSpells).toEqual(original.bookSpells)

    copy.bookSpells[0].name = 'Mutated'
    expect(original.bookSpells[0].name).toBe('Fireball')
  })
})

describe('slots', () => {
  it('clamps spent slots to the configured ones', () => {
    const profile = withSlots(makeProfile(), { 3: 2 })
    profile.spentSlots['3'] = 5
    expect(getSlotStatus(profile, 3)).toEqual({ slots: 2, spent: 2, remaining: 0 })
    expect(getSlotStatus(profile, 4)).toEqual({ slots: 0, spent: 0, remaining: 0 })
  })

  it('adjusts slots per day without going below zero', () => {
    const profile = makeProfile()
    expect(adjustSlotsPerDay(profile, 2, 3).slotsPerDay['2']).toBe(3)
    expect(adjustSlotsPerDay(profile, 2, -5).slotsPerDay['2']).toBe(0)
  })

  it('totals every level', () => {
    const profile = withSlots(makeProfile(), { 1: 3, 2: 2 })
    profile.spentSlots['1'] = 1
    expect(getSlotTotals(profile)).toEqual({ slots: 5, spent: 1, remaining: 4 })
  })
})

describe('rest and reset', () => {
  it('rest restores spent slots and consumed preparations', () => {
    const profile = makeProfile()
    profile.spentSlots['3'] = 2
    profile.preparedSpells.push({
      id: 'p1',
      bookEntryId: 'b1',
      spellId: 'fireball',
      name: 'Fireball',
      baseLevel: 3,
      level: 3,
      metamagic: [],
      consumed: true,
    })

    const rested = restProfile(profile)
    expect(rested.spentSlots['3']).toBe(0)
    expect(rested.preparedSpells[0].consumed).toBe(false)
    // The original profile is not mutated.
    expect(profile.spentSlots['3']).toBe(2)
  })

  it('reset keeps identity and metamagic but clears progress', () => {
    const profile = makeProfile({
      id: 'profile-42',
      name: 'Aria',
      className: 'Wizard',
      characterLevel: 9,
      isPreparedSpellcasting: true,
      metamagicFeatIds: ['empower'],
      customMetamagic: [{ id: 'm1', name: 'Custom', levelCost: 1 }],
    })
    profile.bookSpells.push({ id: 'b1', spellId: 'fireball', name: 'Fireball', level: 3 })
    profile.castHistory.push({
      id: 'c1',
      spellEntryId: 'b1',
      spellName: 'Fireball',
      level: 3,
      metamagic: [],
      castAt: '2026-01-01T00:00:00.000Z',
    })
    const configured = withSlots(profile, { 3: 4 })

    const reset = resetProfile(configured)
    expect(reset.id).toBe('profile-42')
    expect(reset.name).toBe('Aria')
    expect(reset.className).toBe('Wizard')
    expect(reset.characterLevel).toBe(9)
    expect(reset.isPreparedSpellcasting).toBe(true)
    expect(reset.metamagicFeatIds).toEqual(['empower'])
    expect(reset.customMetamagic).toEqual([{ id: 'm1', name: 'Custom', levelCost: 1 }])
    expect(reset.bookSpells).toEqual([])
    expect(reset.preparedSpells).toEqual([])
    expect(reset.castHistory).toEqual([])
    expect(reset.slotsPerDay['3']).toBe(0)
  })
})

describe('normalizeProfile', () => {
  it('migrates a legacy class label and clamps the level', () => {
    const profile = normalizeProfile({ name: 'Viejo', classLabel: 'Mago 7' }, 'Personaje 1')
    expect(profile.className).toBe('Wizard')
    expect(profile.characterLevel).toBe(7)
  })

  it('keeps a canonical class id and drops unknown ones', () => {
    expect(normalizeProfile({ name: 'A', className: 'Cleric' }, 'P').className).toBe('Cleric')
    expect(normalizeProfile({ name: 'A', className: 'NotAClass' }, 'P').className).toBe('')
  })

  it('sanitises slot maps', () => {
    const profile = normalizeProfile({ name: 'A', slotsPerDay: { '3': 2.7, '4': -1, '5': 'x' } }, 'P')
    expect(profile.slotsPerDay['3']).toBe(2)
    expect(profile.slotsPerDay['4']).toBe(0)
    expect(profile.slotsPerDay['5']).toBe(0)
  })

  it('derives the book from prepared spells saved before books existed', () => {
    const profile = normalizeProfile(
      {
        name: 'A',
        isPreparedSpellcasting: true,
        preparedSpells: [
          { id: 'p1', spellId: 'shield', name: 'Escudo', baseLevel: 1, level: 1 },
          { id: 'p2', spellId: 'shield', name: 'Escudo', baseLevel: 1, level: 1 },
        ],
      },
      'P',
    )
    expect(profile.bookSpells).toHaveLength(1)
    expect(profile.bookSpells[0].spellId).toBe('shield')
  })

  it('re-links prepared copies to the rebuilt book', () => {
    const profile = normalizeProfile(
      {
        name: 'A',
        isPreparedSpellcasting: true,
        bookSpells: [{ id: 'b1', spellId: 'shield', name: 'Escudo', level: 1 }],
        preparedSpells: [{ id: 'p1', bookEntryId: 'gone', spellId: 'shield', name: 'Escudo', baseLevel: 1, level: 1 }],
      },
      'P',
    )
    expect(profile.preparedSpells[0].bookEntryId).toBe('b1')
  })

  it('drops prepared copies whose spell is no longer in the book', () => {
    const profile = normalizeProfile(
      {
        name: 'A',
        isPreparedSpellcasting: true,
        bookSpells: [],
        preparedSpells: [{ id: 'p1', spellId: 'shield', name: 'Escudo', baseLevel: 1, level: 1 }],
      },
      'P',
    )
    expect(profile.preparedSpells).toEqual([])
  })

  it('falls back to the provided default name', () => {
    expect(normalizeProfile({}, 'Personaje 3').name).toBe('Personaje 3')
  })
})
