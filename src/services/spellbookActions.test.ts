import { describe, expect, it } from 'vitest'
import { makeProfile, makeSpell, withSlots } from '../test/factories'
import type { BookEntry, PreparedSpell, SpellbookProfile } from '../types/spellbook'
import {
  addToBook,
  canCastPrepared,
  castFromBook,
  castPrepared,
  freeSlotLevelsFrom,
  groupByLevel,
  isInBook,
  prepareFromBook,
  removeFromBook,
  resolveBookLevel,
  unprepare,
  unprepareOneCopy,
  validatePreparation,
} from './spellbookActions'

const fireball = makeSpell({
  id: 'fireball',
  name: 'Fireball',
  classLevels: [
    { className: 'Cleric', level: 5 },
    { className: 'Wizard', level: 3 },
  ],
})

const bookEntry: BookEntry = { id: 'book-1', spellId: 'fireball', name: 'Fireball', level: 3 }

const preparedCopy: PreparedSpell = {
  id: 'prep-1',
  bookEntryId: 'book-1',
  spellId: 'fireball',
  name: 'Fireball',
  baseLevel: 3,
  level: 3,
  metamagic: [],
  consumed: false,
}

function profileWith(slots: Record<number, number>, overrides: Partial<SpellbookProfile> = {}): SpellbookProfile {
  return withSlots(
    makeProfile({ bookSpells: [{ ...bookEntry }], preparedSpells: [{ ...preparedCopy }], ...overrides }),
    slots,
  )
}

describe('book', () => {
  it('adds a spell and detects duplicates by id and level', () => {
    const profile = addToBook(makeProfile(), fireball, 3)
    expect(profile.bookSpells).toHaveLength(1)
    expect(profile.bookSpells[0]).toMatchObject({ spellId: 'fireball', name: 'Fireball', level: 3 })
    expect(isInBook(profile, 'fireball')).toBe(true)
    expect(isInBook(profile, 'fireball', 3)).toBe(true)
    expect(isInBook(profile, 'fireball', 4)).toBe(false)
    expect(isInBook(profile, 'haste')).toBe(false)
  })

  it('removes the prepared copies of a forgotten spell', () => {
    const profile = profileWith({ 3: 2 })
    const updated = removeFromBook(profile, bookEntry.id)
    expect(updated.bookSpells).toEqual([])
    expect(updated.preparedSpells).toEqual([])
  })
})

describe('resolveBookLevel', () => {
  it('uses the level of the character class when the spell has one', () => {
    expect(resolveBookLevel(fireball, 'Wizard')).toBe(3)
    expect(resolveBookLevel(fireball, 'Cleric')).toBe(5)
  })

  it('falls back to the highest level any class has', () => {
    expect(resolveBookLevel(fireball, 'Druid')).toBe(5)
    expect(resolveBookLevel(fireball, '')).toBe(5)
  })

  it('uses the minimum level when no class can cast it', () => {
    expect(resolveBookLevel(makeSpell({ classLevels: [] }), 'Wizard')).toBe(0)
  })

  it('ignores out-of-range levels', () => {
    const weird = makeSpell({ classLevels: [{ className: 'Wizard', level: 42 }] })
    expect(resolveBookLevel(weird, 'Wizard')).toBe(0)
  })
})

