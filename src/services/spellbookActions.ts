import { CAST_HISTORY_LIMIT, SPELL_LEVEL_MIN, SPELL_LEVELS } from '../constants/config'
import type { SpellViewModel } from '../types/spell'
import type {
  AppliedMetamagic,
  BookEntry,
  PrepareError,
  PreparedSpell,
  SpellbookProfile,
  SpellCastRecord,
} from '../types/spellbook'
import { makeClientId } from '../utils/id'
import { metamagicCost } from './metamagic'
import { getRemainingSlots, getSlotStatus, isValidLevel, slotKey } from './spellbookProfile'

export function isInBook(profile: SpellbookProfile, spellId: string, level?: number): boolean {
  return profile.bookSpells.some(
    (entry) => entry.spellId === spellId && (level == null || entry.level === level),
  )
}

export function addToBook(profile: SpellbookProfile, spell: SpellViewModel, level: number): SpellbookProfile {
  const entry: BookEntry = { id: makeClientId('book'), spellId: spell.id, name: spell.name, level }
  return { ...profile, bookSpells: [...profile.bookSpells, entry] }
}

// Removing a spell from the book also drops the copies prepared from it.
export function removeFromBook(profile: SpellbookProfile, bookEntryId: string): SpellbookProfile {
  return {
    ...profile,
    bookSpells: profile.bookSpells.filter((entry) => entry.id !== bookEntryId),
    preparedSpells: profile.preparedSpells.filter((entry) => entry.bookEntryId !== bookEntryId),
  }
}

export function validatePreparation(
  profile: SpellbookProfile,
  baseLevel: number,
  metamagic: AppliedMetamagic[],
): PrepareError | null {
  const slotLevel = baseLevel + metamagicCost(metamagic)
  if (!isValidLevel(slotLevel)) {
    return 'levelTooHigh'
  }
  return getSlotStatus(profile, slotLevel).slots > 0 ? null : 'noSlots'
}

export function prepareFromBook(
  profile: SpellbookProfile,
  bookEntry: BookEntry,
  metamagic: AppliedMetamagic[],
): SpellbookProfile {
  const prepared: PreparedSpell = {
    id: makeClientId('prepared'),
    bookEntryId: bookEntry.id,
    spellId: bookEntry.spellId,
    name: bookEntry.name,
    baseLevel: bookEntry.level,
    level: bookEntry.level + metamagicCost(metamagic),
    metamagic,
    consumed: false,
  }
  return { ...profile, preparedSpells: [...profile.preparedSpells, prepared] }
}

export function unprepare(profile: SpellbookProfile, preparedId: string): SpellbookProfile {
  return { ...profile, preparedSpells: profile.preparedSpells.filter((entry) => entry.id !== preparedId) }
}

// Drops the most recent copy of a book entry, preferring one that has not been cast yet.
export function unprepareOneCopy(profile: SpellbookProfile, bookEntryId: string): SpellbookProfile {
  const copies = profile.preparedSpells.filter((entry) => entry.bookEntryId === bookEntryId).reverse()
  const target = copies.find((entry) => !entry.consumed) ?? copies[0]
  return target ? unprepare(profile, target.id) : profile
}

function spendSlot(
  profile: SpellbookProfile,
  slotLevel: number,
  record: Omit<SpellCastRecord, 'id' | 'castAt' | 'level'>,
): SpellbookProfile {
  const key = slotKey(slotLevel)
  const castRecord: SpellCastRecord = {
    ...record,
    id: makeClientId('cast'),
    level: slotLevel,
    castAt: new Date().toISOString(),
  }
  return {
    ...profile,
    spentSlots: { ...profile.spentSlots, [key]: (Number(profile.spentSlots[key]) || 0) + 1 },
    castHistory: [castRecord, ...profile.castHistory].slice(0, CAST_HISTORY_LIMIT),
  }
}

export function canCastPrepared(profile: SpellbookProfile, prepared: PreparedSpell): boolean {
  return !prepared.consumed && getRemainingSlots(profile, prepared.level) > 0
}

export function castPrepared(profile: SpellbookProfile, preparedId: string): SpellbookProfile {
  const prepared = profile.preparedSpells.find((entry) => entry.id === preparedId)
  if (!prepared || !canCastPrepared(profile, prepared)) {
    return profile
  }

  const spent = spendSlot(profile, prepared.level, {
    spellEntryId: prepared.id,
    spellName: prepared.name,
    metamagic: prepared.metamagic,
  })
  return {
    ...spent,
    preparedSpells: spent.preparedSpells.map((entry) => (entry.id === preparedId ? { ...entry, consumed: true } : entry)),
  }
}

// Spontaneous casters spend any free slot at or above the spell level plus its metamagic cost.
export function castFromBook(
  profile: SpellbookProfile,
  bookEntryId: string,
  slotLevel: number,
  metamagic: AppliedMetamagic[],
): SpellbookProfile {
  const entry = profile.bookSpells.find((item) => item.id === bookEntryId)
  if (!entry || slotLevel < entry.level + metamagicCost(metamagic) || getRemainingSlots(profile, slotLevel) <= 0) {
    return profile
  }
  return spendSlot(profile, slotLevel, { spellEntryId: entry.id, spellName: entry.name, metamagic })
}

export function freeSlotLevelsFrom(profile: SpellbookProfile, minLevel: number): number[] {
  return SPELL_LEVELS.filter((level) => level >= minLevel && getRemainingSlots(profile, level) > 0)
}

export function groupByLevel<T extends { level: number; name: string }>(items: T[]): Array<[number, T[]]> {
  const grouped = new Map<number, T[]>()
  items.forEach((item) => grouped.set(item.level, [...(grouped.get(item.level) ?? []), item]))
  grouped.forEach((entries) => entries.sort((a, b) => a.name.localeCompare(b.name)))
  return [...grouped.entries()].sort(([a], [b]) => a - b)
}

// The level the character's class has for this spell; otherwise the highest level any class has.
export function resolveBookLevel(spell: SpellViewModel, className: string): number {
  const classLevel = spell.classLevels.find((entry) => entry.className === className)?.level
  if (classLevel != null && isValidLevel(classLevel)) {
    return classLevel
  }

  const levels = spell.classLevels.map((entry) => entry.level).filter(isValidLevel)
  return levels.length > 0 ? Math.max(...levels) : SPELL_LEVEL_MIN
}
