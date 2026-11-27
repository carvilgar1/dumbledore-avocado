import { describe, expect, it } from 'vitest'
import { makeProfile } from '../test/factories'
import type { SpellbookStore } from '../types/spellbook'
import { migrateStoreAliases } from './spellbookMigration'

function storeWithSpanishIds(): SpellbookStore {
  const profile = makeProfile({
    id: 'profile-1',
    name: 'Aria',
    bookSpells: [{ id: 'book-1', spellId: 'acelerar', name: 'Acelerar', level: 3 }],
    preparedSpells: [
      {
        id: 'prep-1',
        bookEntryId: 'book-1',
        spellId: 'acelerar',
        name: 'Acelerar',
        baseLevel: 3,
        level: 3,
        metamagic: [],
        consumed: false,
      },
    ],
  })
  return { activeProfileId: 'profile-1', profiles: [profile] }
}

const aliases = new Map([['acelerar', 'haste']])

describe('migrateStoreAliases', () => {
  it('rewrites Spanish slugs to canonical ids in the book and prepared copies', () => {
    const store = storeWithSpanishIds()
    const migrated = migrateStoreAliases(store, aliases)

    expect(migrated).not.toBe(store)
    expect(migrated.activeProfileId).toBe('profile-1')
    expect(migrated.profiles[0].bookSpells[0]).toMatchObject({ id: 'book-1', spellId: 'haste', level: 3 })
    expect(migrated.profiles[0].preparedSpells[0]).toMatchObject({
      id: 'prep-1',
      bookEntryId: 'book-1',
      spellId: 'haste',
    })
    // The original store is untouched.
    expect(store.profiles[0].bookSpells[0].spellId).toBe('acelerar')
  })

  it('is idempotent: a store that needs no migration keeps its identity', () => {
    const migrated = migrateStoreAliases(storeWithSpanishIds(), aliases)
    expect(migrateStoreAliases(migrated, aliases)).toBe(migrated)
  })

  it('does nothing when there are no aliases', () => {
    const store = storeWithSpanishIds()
    expect(migrateStoreAliases(store, new Map())).toBe(store)
  })

  it('leaves canonical ids alone', () => {
    const store = storeWithSpanishIds()
    store.profiles[0].bookSpells[0].spellId = 'haste'
    store.profiles[0].preparedSpells[0].spellId = 'haste'
    expect(migrateStoreAliases(store, aliases)).toBe(store)
  })
})
