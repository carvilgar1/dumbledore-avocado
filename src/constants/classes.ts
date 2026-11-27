import type { CastingMode } from '../types/spellbook'
import { CASTER_CLASS_DEFINITIONS } from './taxonomy'

export type CasterClass = {
  id: string
  es: string
  en: string
  casting: CastingMode
}

// Ids match the class names used in the spell data so a class maps straight to its spell
// levels. All the labels live in taxonomy.ts, the single source of truth for display text.
export const CASTER_CLASSES: readonly CasterClass[] = CASTER_CLASS_DEFINITIONS.map((definition) => ({
  id: definition.id,
  es: definition.name.es,
  en: definition.name.en,
  casting: definition.casting,
}))

export const CHARACTER_LEVELS = Array.from({ length: 20 }, (_, index) => index + 1)
