import { findSchoolKey } from '../constants/taxonomy'
import type { QueryFilters, QueryTokenKey } from '../types/query'
import { stripTermQuotes } from '../utils/text'
import { normalizeClassQuery } from './spellClassification'

// Accepted token names. The canonical English key is always written back by the filters;
// the Spanish aliases only make hand-typed queries work in either language.
const QUERY_KEYS: Record<QueryTokenKey, readonly string[]> = {
  source: ['source', 'src', 'fuente'],
  school: ['school', 'sch', 'escuela'],
  class: ['class', 'cls', 'clase'],
  level: ['level', 'lvl', 'nivel'],
}

const KEY_BY_ALIAS = new Map<string, QueryTokenKey>()
for (const key of Object.keys(QUERY_KEYS) as QueryTokenKey[]) {
  for (const alias of QUERY_KEYS[key]) {
    KEY_BY_ALIAS.set(alias, key)
  }
}

// Captures school values with spaces/symbols, e.g. school=Illusion (Phantasm) [Fear, Mind-Affecting]
const SCHOOL_TOKEN_PATTERN = /(?:^|\s)(?:school|sch|escuela)\s*[:=]\s*("[^"]+"|.+?)(?=\s+[a-zA-Z]+\s*[:=]|$)/i

function splitQueryTerms(input: string): string[] {
  return input.match(/"[^"]+"|\S+/g) ?? []
}

function tokenKeyOf(term: string): string | null {
  const match = term.match(/^([a-zA-Z]+)\s*[:=]/)
  return match ? match[1].toLowerCase() : null
}

function isTokenOfKey(term: string, key: QueryTokenKey): boolean {
  const prefix = tokenKeyOf(term)
  return prefix != null && KEY_BY_ALIAS.get(prefix) === key
}

// School values are stored as canonical keys: `school=Evocación` and `school=evocation`
// select the same spells in both datasets.
function normalizeSchoolQuery(value: string): string {
  return findSchoolKey(value) ?? value
}

export function parseSearchQuery(input: string): QueryFilters {
  const filters: QueryFilters = { source: null, school: null, className: null, level: null, freeText: '' }
  const freeTextTerms: string[] = []

  const schoolMatch = input.match(SCHOOL_TOKEN_PATTERN)
  if (schoolMatch) {
    filters.school = normalizeSchoolQuery(stripTermQuotes(schoolMatch[1]))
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

    switch (KEY_BY_ALIAS.get(match[1].toLowerCase())) {
      case 'source':
        filters.source = value
        break
      case 'school':
        filters.school = normalizeSchoolQuery(value)
        break
      case 'class':
        filters.className = normalizeClassQuery(value)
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

  filters.freeText = freeTextTerms.join(' ').trim()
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
