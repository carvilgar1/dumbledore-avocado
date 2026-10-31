import { STAT_ORDER } from '../constants/spellData'
import type { SpellContentBlock, SpellRow } from '../types/spell'
import { asText, isPlainObject, normalizeLooseText } from '../utils/text'
import { buildLevelClassTags, extractClassLevelPairs } from './spellClassification'

export function isBoilerplateParagraph(text: string): boolean {
  const normalized = normalizeLooseText(text)
  return (
    normalized.startsWith('any spell whose name begins with') ||
    normalized.includes('is alphabetized in this chapter according to the second word of the spell name')
  )
}

export function extractSchoolBase(value: string): string {
  const text = asText(value)
  const cutIndexes = [text.indexOf('('), text.indexOf('[')].filter((index) => index >= 0)
  return cutIndexes.length > 0 ? text.slice(0, Math.min(...cutIndexes)).trim() : text
}

const KNOWN_SCHOOLS = [
  'abjuration',
  'conjuration',
  'divination',
  'enchantment',
  'evocation',
  'illusion',
  'necromancy',
  'transmutation',
  'universal',
]

// Stable key used by the stylesheet to colour-code each school.
export function schoolKey(schoolBase: string): string {
  const key = schoolBase.toLowerCase()
  return KNOWN_SCHOOLS.includes(key) ? key : 'other'
}

export function extractDescriptorsFromSchool(value: string): string[] {
  const descriptors = Array.from(asText(value).matchAll(/\[([^\]]+)\]/g)).flatMap((match) =>
    match[1]
      .split(',')
      .map(asText)
      .filter(Boolean),
  )
  return Array.from(new Set(descriptors))
}

function blockTexts(block: SpellContentBlock): string[] {
  const type = asText(block.type).toLowerCase()

  if (type === 'paragraph') {
    return [asText(block.text)]
  }
  if (type === 'list' && Array.isArray(block.items)) {
    return block.items.map(asText)
  }
  if (type === 'table' && Array.isArray(block.rows)) {
    return block.rows.flatMap((row) => {
      const cells = isPlainObject(row) ? (row as SpellRow).cells : null
      return Array.isArray(cells) ? cells.map(asText) : []
    })
  }
  return []
}

export function extractContentSearchText(content: SpellContentBlock[]): string {
  return content
    .flatMap(blockTexts)
    .filter((text) => text && !isBoilerplateParagraph(text))
    .join(' ')
}

function formatStatValue(key: string, value: unknown): string {
  if (key !== 'Level') {
    return asText(value)
  }

  const pairs = extractClassLevelPairs(value)
  if (pairs.length === 0) {
    return asText(value)
  }
  return Array.from(new Set(buildLevelClassTags(pairs).map((tag) => tag.label))).join(', ')
}

export function orderedStats(stats: Record<string, unknown>): Array<[string, string]> {
  const rank = (key: string) => {
    const index = STAT_ORDER.indexOf(key)
    return index >= 0 ? index : STAT_ORDER.length
  }

  return Object.entries(stats)
    .map(([rawKey, value]): [string, string] => {
      const key = asText(rawKey)
      return [key, formatStatValue(key, value)]
    })
    .filter(([key, value]) => key && value)
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
}
