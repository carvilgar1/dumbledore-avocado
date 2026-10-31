import { CASTER_CLASSES, CHARACTER_LEVELS } from '../constants/classes'
import type { UiText } from '../i18n'
import type { SpellbookProfile } from '../types/spellbook'
import type { UiLanguage } from '../types/ui'
import { asText } from '../utils/text'

export function findCasterClass(classId: string) {
  return CASTER_CLASSES.find((casterClass) => casterClass.id === classId)
}

export function casterClassName(classId: string, language: UiLanguage): string {
  return findCasterClass(classId)?.[language] ?? classId
}

export function clampCharacterLevel(value: unknown): number {
  const level = Math.floor(Number(value))
  return CHARACTER_LEVELS.includes(level) ? level : 1
}

export function characterSummary(profile: SpellbookProfile, language: UiLanguage, text: UiText): string {
  return profile.className
    ? `${casterClassName(profile.className, language)} ${profile.characterLevel}`
    : text.characterLevelOnly(profile.characterLevel)
}

// Older profiles stored a free-text label such as "Mago 7" or "Wizard 7".
export function parseLegacyClassLabel(label: unknown): { className: string; characterLevel: number } {
  const text = asText(label).toLowerCase()
  const match = CASTER_CLASSES.filter((casterClass) =>
    [casterClass.es, casterClass.en].some((name) => text.includes(name.toLowerCase())),
  ).sort((a, b) => b.es.length - a.es.length)[0]

  return { className: match?.id ?? '', characterLevel: clampCharacterLevel(text.match(/\d+/)?.[0]) }
}
