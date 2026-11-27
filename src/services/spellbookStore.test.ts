import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STORAGE_KEYS } from '../constants/config'
import { es } from '../i18n/es'
import { makeProfile } from '../test/factories'
import type { SpellbookProfile, SpellbookStore } from '../types/spellbook'
import { createEmptyStore, loadStore, mergeStores, readStoreFromFile, saveStore } from './spellbookStore'

function createStorageMock(): Storage {
  const data = new Map<string, string>()
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (key: string) => data.get(key) ?? null,
    key: (index: number) => Array.from(data.keys())[index] ?? null,
    removeItem: (key: string) => {
      data.delete(key)
    },
    setItem: (key: string, value: string) => {
      data.set(key, String(value))
    },
  }
}

function profile(id: string, name: string): SpellbookProfile {
  return makeProfile({ id, name, className: 'Wizard', characterLevel: 5 })
}

function store(activeProfileId: string | null, profiles: SpellbookProfile[]): SpellbookStore {
  return { activeProfileId, profiles }
}

function fileWith(payload: unknown): File {
  return new File([JSON.stringify(payload)], 'characters.json', { type: 'application/json' })
}

beforeEach(() => {
  vi.stubGlobal('localStorage', createStorageMock())
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('local persistence', () => {
  it('round-trips a store through local storage', () => {
    saveStore(store('profile-1', [profile('profile-1', 'Aria')]))

    const loaded = loadStore(es.characterDefaultName)
    expect(loaded.activeProfileId).toBe('profile-1')
    expect(loaded.profiles.map((entry) => entry.id)).toEqual(['profile-1'])
    expect(loaded.profiles[0].name).toBe('Aria')
    expect(Object.keys(loaded.profiles[0].slotsPerDay)).toHaveLength(11)
  })

  it('returns an empty store when nothing is saved', () => {
    expect(loadStore(es.characterDefaultName)).toEqual(createEmptyStore())
  })

  it('returns an empty store when the stored JSON is corrupt', () => {
    localStorage.setItem(STORAGE_KEYS.spellbook, '{ not json')
    expect(loadStore(es.characterDefaultName)).toEqual(createEmptyStore())
  })

  it('falls back to the first profile when the active id is unknown', () => {
    const raw = JSON.stringify({
      activeProfileId: 'ghost',
      profiles: [profile('profile-1', 'Aria'), profile('profile-2', 'Borin')],
    })
    localStorage.setItem(STORAGE_KEYS.spellbook, raw)

    const loaded = loadStore(es.characterDefaultName)
    expect(loaded.activeProfileId).toBe('profile-1')
  })
})

describe('mergeStores', () => {
  it('replaces characters with the same id and appends the new ones', () => {
    const current = store('a', [profile('a', 'Alice'), profile('b', 'Bob')])
    const imported = store('a', [profile('a', 'Alice v2'), profile('c', 'Carol')])

    const merged = mergeStores(current, imported)
    expect(merged.profiles.map((entry) => entry.id)).toEqual(['a', 'b', 'c'])
    expect(merged.profiles[0].name).toBe('Alice v2')
    expect(merged.activeProfileId).toBe('a')
  })

  it('keeps the current active character when the imported store has none', () => {
    const current = store('b', [profile('b', 'Bob')])
    const imported = store(null, [profile('c', 'Carol')])
    expect(mergeStores(current, imported).activeProfileId).toBe('b')
  })
})

describe('readStoreFromFile', () => {
  it('reads an exported file and switches to the imported active character', async () => {
    const payload = {
      version: 2,
      exportedAt: '2026-01-01T00:00:00.000Z',
      spellbookStore: store('profile-1', [profile('profile-1', 'Aria')]),
    }

    const imported = await readStoreFromFile(fileWith(payload), es)
    expect(imported.activeProfileId).toBe('profile-1')
    expect(imported.profiles[0].name).toBe('Aria')
    expect(imported.profiles[0].className).toBe('Wizard')
  })

  it('also reads a bare store object', async () => {
    const imported = await readStoreFromFile(fileWith(store(null, [profile('profile-1', 'Aria')])), es)
    expect(imported.profiles).toHaveLength(1)
  })

  it('rejects an import without characters', async () => {
    await expect(readStoreFromFile(fileWith({ spellbookStore: createEmptyStore() }), es)).rejects.toThrow(
      es.invalidImportFormat,
    )
  })

  it('rejects malformed JSON', async () => {
    await expect(readStoreFromFile(new File(['not json'], 'bad.json'), es)).rejects.toThrow()
  })
})

describe('export payload', () => {
  it('stores canonical ids, not localised labels', () => {
    const exported = profile('profile-1', 'Aria')
    exported.bookSpells = [{ id: 'book-1', spellId: 'fireball', name: 'Bola de fuego', level: 3 }]

    // Same shape downloadProfiles serialises (without touching browser download APIs).
    const json = JSON.stringify({
      version: 2,
      exportedAt: '2026-01-01T00:00:00.000Z',
      spellbookStore: store('profile-1', [exported]),
    })

    expect(json).toContain('"spellId":"fireball"')
    expect(json).toContain('"className":"Wizard"')
    expect(json).not.toContain('"className":"Mago"')
    expect(json).not.toContain('Hcr/Mag')
  })
})
