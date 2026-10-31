import type { CastingMode } from '../types/spellbook'

export type CasterClass = {
  id: string
  es: string
  en: string
  casting: CastingMode
}

// Ids match the class names used in the spell data so a class maps straight to its spell levels.
export const CASTER_CLASSES: readonly CasterClass[] = [
  { id: 'Assassin', es: 'Asesino', en: 'Assassin', casting: 'spontaneous' },
  { id: 'Bard', es: 'Bardo', en: 'Bard', casting: 'spontaneous' },
  { id: 'Blackguard', es: 'Guardia negro', en: 'Blackguard', casting: 'prepared' },
  { id: 'Cleric', es: 'Clérigo', en: 'Cleric', casting: 'prepared' },
  { id: 'Druid', es: 'Druida', en: 'Druid', casting: 'prepared' },
  { id: 'Paladin', es: 'Paladín', en: 'Paladin', casting: 'prepared' },
  { id: 'Ranger', es: 'Explorador', en: 'Ranger', casting: 'prepared' },
  { id: 'Sorcerer', es: 'Hechicero', en: 'Sorcerer', casting: 'spontaneous' },
  { id: 'Warmage', es: 'Mago de guerra', en: 'Warmage', casting: 'spontaneous' },
  { id: 'Wizard', es: 'Mago', en: 'Wizard', casting: 'prepared' },
  { id: 'Wujen', es: 'Wu jen', en: 'Wu Jen', casting: 'prepared' },
]

export const CHARACTER_LEVELS = Array.from({ length: 20 }, (_, index) => index + 1)
