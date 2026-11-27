import { useEffect, useReducer, useState } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { loadSpellDataset, peekSpellDataset } from '../services/spellDataset'
import type { UiLanguage } from '../types/ui'

type LoadError = {
  language: UiLanguage
  message: string
}

export function useSpells() {
  const { language, text } = useI18n()
  const [loadError, setLoadError] = useState<LoadError | null>(null)
  const [, rerender] = useReducer((value: number) => value + 1, 0)

  useEffect(() => {
    let active = true

    loadSpellDataset(language, text.invalidSpellsFileFormat)
      .then(() => {
        if (active) {
          rerender()
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setLoadError({ language, message: text.spellsLoadError(String(cause)) })
          rerender()
        }
      })

    return () => {
      active = false
    }
  }, [language, text, rerender])

  // A cached language renders immediately; the first load shows the loading state.
  const cached = peekSpellDataset(language)
  const error = loadError?.language === language ? loadError.message : ''
  return {
    spells: cached ?? [],
    loading: cached == null && !error,
    loadError: cached == null ? error : '',
  }
}
