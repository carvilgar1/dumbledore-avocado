import type { SpellbookStore } from '../types/spellbook'

// Spellbooks saved before the canonical ids existed may point at Spanish slugs
// (`acelerar`); rewrite those once and keep both languages pointing at `haste`.
export function migrateStoreAliases(store: SpellbookStore, aliases: ReadonlyMap<string, string>): SpellbookStore {
  if (aliases.size === 0) {
    return store
  }

  let storeChanged = false
  const profiles = store.profiles.map((profile) => {
    const canonicalId = (spellId: string) => aliases.get(spellId) ?? spellId

    const bookSpells = profile.bookSpells.map((entry) => {
      const spellId = canonicalId(entry.spellId)
      return spellId === entry.spellId ? entry : { ...entry, spellId }
    })
    const preparedSpells = profile.preparedSpells.map((entry) => {
      const spellId = canonicalId(entry.spellId)
      return spellId === entry.spellId ? entry : { ...entry, spellId }
    })

    const changed =
      bookSpells.some((entry, index) => entry !== profile.bookSpells[index]) ||
      preparedSpells.some((entry, index) => entry !== profile.preparedSpells[index])
    if (!changed) {
      return profile
    }
    storeChanged = true
    return { ...profile, bookSpells, preparedSpells }
  })

  return storeChanged ? { ...store, profiles } : store
}
