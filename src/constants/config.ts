import type { AppView, ThemeMode, ThemePalette, UiLanguage } from '../types/ui'

export const SPELLS_URL = '/data/spells.json'

export const CATALOG_PAGE_SIZE = 25
export const ADD_SPELLS_PAGE_SIZE = 25
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]

export const SPELL_LEVELS = Array.from({ length: 11 }, (_, index) => index)
export const SPELL_LEVEL_MIN = SPELL_LEVELS[0]
export const SPELL_LEVEL_MAX = SPELL_LEVELS[SPELL_LEVELS.length - 1]

export const CAST_HISTORY_LIMIT = 120
export const TOAST_DURATION_MS = 3200

export const STORAGE_KEYS = {
  spellbook: 'spell-viewer-spellbook-v1',
  appView: 'spell-viewer-app-view',
  language: 'spell-viewer-ui-language',
  theme: 'spell-viewer-theme',
  palette: 'spell-viewer-palette',
} as const

export const THEME_MODES: readonly ThemeMode[] = ['light', 'dark']
export const THEME_PALETTES: readonly ThemePalette[] = ['amber', 'ocean', 'forest', 'matrix']
export const APP_VIEWS: readonly AppView[] = ['catalog', 'spellbook']
export const UI_LANGUAGES: readonly UiLanguage[] = ['es', 'en']
