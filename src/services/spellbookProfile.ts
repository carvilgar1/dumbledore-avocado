import { SPELL_LEVEL_MAX, SPELL_LEVEL_MIN, SPELL_LEVELS } from '../constants/config'
import type {
  BookEntry,
  CustomMetamagicFeat,
  PreparedSpell,
  ProfileDetails,
  SlotMap,
  SlotStatus,
  SpellbookProfile,
  SpellCastRecord,
} from '../types/spellbook'
import { makeClientId } from '../utils/id'
import { asText, isPlainObject } from '../utils/text'
import { clampCharacterLevel, findCasterClass, parseLegacyClassLabel } from './casterClass'
import { normalizeAppliedMetamagic } from './metamagic'

export const slotKey = (level: number) => String(level)

export const isValidLevel = (level: number) =>
  Number.isInteger(level) && level >= SPELL_LEVEL_MIN && level <= SPELL_LEVEL_MAX

export function createEmptySlotMap(): SlotMap {
  return Object.fromEntries(SPELL_LEVELS.map((level) => [slotKey(level), 0]))
}

function normalizeSlotMap(raw: unknown): SlotMap {
  const slots = createEmptySlotMap()
  if (!isPlainObject(raw)) {
    return slots
  }

  SPELL_LEVELS.forEach((level) => {
    const value = Number(raw[slotKey(level)])
    if (Number.isFinite(value) && value >= 0) {
      slots[slotKey(level)] = Math.floor(value)
    }
  })
  return slots
}

export function createProfile(name: string, isPreparedSpellcasting = false, className = '', characterLevel = 1): SpellbookProfile {
  return {
    id: makeClientId('profile'),
    name,
    className,
    characterLevel,
    isPreparedSpellcasting,
    slotsPerDay: createEmptySlotMap(),
    spentSlots: createEmptySlotMap(),
    metamagicFeatIds: [],
    customMetamagic: [],
    bookSpells: [],
    preparedSpells: [],
    castHistory: [],
  }
}

function normalizeBookEntry(raw: unknown): BookEntry | null {
  if (!isPlainObject(raw)) {
    return null
  }
  const name = asText(raw.name)
  const level = Number(raw.level)
  return name && isValidLevel(level)
    ? { id: asText(raw.id) || makeClientId('book'), spellId: asText(raw.spellId) || name.toLowerCase(), name, level }
    : null
}

function normalizePrepared(raw: unknown): PreparedSpell | null {
  if (!isPlainObject(raw)) {
    return null
  }

  const name = asText(raw.name)
  const level = Number(raw.level)
  if (!name || !isValidLevel(level)) {
    return null
  }

  const baseLevel = Number(raw.baseLevel)
  return {
    id: asText(raw.id) || makeClientId('prepared'),
    bookEntryId: asText(raw.bookEntryId),
    spellId: asText(raw.spellId) || name.toLowerCase(),
    name,
    baseLevel: isValidLevel(baseLevel) ? baseLevel : level,
    level,
    metamagic: normalizeAppliedMetamagic(raw.metamagic),
    consumed: Boolean(raw.consumed),
  }
}

function normalizeCastRecord(raw: unknown): SpellCastRecord | null {
  if (!isPlainObject(raw)) {
    return null
  }

  const spellName = asText(raw.spellName)
  const level = Number(raw.level)
  if (!spellName || !Number.isFinite(level)) {
    return null
  }

  return {
    id: asText(raw.id) || makeClientId('cast'),
    spellEntryId: asText(raw.spellEntryId),
    spellName,
    level,
    metamagic: normalizeAppliedMetamagic(raw.metamagic),
    castAt: asText(raw.castAt) || new Date().toISOString(),
  }
}

function normalizeCustomFeat(raw: unknown): CustomMetamagicFeat | null {
  if (!isPlainObject(raw)) {
    return null
  }
  const name = asText(raw.name)
  const levelCost = Number(raw.levelCost)
  return name && Number.isFinite(levelCost)
    ? { id: asText(raw.id) || makeClientId('metamagic'), name, levelCost: Math.max(0, Math.floor(levelCost)) }
    : null
}

function normalizeList<T>(raw: unknown, normalizeItem: (item: unknown) => T | null): T[] {
  return Array.isArray(raw) ? raw.map(normalizeItem).filter((item): item is T => item != null) : []
}

