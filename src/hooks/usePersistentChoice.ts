import { useEffect, useState } from 'react'
import { readStoredChoice } from '../utils/storage'

export function usePersistentChoice<T extends string>(key: string, allowed: readonly T[], fallback: T) {
  const [value, setValue] = useState<T>(() => readStoredChoice(key, allowed, fallback))

  useEffect(() => {
    localStorage.setItem(key, value)
  }, [key, value])

  return [value, setValue] as const
}
