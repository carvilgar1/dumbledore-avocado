import type { SpellLevelTag } from '../types/spell'
import type { CastingMode } from '../types/spellbook'
import type { UiLanguage } from '../types/ui'
import { foldText } from '../utils/text'

// Single source of truth for the *visual* side of the spell taxonomy. The dataset only
// stores canonical ids ("Sorcerer", "Wizard", "Fire", school keys); every label,
// abbreviation and query alias lives here and is resolved with the selected locale.

type LocalizedLabel = Record<UiLanguage, string>

export type CasterClassDefinition = {
  // Canonical id: used by the dataset, saved characters and query tokens.
  id: string
  name: LocalizedLabel
  abbr: LocalizedLabel
  casting: CastingMode
  // Extra accepted tokens for advanced queries (canonical id and both names always work).
  aliases?: string[]
}

export type DomainDefinition = {
  id: string
  name: LocalizedLabel
  aliases?: string[]
}

export type SchoolDefinition = {
  key: string
  name: LocalizedLabel
  aliases?: string[]
}

export const CASTER_CLASS_DEFINITIONS: readonly CasterClassDefinition[] = [
  {
    id: 'Assassin',
    name: { es: 'Asesino', en: 'Assassin' },
    abbr: { es: 'As', en: 'Ass' },
    casting: 'spontaneous',
    aliases: ['ass'],
  },
  {
    id: 'Bard',
    name: { es: 'Bardo', en: 'Bard' },
    abbr: { es: 'Brd', en: 'Brd' },
    casting: 'spontaneous',
    aliases: ['brd'],
  },
  {
    id: 'Blackguard',
    name: { es: 'Guardia negra', en: 'Blackguard' },
    abbr: { es: 'GN', en: 'Blackguard' },
    casting: 'prepared',
    aliases: ['guardianegro'],
  },
  {
    id: 'Cleric',
    name: { es: 'Clérigo', en: 'Cleric' },
    abbr: { es: 'Clr', en: 'Clr' },
    casting: 'prepared',
    aliases: ['clr'],
  },
  {
    id: 'Druid',
    name: { es: 'Druida', en: 'Druid' },
    abbr: { es: 'Drd', en: 'Drd' },
    casting: 'prepared',
    aliases: ['drd'],
  },
  {
    id: 'Paladin',
    name: { es: 'Paladín', en: 'Paladin' },
    abbr: { es: 'Pal', en: 'Pal' },
    casting: 'prepared',
    aliases: ['pal', 'pld'],
  },
  {
    id: 'Ranger',
    name: { es: 'Explorador', en: 'Ranger' },
    abbr: { es: 'Exp', en: 'Rgr' },
    casting: 'prepared',
    aliases: ['rgr', 'exp'],
  },
  {
    id: 'Sorcerer',
    name: { es: 'Hechicero', en: 'Sorcerer' },
    abbr: { es: 'Hcr', en: 'Sor' },
    casting: 'spontaneous',
    aliases: ['sor', 'hcr'],
  },
  {
    id: 'Warmage',
    name: { es: 'Mago de guerra', en: 'Warmage' },
    abbr: { es: 'MdG', en: 'Warmage' },
    casting: 'spontaneous',
  },
  {
    id: 'Wizard',
    name: { es: 'Mago', en: 'Wizard' },
    abbr: { es: 'Mag', en: 'Wiz' },
    casting: 'prepared',
    aliases: ['wiz', 'mag'],
  },
  {
    id: 'Wujen',
    name: { es: 'Wu jen', en: 'Wu Jen' },
    abbr: { es: 'Wuj', en: 'Wujen' },
    casting: 'prepared',
    aliases: ['wujen', 'wu jen'],
  },
]

// Domains filter and display like classes but can never be a character's class.
export const DOMAIN_DEFINITIONS: readonly DomainDefinition[] = [
  { id: 'Air', name: { es: 'Aire', en: 'Air' } },
  { id: 'Animal', name: { es: 'Animal', en: 'Animal' } },
  { id: 'Chaos', name: { es: 'Caos', en: 'Chaos' } },
  { id: 'Death', name: { es: 'Muerte', en: 'Death' } },
  { id: 'Destruction', name: { es: 'Destrucción', en: 'Destruction' } },
  { id: 'Earth', name: { es: 'Tierra', en: 'Earth' } },
  { id: 'Evil', name: { es: 'Mal', en: 'Evil' }, aliases: ['maligno'] },
  { id: 'Fire', name: { es: 'Fuego', en: 'Fire' } },
  { id: 'Good', name: { es: 'Bien', en: 'Good' }, aliases: ['bueno'] },
  { id: 'Healing', name: { es: 'Curación', en: 'Healing' } },
  { id: 'Knowledge', name: { es: 'Saber', en: 'Knowledge' } },
  { id: 'Law', name: { es: 'Ley', en: 'Law' }, aliases: ['legal'] },
  { id: 'Luck', name: { es: 'Suerte', en: 'Luck' } },
  { id: 'Magic', name: { es: 'Magia', en: 'Magic' } },
  { id: 'Plant', name: { es: 'Vegetal', en: 'Plant' } },
  { id: 'Protection', name: { es: 'Protección', en: 'Protection' } },
  { id: 'Strength', name: { es: 'Fuerza', en: 'Strength' } },
  { id: 'Sun', name: { es: 'Sol', en: 'Sun' } },
  { id: 'Travel', name: { es: 'Viaje', en: 'Travel' } },
  { id: 'Trickery', name: { es: 'Superchería', en: 'Trickery' } },
  { id: 'War', name: { es: 'Guerra', en: 'War' } },
  { id: 'Water', name: { es: 'Agua', en: 'Water' } },
]

