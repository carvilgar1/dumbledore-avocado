export type SpellContentBlock = {
  type?: unknown
  text?: unknown
  items?: unknown
  rows?: unknown
}

export type SpellRow = {
  cells?: unknown
  is_header?: unknown
}

export type SpellRecord = {
  id?: unknown
  name?: unknown
  summary?: unknown
  school?: unknown
  source?: unknown
  stats?: unknown
  content?: unknown
}

export type ClassLevel = {
  className: string
  level: number
}

export type SpellLevelTag = {
  key: string
  label: string
}

export type SpellViewModel = {
  id: string
  name: string
  summary: string
  school: string
  schoolBase: string
  source: string
  stats: Record<string, unknown>
  content: SpellContentBlock[]
  classLevels: ClassLevel[]
  searchBlob: string
}

export type SpellFilterOptions = {
  sources: string[]
  classes: string[]
  schools: string[]
  levels: number[]
  suggestions: string[]
}
