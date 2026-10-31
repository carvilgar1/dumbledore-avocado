import type { SpellContentBlock, SpellRecord, SpellViewModel } from '../types/spell'
import { asText, isPlainObject } from '../utils/text'
import { extractClassLevelPairs } from './spellClassification'
import { extractContentSearchText, extractSchoolBase, isBoilerplateParagraph } from './spellContent'

export function normalizeSpell(record: SpellRecord): SpellViewModel | null {
  const stats = isPlainObject(record.stats) ? record.stats : {}

  const id = asText(record.id)
  const name = asText(record.name) || id
  if (!id && !name) {
    return null
  }

  const rawSchool = asText(record.school)
  const school = isBoilerplateParagraph(rawSchool) ? '' : rawSchool
  const schoolBase = extractSchoolBase(school)
  const source = asText(record.source) || 'SRD'
  const summary = asText(record.summary)
  const content = Array.isArray(record.content) ? (record.content as SpellContentBlock[]) : []
  const classLevels = extractClassLevelPairs(stats.Level)

  const searchBlob = [
    id,
    name,
    summary,
    school,
    schoolBase,
    source,
    classLevels.map((item) => item.className).join(' '),
    classLevels.map((item) => item.level).join(' '),
    Object.values(stats).map(asText).join(' '),
    extractContentSearchText(content),
  ]
    .join(' ')
    .toLowerCase()

  return { id, name, summary, school, schoolBase, source, stats, content, classLevels, searchBlob }
}