export const SCHOOL_DEFINITIONS: readonly SchoolDefinition[] = [
  { key: 'abjuration', name: { es: 'Abjuración', en: 'Abjuration' } },
  { key: 'conjuration', name: { es: 'Conjuración', en: 'Conjuration' } },
  { key: 'divination', name: { es: 'Adivinación', en: 'Divination' } },
  { key: 'enchantment', name: { es: 'Encantamiento', en: 'Enchantment' } },
  { key: 'evocation', name: { es: 'Evocación', en: 'Evocation' } },
  { key: 'illusion', name: { es: 'Ilusión', en: 'Illusion' } },
  { key: 'necromancy', name: { es: 'Nigromancia', en: 'Necromancy' } },
  { key: 'transmutation', name: { es: 'Transmutación', en: 'Transmutation' } },
  { key: 'universal', name: { es: 'Universal', en: 'Universal' } },
]

const CLASS_BY_ID = new Map(CASTER_CLASS_DEFINITIONS.map((definition) => [definition.id, definition]))
const DOMAIN_BY_ID = new Map(DOMAIN_DEFINITIONS.map((definition) => [definition.id, definition]))
const SCHOOL_BY_KEY = new Map(SCHOOL_DEFINITIONS.map((definition) => [definition.key, definition]))

// Folded, space-free token -> canonical id. Both languages and both abbreviations resolve
// to the same id, so a filter means the same thing whatever dataset or locale is loaded.
const QUERY_ID_BY_TOKEN = new Map<string, string>()
const SCHOOL_KEY_BY_TOKEN = new Map<string, string>()

function tokenKey(value: string): string {
  return foldText(value).replace(/\s+/g, '')
}

function register(map: Map<string, string>, token: string, id: string): void {
  const key = tokenKey(token)
  if (key && !map.has(key)) {
    map.set(key, id)
  }
}

for (const definition of CASTER_CLASS_DEFINITIONS) {
  const tokens = [definition.id, definition.name.es, definition.name.en, definition.abbr.es, definition.abbr.en]
  tokens.push(...(definition.aliases ?? []))
  tokens.forEach((token) => register(QUERY_ID_BY_TOKEN, token, definition.id))
}

for (const definition of DOMAIN_DEFINITIONS) {
  const tokens = [definition.id, definition.name.es, definition.name.en, ...(definition.aliases ?? [])]
  tokens.forEach((token) => register(QUERY_ID_BY_TOKEN, token, definition.id))
}

for (const definition of SCHOOL_DEFINITIONS) {
  const tokens = [definition.key, definition.name.es, definition.name.en, ...(definition.aliases ?? [])]
  tokens.forEach((token) => register(SCHOOL_KEY_BY_TOKEN, token, definition.key))
}

export function className(classId: string, language: UiLanguage): string {
  return CLASS_BY_ID.get(classId)?.name[language] ?? classId
}

export function classAbbreviation(classId: string, language: UiLanguage): string {
  return CLASS_BY_ID.get(classId)?.abbr[language] ?? classId
}

export function domainName(domainId: string, language: UiLanguage): string {
  return DOMAIN_BY_ID.get(domainId)?.name[language] ?? domainId
}

// The class filter lists classes and domains together; both resolve to canonical ids.
export function classOrDomainName(id: string, language: UiLanguage): string {
  return CLASS_BY_ID.get(id)?.name[language] ?? DOMAIN_BY_ID.get(id)?.name[language] ?? id
}

// Null when the key has no dictionary entry (unknown school: the caller falls back to the
// label stored in the dataset).
export function schoolName(schoolKey: string, language: UiLanguage): string | null {
  return SCHOOL_BY_KEY.get(schoolKey)?.name[language] ?? null
}

export function findClassOrDomainId(raw: string): string | null {
  return QUERY_ID_BY_TOKEN.get(tokenKey(raw)) ?? null
}

export function findSchoolKey(raw: string): string | null {
  return SCHOOL_KEY_BY_TOKEN.get(tokenKey(raw)) ?? null
}

// "Sor/Wiz 3" in English, "Hcr/Mag 3" in Spanish, "Fuego 2" for domains.
export function levelTagLabel(tag: SpellLevelTag, language: UiLanguage): string {
  if (tag.domain) {
    return `${domainName(tag.domain, language)} ${tag.level}`
  }
  const names = (tag.classes ?? []).map((classId) => classAbbreviation(classId, language))
  return `${names.join('/')} ${tag.level}`
}

// Terms folded into the free-text index so searching "hechicero" or "Hcr" finds
// sorcerer spells in the Spanish dataset.
export function classSearchTerms(classId: string, language: UiLanguage): string[] {
  const definition = CLASS_BY_ID.get(classId)
  return definition ? [definition.name[language], definition.abbr[language]] : []
}

export function domainSearchTerms(domainId: string, language: UiLanguage): string[] {
  const definition = DOMAIN_BY_ID.get(domainId)
  return definition ? [definition.name[language]] : []
}
