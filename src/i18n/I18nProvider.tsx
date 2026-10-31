import { useEffect, useMemo } from 'react'
import type { ReactNode } from 'react'
import { UI_LANGUAGES, STORAGE_KEYS } from '../constants/config'
import { usePersistentChoice } from '../hooks/usePersistentChoice'
import { I18nContext } from './I18nContext'
import { getUiText } from './index'

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = usePersistentChoice(STORAGE_KEYS.language, UI_LANGUAGES, 'es')
  const value = useMemo(() => ({ language, setLanguage, text: getUiText(language) }), [language, setLanguage])

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
