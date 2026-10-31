export type ThemeMode = 'light' | 'dark'
export type ThemePalette = 'amber' | 'ocean' | 'forest' | 'matrix'
export type AppView = 'catalog' | 'spellbook'
export type UiLanguage = 'es' | 'en'

export type CommandAction = {
  id: string
  label: string
  hint: string
  keywords: string[]
  run: () => void
}

export type ToastTone = 'info' | 'error'

export type Toast = {
  id: number
  message: string
  tone: ToastTone
}

export type Notify = (message: string, tone?: ToastTone) => void
