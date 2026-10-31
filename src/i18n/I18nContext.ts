import { createContext, useContext } from 'react'
import type { UiText } from './index'
import type { UiLanguage } from '../types/ui'

export type I18nValue = {
  language: UiLanguage
  setLanguage: (language: UiLanguage) => void
  text: UiText
}

export const I18nContext = createContext<I18nValue | null>(null)

export function useI18n(): I18nValue {
  const value = useContext(I18nContext)
  if (!value) {
    throw new Error('useI18n must be used inside I18nProvider')
  }
  return value
}
