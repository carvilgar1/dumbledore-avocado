import { useI18n } from '../../i18n/I18nContext'
import type { ThemeSettings } from '../../hooks/useThemeSettings'
import type { AppView } from '../../types/ui'
import { Icon } from '../common/Icon'
import { SettingsMenu } from './SettingsMenu'

type TopBarProps = {
  appView: AppView
  theme: ThemeSettings
  onChangeView: (view: AppView) => void
  onRandomSpell: () => void
  onOpenCommands: () => void
}

export function TopBar({ appView, theme, onChangeView, onRandomSpell, onOpenCommands }: TopBarProps) {
  const { text } = useI18n()
  const tabs: Array<{ view: AppView; label: string }> = [
    { view: 'catalog', label: text.navCatalog },
    { view: 'spellbook', label: text.navSpellbook },
  ]

  return (
    <header className="topbar">
      <span className="topbar__brand">
        <Icon name="d20" width={22} height={22} />
        {text.productName}
      </span>

      <nav className="topbar__nav" aria-label={text.mainNavigation}>
        {tabs.map((tab) => (
          <button
            key={tab.view}
            type="button"
            className="topbar__tab"
            aria-current={appView === tab.view ? 'page' : undefined}
            onClick={() => onChangeView(tab.view)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="topbar__tools">
        <button type="button" className="icon-button" onClick={onRandomSpell} aria-label={text.randomSpell} title={text.randomSpell}>
          <Icon name="d20" />
        </button>
        <button type="button" className="topbar__command" onClick={onOpenCommands}>
          <Icon name="command" />
          <span>{text.commandCenter}</span>
          <kbd>Ctrl K</kbd>
        </button>
        <SettingsMenu theme={theme} />
      </div>
    </header>
  )
}
