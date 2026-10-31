import { CLASS_ABBREVIATIONS, GROUP_CLASS_NAMES } from '../constants/spellData'
import type { ClassLevel, SpellLevelTag } from '../types/spell'
import { asText, isPlainObject } from '../utils/text'

export function normalizeGroupClassName(raw: string): string[] {
  const token = asText(raw).toLowerCase().replace(/\s+/g, '')
  if (!token) {
    return []
  }

  if (token.includes('/')) {
    return token.split('/').flatMap(normalizeGroupClassName)
  }

  return [GROUP_CLASS_NAMES[token] ?? token.charAt(0).toUpperCase() + token.slice(1)]
}

function toClassLevels(rawClass: string, level: number): ClassLevel[] {
  return normalizeGroupClassName(rawClass).map((className) => ({ className, level }))
}

export function extractClassLevelPairs(levelValue: unknown): ClassLevel[] {
  const entries = (Array.isArray(levelValue) ? levelValue : [levelValue]).filter(isPlainObject)

  if (entries.length > 0) {
    return entries.flatMap((entry) => {
      const level = Number.parseInt(asText(entry.level), 10)
      return Number.isFinite(level) ? toClassLevels(asText(entry.class), level) : []
    })
  }

  return asText(levelValue)
    .split(',')
    .flatMap((part) => {
      const match = asText(part).match(/([A-Za-z/ ]+)\s*(\d+)/)
      return match ? toClassLevels(asText(match[1]), Number.parseInt(match[2], 10)) : []
    })
}

export function classAbbreviation(className: string): string {
  return CLASS_ABBREVIATIONS[className] ?? className
}

export function buildLevelClassTags(classLevels: ClassLevel[]): SpellLevelTag[] {
  const grouped = new Map<number, Set<string>>()
  classLevels.forEach(({ className, level }) => {
    grouped.set(level, (grouped.get(level) ?? new Set<string>()).add(className))
  })

  const tags: SpellLevelTag[] = []
  const sortedLevels = Array.from(grouped.keys()).sort((a, b) => a - b)

  sortedLevels.forEach((level) => {
    const names = Array.from(grouped.get(level) ?? []).sort((a, b) => a.localeCompare(b))
    const hasBothArcane = names.includes('Sorcerer') && names.includes('Wizard')

    if (hasBothArcane) {
      tags.push({ key: `sorwiz-${level}`, label: `Sor/Wiz ${level}` })
    }

    names
      .filter((className) => !(hasBothArcane && (className === 'Sorcerer' || className === 'Wizard')))
      .forEach((className) => {
        tags.push({ key: `${className}-${level}`, label: `${classAbbreviation(className)} ${level}` })
      })
  })

  return tags
}
