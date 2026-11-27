import { SPELL_DATASET_URL } from '../constants/config'
import { classSearchTerms, domainSearchTerms, schoolName } from '../constants/taxonomy'
import type { SpellContentBlock, SpellTextSegment, SpellViewModel } from '../types/spell'
import type { UiLanguage } from '../types/ui'
import { foldText } from '../utils/text'

const cache = new Map<UiLanguage, Promise<SpellViewModel[]>>()
const loaded = new Map<UiLanguage, SpellViewModel[]>()

function segmentsText(segments: SpellTextSegment[]): string {
  return segments.map((segment) => segment.t).join('')
}

function contentText(content: SpellContentBlock[]): string {
  return content
    .flatMap((block) => {
      if (block.type === 'paragraph') {
        return [segmentsText(block.segments)]
      }
      if (block.type === 'list') {
        return block.items.map(segmentsText)
      }
      return [...block.head, ...block.rows.flat()].map(segmentsText)
    })
    .join(' ')
}

// Folded once per spell when the dataset arrives, then reused by every keystroke.
// The canonical ids are always indexed; the localised class/domain labels of the loaded
// locale are added too, so searching "hechicero" or "Hcr" finds sorcerer spells.
// Exported so the parity tests can rebuild the exact same keys the app uses.
export function buildSearchKeys(spell: SpellViewModel, language: UiLanguage): string {
  return foldText(
    [
      spell.id,
      spell.alias ?? '',
      spell.name,
      spell.summary,
      spell.school,
      spell.schoolKey,
      schoolName(spell.schoolKey, language) ?? '',
      spell.source,
      ...spell.descriptors,
      ...spell.classLevels.flatMap((entry) => [entry.className, ...classSearchTerms(entry.className, language)]),
      ...spell.domains.flatMap((entry) => [entry.domain, ...domainSearchTerms(entry.domain, language)]),
      ...spell.components,
      ...spell.stats.map((stat) => stat.value),
      contentText(spell.content),
    ].join(' '),
  )
}

function isSpellRow(value: unknown): value is SpellViewModel {
  return (
    typeof value === 'object' &&
    value != null &&
    typeof (value as SpellViewModel).id === 'string' &&
    typeof (value as SpellViewModel).name === 'string' &&
    Array.isArray((value as SpellViewModel).content)
  )
}

async function fetchDataset(language: UiLanguage, invalidFormatMessage: string): Promise<SpellViewModel[]> {
  const response = await fetch(SPELL_DATASET_URL(language))
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const data = (await response.json()) as unknown
  if (!Array.isArray(data) || !data.every(isSpellRow)) {
    throw new Error(invalidFormatMessage)
  }

  return data.map((spell) => ({ ...spell, searchKeys: buildSearchKeys(spell, language) }))
}

type NetworkInformation = {
  saveData?: boolean
  effectiveType?: string
}

function prefetchOtherLanguage(language: UiLanguage): void {
  const other: UiLanguage = language === 'es' ? 'en' : 'es'
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection
  if (cache.has(other) || connection?.saveData || connection?.effectiveType === 'slow-2g' || connection?.effectiveType === '2g') {
    return
  }
  const prefetch = () => {
    void loadSpellDataset(other, 'Invalid spell dataset format').catch(() => {
      // Prefetch is best effort; the real load reports its own error.
    })
  }
  if ('requestIdleCallback' in globalThis) {
    globalThis.requestIdleCallback(prefetch)
  } else {
    globalThis.setTimeout(prefetch, 1200)
  }
}

// One fetch per language for the whole session: switching language reads the cache.
export function loadSpellDataset(language: UiLanguage, invalidFormatMessage: string): Promise<SpellViewModel[]> {
  const cached = cache.get(language)
  if (cached) {
    return cached
  }

  const request = fetchDataset(language, invalidFormatMessage).then((spells) => {
    loaded.set(language, spells)
    prefetchOtherLanguage(language)
    return spells
  })
  cache.set(language, request)
  request.catch(() => cache.delete(language))
  return request
}

export function peekSpellDataset(language: UiLanguage): SpellViewModel[] | null {
  return loaded.get(language) ?? null
}
