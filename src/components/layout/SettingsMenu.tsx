import { useI18n } from '../../i18n/I18nContext'
import type { ThemeSettings } from '../../hooks/useThemeSettings'
import type { ThemeMode, ThemePalette, UiLanguage } from '../../types/ui'
import { Icon } from '../common/Icon'
import { Popover } from '../common/Popover'
import { Segmented } from '../common/Segmented'

export function SettingsMenu({ theme }: { theme: ThemeSettings }) {
  const { text, language, setLanguage } = useI18n()

  const shortcuts = [
    { keys: '/', label: text.shortcutSearch },
    { keys: 'Ctrl K', label: text.shortcutCommands },
    { keys: 'Shift S', label: text.shortcutRandom },
    { keys: 'Alt 1–9', label: text.shortcutCharacter },
  ]

  return (
    <Popover
      className="settings"
      trigger={({ isOpen, toggle }) => (
        <button
          type="button"
          className="icon-button"
          onClick={toggle}
          aria-expanded={isOpen}
          aria-label={text.settings}
          title={text.settings}
        >
          <Icon name="sliders" />
        </button>
      )}
    >
      {() => (
        <>
          <Segmented<ThemeMode>
            label={text.theme}
            value={theme.mode}
            onChange={theme.setMode}
            options={[
              { value: 'light', label: text.themeLight },
              { value: 'dark', label: text.themeDark },
            ]}
          />
          <Segmented<ThemePalette>
            label={text.palette}
            value={theme.palette}
            onChange={theme.setPalette}
            options={[
              { value: 'amber', label: text.paletteAmber },
              { value: 'ocean', label: text.paletteOcean },
              { value: 'forest', label: text.paletteForest },
              { value: 'matrix', label: text.paletteMatrix },
            ]}
          />
          <Segmented<UiLanguage>
            label={text.language}
            value={language}
            onChange={setLanguage}
            options={[
              { value: 'es', label: text.spanish },
              { value: 'en', label: text.english },
            ]}
          />
          <dl className="settings__shortcuts">
            <dt className="settings__shortcuts-title">{text.shortcutsTitle}</dt>
            {shortcuts.map((shortcut) => (
              <dd key={shortcut.keys}>
                <kbd>{shortcut.keys}</kbd>
                <span>{shortcut.label}</span>
              </dd>
            ))}
          </dl>
        </>
      )}
    </Popover>
  )
}
