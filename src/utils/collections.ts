export function uniqueSortedText(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b))
}

export function uniqueSortedNumber(values: number[]): number[] {
  return Array.from(new Set(values)).sort((a, b) => a - b)
}

export function paginateItems<T>(items: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize
  return items.slice(start, start + pageSize)
}

export function buildVisiblePageNumbers(currentPage: number, totalPages: number): number[] {
  const start = Math.max(1, currentPage - 2)
  const end = Math.min(totalPages, currentPage + 2)
  return Array.from({ length: end - start + 1 }, (_, index) => start + index)
}
