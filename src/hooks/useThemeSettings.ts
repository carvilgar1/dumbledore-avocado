import { useCallback, useEffect } from 'react'
import { STORAGE_KEYS, THEME_MODES, THEME_PALETTES } from '../constants/config'
import { usePersistentChoice } from './usePersistentChoice'
import type { ThemeMode, ThemePalette } from '../types/ui'

export type ThemeSettings = {
  mode: ThemeMode
  palette: ThemePalette
  setMode: (mode: ThemeMode) => void
  setPalette: (palette: ThemePalette) => void
  toggleMode: () => void
  cyclePalette: () => void
}

export function useThemeSettings(): ThemeSettings {
  const [mode, setMode] = usePersistentChoice(STORAGE_KEYS.theme, THEME_MODES, 'light')
  const [palette, setPalette] = usePersistentChoice(STORAGE_KEYS.palette, THEME_PALETTES, 'amber')

  useEffect(() => {
    document.documentElement.dataset.theme = mode
    document.documentElement.dataset.palette = palette
  }, [mode, palette])

  const toggleMode = useCallback(() => {
    setMode((current) => (current === 'light' ? 'dark' : 'light'))
  }, [setMode])

  const cyclePalette = useCallback(() => {
    setPalette((current) => THEME_PALETTES[(THEME_PALETTES.indexOf(current) + 1) % THEME_PALETTES.length])
  }, [setPalette])

  return { mode, palette, setMode, setPalette, toggleMode, cyclePalette }
}
