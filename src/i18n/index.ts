import { en } from './en'
import { es } from './es'
import type { UiText } from './es'
import type { UiLanguage } from '../types/ui'

export type { UiText }

const UI_TEXTS: Record<UiLanguage, UiText> = { es, en }

export function getUiText(language: UiLanguage): UiText {
  return UI_TEXTS[language]
}
