import { STORAGE_KEYS } from '../constants/config'
import type { UiText } from '../i18n'
import type { SpellbookProfile, SpellbookStore } from '../types/spellbook'
import { asText, isPlainObject } from '../utils/text'
import { normalizeProfile } from './spellbookProfile'

const EXPORT_VERSION = 2

type ProfileNamer = UiText['characterDefaultName']

export function createEmptyStore(): SpellbookStore {
  return { activeProfileId: null, profiles: [] }
}

function parseStore(raw: unknown, nameProfile: ProfileNamer): SpellbookStore | null {
  if (!isPlainObject(raw) || !Array.isArray(raw.profiles)) {
    return null
  }

  const profiles = raw.profiles.map((profile, index) => normalizeProfile(profile, nameProfile(index + 1)))
  const requestedId = asText(raw.activeProfileId)
  const activeProfileId = profiles.some((profile) => profile.id === requestedId) ? requestedId : (profiles[0]?.id ?? null)

  return { activeProfileId, profiles }
}

export function loadStore(nameProfile: ProfileNamer): SpellbookStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.spellbook)
    return (raw && parseStore(JSON.parse(raw), nameProfile)) || createEmptyStore()
  } catch {
    return createEmptyStore()
  }
}

export function saveStore(store: SpellbookStore): void {
  localStorage.setItem(STORAGE_KEYS.spellbook, JSON.stringify(store))
}

// Imported characters replace those with the same id and are appended otherwise.
export function mergeStores(current: SpellbookStore, imported: SpellbookStore): SpellbookStore {
  const importedById = new Map(imported.profiles.map((profile) => [profile.id, profile]))
  const kept = current.profiles.map((profile) => importedById.get(profile.id) ?? profile)
  const keptIds = new Set(kept.map((profile) => profile.id))
  const added = imported.profiles.filter((profile) => !keptIds.has(profile.id))

  return { activeProfileId: imported.activeProfileId ?? current.activeProfileId, profiles: [...kept, ...added] }
}

function toFileSlug(value: string): string {
  return value.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'spellbook'
}

export function downloadProfiles(profiles: SpellbookProfile[], activeProfileId: string | null, fileLabel: string): void {
  const payload = {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    spellbookStore: { activeProfileId, profiles },
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `${toFileSlug(fileLabel)}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

export async function readStoreFromFile(file: File, text: UiText): Promise<SpellbookStore> {
  const parsed = JSON.parse(await file.text()) as unknown
  const source = isPlainObject(parsed) ? (parsed.spellbookStore ?? parsed) : null
  const store = parseStore(source, text.characterDefaultName)

  if (!store || store.profiles.length === 0) {
    throw new Error(text.invalidImportFormat)
  }
  return store
}
