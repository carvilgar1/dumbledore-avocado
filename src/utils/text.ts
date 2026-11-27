export function asText(value: unknown): string {
  if (value == null) {
    return ''
  }
  return String(value).trim()
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value != null && !Array.isArray(value)
}

// Accent-insensitive key used by filters and search. Mirrors foldText in the build script.
export function foldText(value: string): string {
  return asText(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function normalizeLooseText(value: string): string {
  return asText(value)
    .toLowerCase()
    .replace(/[[\](){}]/g, ' ')
    .replace(/[,:;]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function stripTermQuotes(value: string): string {
  const text = value.trim()
  if (text.startsWith('"') && text.endsWith('"') && text.length >= 2) {
    return text.slice(1, -1)
  }
  return text
}
