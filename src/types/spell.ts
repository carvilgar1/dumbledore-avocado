// Shapes of the shipped dataset (public/data/dist/spells.full.*.json). The app never parses
// spell text: references are already split into segments and stored with the data.

export type SpellTextSegment = {
  t: string
  // Canonical spell id this segment links to.
  r?: string
}

export type SpellContentBlock =
  | { type: 'paragraph'; segments: SpellTextSegment[] }
  | { type: 'list'; items: SpellTextSegment[][] }
  | { type: 'table'; head: SpellTextSegment[][]; rows: SpellTextSegment[][][] }

export type ClassLevel = {
  className: string
  level: number
}

export type DomainLevel = {
  domain: string
  level: number
}

// Language-neutral: the dataset stores canonical ids and the app renders the label with the
// selected locale ("Sor/Wiz 3" or "Hcr/Mag 3", "Fire 2" or "Fuego 2"). A tag carries either
// `classes` or `domain`, never both.
export type SpellLevelTag = {
  key: string
  level: number
  classes?: string[]
  domain?: string
}

export type SpellStat = {
  key: string
  value: string
  segments: SpellTextSegment[]
}

export type SpellViewModel = {
  // Canonical English slug; identical in both languages.
  id: string
  // Spanish slug kept so saved spellbooks can be migrated to the canonical id.
  alias?: string
  name: string
  summary: string
  summarySegments: SpellTextSegment[]
  school: string
  schoolKey: string
  subschool: string
  descriptors: string[]
  source: string
  classLevels: ClassLevel[]
  domains: DomainLevel[]
  levelTags: SpellLevelTag[]
  components: string[]
  stats: SpellStat[]
  content: SpellContentBlock[]
  refs: string[]
  // Folded text computed once by the loader; used by free-text search.
  searchKeys: string
}

export type SpellFilterOption = {
  // Canonical value used by the filter and by query tokens.
  value: string
  // Already localised text shown to the user.
  label: string
}

export type SpellFilterOptions = {
  sources: string[]
  classes: SpellFilterOption[]
  schools: SpellFilterOption[]
  levels: number[]
  suggestions: string[]
}