describe('preparation', () => {
  it('accepts a level with slots available', () => {
    expect(validatePreparation(profileWith({ 3: 1 }), 3, [])).toBeNull()
  })

  it('reports a missing slot', () => {
    expect(validatePreparation(profileWith({ 3: 0 }), 3, [])).toBe('noSlots')
  })

  it('reports a slot level above the maximum', () => {
    // 9 + 2 = 11, over the level 10 cap of the spell table.
    expect(validatePreparation(profileWith({ 10: 1 }), 9, [{ featId: 'heighten', name: '', levelCost: 2 }])).toBe(
      'levelTooHigh',
    )
    // 8 + 2 = 10 is a valid level, so the error is the missing slot instead.
    expect(validatePreparation(profileWith({ 10: 0 }), 8, [{ featId: 'heighten', name: '', levelCost: 2 }])).toBe(
      'noSlots',
    )
  })

  it('stores the metacost-adjusted level but keeps the base level', () => {
    const prepared = prepareFromBook(profileWith({ 4: 1 }), bookEntry, [{ featId: 'empower', name: '', levelCost: 1 }])
    expect(prepared.preparedSpells).toHaveLength(2)
    const added = prepared.preparedSpells[1]
    expect(added).toMatchObject({ bookEntryId: 'book-1', baseLevel: 3, level: 4, consumed: false })
  })

  it('unprepares one copy at a time', () => {
    const updated = unprepare(profileWith({ 3: 1 }), 'prep-1')
    expect(updated.preparedSpells).toEqual([])
  })

  it('prefers removing an unconsumed copy', () => {
    const profile = profileWith({ 3: 2 })
    profile.preparedSpells = [
      { ...preparedCopy, id: 'prep-old', consumed: true },
      { ...preparedCopy, id: 'prep-free', consumed: false },
    ]
    const updated = unprepareOneCopy(profile, 'book-1')
    expect(updated.preparedSpells.map((entry) => entry.id)).toEqual(['prep-old'])
  })
})

describe('casting', () => {
  it('spends the slot, marks the copy as consumed and records the cast', () => {
    const profile = profileWith({ 3: 1 })
    expect(canCastPrepared(profile, profile.preparedSpells[0])).toBe(true)

    const cast = castPrepared(profile, 'prep-1')
    expect(cast.spentSlots['3']).toBe(1)
    expect(cast.preparedSpells[0].consumed).toBe(true)
    expect(cast.castHistory[0]).toMatchObject({ spellName: 'Fireball', level: 3 })
    expect(canCastPrepared(cast, cast.preparedSpells[0])).toBe(false)
  })

  it('ignores a second cast of the same prepared copy', () => {
    const cast = castPrepared(profileWith({ 3: 2 }), 'prep-1')
    expect(castPrepared(cast, 'prep-1')).toBe(cast)
  })

  it('ignores a cast when no slot is left', () => {
    const profile = profileWith({ 3: 0 })
    expect(castPrepared(profile, 'prep-1')).toBe(profile)
  })

  it('casts from the book only into a slot at or above the required level', () => {
    const profile = profileWith({ 2: 1, 3: 1, 4: 1 })

    expect(castFromBook(profile, 'book-1', 2, [])).toBe(profile)
    expect(castFromBook(profile, 'book-1', 3, [{ featId: 'empower', name: '', levelCost: 2 }])).toBe(profile)

    const cast = castFromBook(profile, 'book-1', 4, [])
    expect(cast.spentSlots['4']).toBe(1)
    expect(cast.castHistory[0]).toMatchObject({ spellEntryId: 'book-1', level: 4 })
  })

  it('ignores a cast from the book without free slots', () => {
    const profile = profileWith({ 3: 0 })
    expect(castFromBook(profile, 'book-1', 3, [])).toBe(profile)
    expect(castFromBook(profile, 'missing', 3, [])).toBe(profile)
  })
})

describe('helpers', () => {
  it('lists the levels with free slots from a minimum level', () => {
    const profile = profileWith({ 1: 1, 3: 1, 4: 1 })
    expect(freeSlotLevelsFrom(profile, 3)).toEqual([3, 4])
    expect(freeSlotLevelsFrom(profile, 0)).toEqual([1, 3, 4])
  })

  it('groups by level and sorts by name', () => {
    const items = [
      { level: 3, name: 'Fireball' },
      { level: 1, name: 'Shield' },
      { level: 3, name: 'Dispel Magic' },
    ]
    expect(groupByLevel(items)).toEqual([
      [1, [{ level: 1, name: 'Shield' }]],
      [
        3,
        [
          { level: 3, name: 'Dispel Magic' },
          { level: 3, name: 'Fireball' },
        ],
      ],
    ])
  })
})
