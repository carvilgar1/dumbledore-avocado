export type SlotMap = Record<string, number>

export type CastingMode = 'spontaneous' | 'prepared'

export type CustomMetamagicFeat = {
  id: string
  name: string
  levelCost: number
}

export type MetamagicOption = {
  id: string
  name: string
  description: string
  levelCost: number
  isVariable: boolean
}

export type AppliedMetamagic = {
  featId: string
  // Only stored for custom feats so the label survives if the feat is later deleted.
  name: string
  levelCost: number
}

// A spell written in the character's book; the only spells it can prepare or cast.
export type BookEntry = {
  id: string
  spellId: string
  name: string
  level: number
}

export type PreparedSpell = {
  id: string
  bookEntryId: string
  spellId: string
  name: string
  baseLevel: number
  level: number
  metamagic: AppliedMetamagic[]
  consumed: boolean
}

export type SpellCastRecord = {
  id: string
  spellEntryId: string
  spellName: string
  level: number
  metamagic: AppliedMetamagic[]
  castAt: string
}

export type SpellbookProfile = {
  id: string
  name: string
  className: string
  characterLevel: number
  isPreparedSpellcasting: boolean
  slotsPerDay: SlotMap
  spentSlots: SlotMap
  metamagicFeatIds: string[]
  customMetamagic: CustomMetamagicFeat[]
  bookSpells: BookEntry[]
  preparedSpells: PreparedSpell[]
  castHistory: SpellCastRecord[]
}

export type SpellbookStore = {
  activeProfileId: string | null
  profiles: SpellbookProfile[]
}

export type ProfileDetails = {
  name: string
  className: string
  characterLevel: number
}

export type SlotStatus = {
  slots: number
  spent: number
  remaining: number
}

export type PrepareError = 'noSlots' | 'levelTooHigh'
