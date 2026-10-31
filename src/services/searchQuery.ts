import type { QueryFilters, QueryTokenKey } from '../types/query'
import { stripTermQuotes } from '../utils/text'
import { normalizeGroupClassName } from './spellClassification'

const QUERY_KEY_ALIASES: Record<string, QueryTokenKey> = {
  source: 'source',
  src: 'source',
  school: 'school',
  sch: 'school',
  class: 'class',
  cls: 'class',
  level: 'level',
  lvl: 'level',
}

// Captures school values with spaces/symbols, e.g. school=Illusion (Phantasm) [Fear, Mind-Affecting]
const SCHOOL_TOKEN_PATTERN = /(?:^|\s)(?:school|sch)\s*[:=]\s*("[^"]+"|.+?)(?=\s+[a-zA-Z]+\s*[:=]|$)/i

function splitQueryTerms(input: string): string[] {
  return input.match(/"[^"]+"|\S+/g) ?? []
}

function isTokenOfKey(term: string, key: QueryTokenKey): boolean {
  const lower = term.toLowerCase()
  return lower.startsWith(`${key}=`) || lower.startsWith(`${key}:`)
}

export function parseSearchQuery(input: string): QueryFilters {
  const filters: QueryFilters = { source: null, school: null, className: null, level: null, freeText: '' }
  const freeTextTerms: string[] = []

  const schoolMatch = input.match(SCHOOL_TOKEN_PATTERN)
  if (schoolMatch) {
    filters.school = stripTermQuotes(schoolMatch[1])
  }
  const remainingInput = schoolMatch ? input.replace(schoolMatch[0], ' ') : input

  for (const term of splitQueryTerms(remainingInput)) {
    const match = term.match(/^([a-zA-Z]+)\s*[:=]\s*(.+)$/)
    if (!match) {
      freeTextTerms.push(stripTermQuotes(term))
      continue
    }

    const value = stripTermQuotes(match[2])
    if (!value) {
      continue
    }

    switch (QUERY_KEY_ALIASES[match[1].toLowerCase()]) {
      case 'source':
        filters.source = value
        break
      case 'school':
        filters.school = value
        break
      case 'class':
        filters.className = normalizeGroupClassName(value)[0] ?? null
        break
      case 'level': {
        const level = Number.parseInt(value, 10)
        if (Number.isFinite(level)) {
          filters.level = level
        }
        break
      }
      default:
        freeTextTerms.push(stripTermQuotes(term))
    }
  }

  filters.freeText = freeTextTerms.join(' ').trim().toLowerCase()
  return filters
}

export function removeQueryToken(currentQuery: string, key: QueryTokenKey): string {
  const query = key === 'school' ? currentQuery.replace(SCHOOL_TOKEN_PATTERN, ' ') : currentQuery
  return splitQueryTerms(query)
    .filter((term) => !isTokenOfKey(term, key))
    .join(' ')
    .trim()
}

export function upsertQueryToken(currentQuery: string, key: QueryTokenKey, value: string): string {
  return `${removeQueryToken(currentQuery, key)} ${key}=${value}`.trim()
}