// Profiles saved before books existed kept their known spells as prepared entries.
function deriveBookFromPrepared(prepared: PreparedSpell[]): BookEntry[] {
  const unique = new Map(prepared.map((entry) => [`${entry.spellId}@${entry.baseLevel}`, entry]))
  return [...unique.values()].map((entry) => ({
    id: makeClientId('book'),
    spellId: entry.spellId,
    name: entry.name,
    level: entry.baseLevel,
  }))
}

function linkPreparedToBook(prepared: PreparedSpell[], book: BookEntry[]): PreparedSpell[] {
  return prepared.flatMap((entry) => {
    const owner =
      book.find((item) => item.id === entry.bookEntryId) ??
      book.find((item) => item.spellId === entry.spellId && item.level === entry.baseLevel) ??
      book.find((item) => item.spellId === entry.spellId)
    return owner ? [{ ...entry, bookEntryId: owner.id }] : []
  })
}

export function normalizeProfile(raw: unknown, fallbackName: string): SpellbookProfile {
  const source = isPlainObject(raw) ? raw : {}
  const defaults = createProfile(asText(source.name) || fallbackName, Boolean(source.isPreparedSpellcasting))
  const prepared = normalizeList(source.preparedSpells, normalizePrepared)
  const book = Array.isArray(source.bookSpells)
    ? normalizeList(source.bookSpells, normalizeBookEntry)
    : deriveBookFromPrepared(prepared)

  const legacyClass = parseLegacyClassLabel(source.classLabel)

  return {
    ...defaults,
    id: asText(source.id) || defaults.id,
    className: findCasterClass(asText(source.className))?.id ?? legacyClass.className,
    characterLevel: source.characterLevel != null ? clampCharacterLevel(source.characterLevel) : legacyClass.characterLevel,
    slotsPerDay: normalizeSlotMap(source.slotsPerDay),
    spentSlots: normalizeSlotMap(source.spentSlots),
    metamagicFeatIds: Array.isArray(source.metamagicFeatIds) ? source.metamagicFeatIds.map(asText).filter(Boolean) : [],
    customMetamagic: normalizeList(source.customMetamagic, normalizeCustomFeat),
    bookSpells: book,
    preparedSpells: defaults.isPreparedSpellcasting ? linkPreparedToBook(prepared, book) : [],
    castHistory: normalizeList(source.castHistory, normalizeCastRecord),
  }
}

export function updateProfileDetails(profile: SpellbookProfile, details: ProfileDetails): SpellbookProfile {
  return {
    ...profile,
    name: details.name.trim() || profile.name,
    className: details.className,
    characterLevel: clampCharacterLevel(details.characterLevel),
  }
}

export function duplicateProfile(profile: SpellbookProfile, name: string): SpellbookProfile {
  return { ...(JSON.parse(JSON.stringify(profile)) as SpellbookProfile), id: makeClientId('profile'), name }
}

export function getSlotStatus(profile: SpellbookProfile, level: number): SlotStatus {
  const slots = Number(profile.slotsPerDay[slotKey(level)]) || 0
  const spent = Number(profile.spentSlots[slotKey(level)]) || 0
  return { slots, spent: Math.min(spent, slots), remaining: Math.max(0, slots - spent) }
}

export function getRemainingSlots(profile: SpellbookProfile, level: number): number {
  return getSlotStatus(profile, level).remaining
}

export function getSlotTotals(profile: SpellbookProfile): SlotStatus {
  return SPELL_LEVELS.map((level) => getSlotStatus(profile, level)).reduce(
    (total, status) => ({
      slots: total.slots + status.slots,
      spent: total.spent + status.spent,
      remaining: total.remaining + status.remaining,
    }),
    { slots: 0, spent: 0, remaining: 0 },
  )
}

export function adjustSlotsPerDay(profile: SpellbookProfile, level: number, delta: number): SpellbookProfile {
  const next = Math.max(0, getSlotStatus(profile, level).slots + delta)
  return { ...profile, slotsPerDay: { ...profile.slotsPerDay, [slotKey(level)]: next } }
}

export function restProfile(profile: SpellbookProfile): SpellbookProfile {
  return {
    ...profile,
    spentSlots: createEmptySlotMap(),
    preparedSpells: profile.preparedSpells.map((entry) => ({ ...entry, consumed: false })),
  }
}

// Keeps identity (name, class, level, caster type, known metamagic); clears slots, book, preparations and history.
export function resetProfile(profile: SpellbookProfile): SpellbookProfile {
  return {
    ...createProfile(profile.name, profile.isPreparedSpellcasting, profile.className, profile.characterLevel),
    id: profile.id,
    metamagicFeatIds: profile.metamagicFeatIds,
    customMetamagic: profile.customMetamagic,
  }
}
