import { useEffect, useState } from 'react'
import { SPELLS_URL, STORAGE_KEYS, UI_LANGUAGES } from '../constants/config'
import { getUiText } from '../i18n'
import { normalizeSpell } from '../services/spellNormalizer'
import type { SpellRecord, SpellViewModel } from '../types/spell'
import { readStoredChoice } from '../utils/storage'

async function fetchSpells(invalidFormatMessage: string): Promise<SpellViewModel[]> {
  const response = await fetch(SPELLS_URL)
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const data = (await response.json()) as unknown
  if (!Array.isArray(data)) {
    throw new Error(invalidFormatMessage)
  }

  return (data as SpellRecord[])
    .map(normalizeSpell)
    .filter((spell): spell is SpellViewModel => spell != null)
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function useSpells() {
  const [spells, setSpells] = useState<SpellViewModel[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let isMounted = true
    const text = getUiText(readStoredChoice(STORAGE_KEYS.language, UI_LANGUAGES, 'es'))

    fetchSpells(text.invalidSpellsFileFormat)
      .then((loaded) => {
        if (isMounted) {
          setSpells(loaded)
        }
      })
      .catch((error) => {
        if (isMounted) {
          setLoadError(text.spellsLoadError(String(error)))
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  return { spells, loading, loadError }
}
