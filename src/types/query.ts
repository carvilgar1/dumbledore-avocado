export type QueryFilters = {
  source: string | null
  school: string | null
  className: string | null
  level: number | null
  freeText: string
}

export type QueryTokenKey = 'source' | 'school' | 'class' | 'level'
