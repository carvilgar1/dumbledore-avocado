export function readStoredChoice<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  const saved = localStorage.getItem(key)
  return allowed.find((choice) => choice === saved) ?? fallback
}
