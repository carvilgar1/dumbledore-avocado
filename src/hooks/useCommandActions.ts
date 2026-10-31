import { useI18n } from '../i18n/I18nContext'
import type { SpellbookProfile } from '../types/spellbook'
import type { AppView, CommandAction } from '../types/ui'
import type { ThemeSettings } from './useThemeSettings'

type CommandContext = {
  theme: ThemeSettings
  profiles: SpellbookProfile[]
  activeProfileId: string | null
  onChangeView: (view: AppView) => void
  onFocusSearch: () => void
  onRandomSpell: () => void
  onResetSearch: () => void
  onNewCharacter: () => void
  onSelectProfile: (profileId: string) => void
  onAddSpells: () => void
  onOpenBook: () => void
  onRest: () => void
  onManageMetamagic: () => void
}

export function useCommandActions(context: CommandContext): CommandAction[] {
  const { text } = useI18n()
  const hasActiveProfile = context.activeProfileId != null

  const actions: CommandAction[] = [
    { id: 'focus-search', label: text.actionFocusSearch, hint: '/', keywords: ['search', 'buscar'], run: context.onFocusSearch },
    { id: 'go-catalog', label: text.actionGoCatalog, hint: '', keywords: ['catalog', 'compendio'], run: () => context.onChangeView('catalog') },
    {
      id: 'go-spellbook',
      label: text.actionGoSpellbook,
      hint: '',
      keywords: ['spellbook', 'libro'],
      run: () => context.onChangeView('spellbook'),
    },
    { id: 'random-spell', label: text.actionRandomSpell, hint: 'Shift S', keywords: ['random', 'azar'], run: context.onRandomSpell },
    { id: 'reset-search', label: text.actionResetSearch, hint: '', keywords: ['reset', 'clear', 'filtros'], run: context.onResetSearch },
    { id: 'new-character', label: text.actionNewCharacter, hint: '', keywords: ['character', 'personaje', 'nuevo'], run: context.onNewCharacter },
  ]

  if (hasActiveProfile) {
    actions.push({
      id: 'open-book',
      label: text.actionOpenBook,
      hint: '',
      keywords: ['spellbook', 'libro', 'conjuros'],
      run: context.onOpenBook,
    })
    actions.push(
      { id: 'add-spells', label: text.actionAddSpells, hint: '', keywords: ['prepare', 'preparar', 'añadir'], run: context.onAddSpells },
      { id: 'rest', label: text.actionRest, hint: '', keywords: ['rest', 'descanso', 'dormir'], run: context.onRest },
      { id: 'metamagic', label: text.actionManageMetamagic, hint: '', keywords: ['metamagic', 'metamagia', 'dotes'], run: context.onManageMetamagic },
    )
  }

  context.profiles.forEach((profile, index) => {
    if (profile.id !== context.activeProfileId) {
      actions.push({
        id: `switch-${profile.id}`,
        label: text.actionSwitchCharacter(profile.name),
        hint: index < 9 ? `Alt ${index + 1}` : '',
        keywords: [profile.name, profile.className, 'switch', 'cambiar', 'activo'],
        run: () => context.onSelectProfile(profile.id),
      })
    }
  })

  actions.push(
    { id: 'toggle-theme', label: text.actionToggleTheme, hint: '', keywords: ['theme', 'dark', 'light', 'tema'], run: context.theme.toggleMode },
    { id: 'cycle-palette', label: text.actionCyclePalette, hint: '', keywords: ['palette', 'color', 'acento'], run: context.theme.cyclePalette },
  )

  return actions
}
