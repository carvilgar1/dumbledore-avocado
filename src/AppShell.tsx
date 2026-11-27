import { useCallback, useMemo, useRef, useState } from 'react'
import { CatalogView } from './components/catalog/CatalogView'
import { Toast } from './components/common/Toast'
import { CommandCenter } from './components/layout/CommandCenter'
import { TopBar } from './components/layout/TopBar'
import { SpellbookViewer } from './components/spellbook/dialogs/SpellbookViewer'
import type { SpellbookViewerMode } from './components/spellbook/dialogs/SpellbookViewer'
import { SpellbookDialogs } from './components/spellbook/dialogs/SpellbookDialogs'
import { SpellbookView } from './components/spellbook/SpellbookView'
import { SpellDetailDrawer } from './components/spells/SpellDetailDrawer'
import { ADD_SPELLS_PAGE_SIZE, APP_VIEWS, CATALOG_PAGE_SIZE, STORAGE_KEYS } from './constants/config'
import { useCommandActions } from './hooks/useCommandActions'
import { useGlobalShortcuts } from './hooks/useGlobalShortcuts'
import { usePersistentChoice } from './hooks/usePersistentChoice'
import { useSpellbook } from './hooks/useSpellbook'
import { useSpellFilterOptions } from './hooks/useSpellFilterOptions'
import { useSpellSearch } from './hooks/useSpellSearch'
import { useSpells } from './hooks/useSpells'
import { useThemeSettings } from './hooks/useThemeSettings'
import { useToast } from './hooks/useToast'
import { useI18n } from './i18n/I18nContext'
import { resolveBookLevel } from './services/spellbookActions'
import type { SpellbookDialog } from './types/dialogs'
import type { SpellViewModel } from './types/spell'
import type { AppView } from './types/ui'

export function AppShell() {
  const { text } = useI18n()
  const theme = useThemeSettings()
  const [appView, setAppView] = usePersistentChoice<AppView>(STORAGE_KEYS.appView, APP_VIEWS, 'catalog')
  const { toast, notify, dismiss } = useToast()

  const { spells, loading, loadError } = useSpells()
  const filterOptions = useSpellFilterOptions(spells)
  const catalogSearch = useSpellSearch(spells, CATALOG_PAGE_SIZE)
  // Spanish slugs stored in old spellbooks map to the canonical id used everywhere now.
  const spellAliases = useMemo(() => {
    const aliases = new Map<string, string>()
    spells.forEach((spell) => {
      if (spell.alias) {
        aliases.set(spell.alias, spell.id)
      }
    })
    return aliases
  }, [spells])
  const spellbook = useSpellbook(notify, spellAliases)
  const { activeProfile } = spellbook

  const [viewerMode, setViewerMode] = useState<SpellbookViewerMode | null>(null)
  const [viewerLevel, setViewerLevel] = useState<number | null>(null)
  const bookLevels = useMemo(
    () => new Map(activeProfile?.bookSpells.map((entry) => [entry.spellId, entry.level])),
    [activeProfile],
  )
  // In the book, a level filter means the level the spell was learned at, not any class level.
  const viewerSpells = useMemo(
    () =>
      viewerMode === 'book'
        ? spells.filter((spell) => {
            const level = bookLevels.get(spell.id)
            return level != null && (viewerLevel == null || level === viewerLevel)
          })
        : spells,
    [viewerMode, viewerLevel, bookLevels, spells],
  )
  const addSpellsSearch = useSpellSearch(viewerSpells, ADD_SPELLS_PAGE_SIZE)

  // Stack of open spell details: following a reference pushes on top; closing it reveals the previous spell.
  const [spellStack, setSpellStack] = useState<string[]>([])
  const [isCommandCenterOpen, setIsCommandCenterOpen] = useState(false)
  const [dialogs, setDialogs] = useState<SpellbookDialog[]>([])
  const catalogSearchRef = useRef<HTMLInputElement>(null)

  const selectedSpellId = spellStack[spellStack.length - 1] ?? ''
  const selectedSpell = useMemo(() => spells.find((spell) => spell.id === selectedSpellId) ?? null, [spells, selectedSpellId])
  const openSpell = useCallback(
    (spellId: string) => setSpellStack((current) => (current[current.length - 1] === spellId ? current : [...current, spellId])),
    [],
  )
  const closeSpell = useCallback(() => setSpellStack((current) => current.slice(0, -1)), [])
  const openDialog = useCallback((dialog: SpellbookDialog) => setDialogs((current) => [...current, dialog]), [])
  const closeDialog = useCallback(() => setDialogs((current) => current.slice(0, -1)), [])
  const isAnyModalOpen = isCommandCenterOpen || viewerMode != null || dialogs.length > 0 || selectedSpell != null

  const changeView = useCallback(
    (view: AppView) => {
      setAppView(view)
      setViewerMode(null)
    },
    [setAppView],
  )

  const { reset: resetViewerSearch, applyToken: applyViewerToken } = addSpellsSearch
  const openViewer = useCallback(
    (mode: SpellbookViewerMode, level: number | null = null) => {
      if (!activeProfile) {
        return openDialog({ kind: 'createCharacter' })
      }
      resetViewerSearch()
      if (mode === 'learn' && activeProfile.className) {
        applyViewerToken('class', activeProfile.className)
      }
      if (mode === 'learn' && level != null) {
        applyViewerToken('level', String(level))
      }
      changeView('spellbook')
      setViewerLevel(mode === 'book' ? level : null)
      setViewerMode(mode)
    },
    [activeProfile, applyViewerToken, changeView, openDialog, resetViewerSearch],
  )
  const openBook = useCallback(() => openViewer('book'), [openViewer])
  const openAddSpells = useCallback(() => openViewer('learn'), [openViewer])
  // Prepared casters fill a level from their book; spontaneous casters learn new spells of that level.
  const openLevel = (level: number) => openViewer(activeProfile?.isPreparedSpellcasting ? 'book' : 'learn', level)

  const learnSpell = (spell: SpellViewModel) =>
    activeProfile && spellbook.learn(spell, resolveBookLevel(spell, activeProfile.className))

  const openRandomSpell = useCallback(() => {
    const addSpellsPool = addSpellsSearch.filtered.length > 0 ? addSpellsSearch.filtered : spells
    const pool = appView === 'catalog' ? catalogSearch.filtered : addSpellsPool
    if (pool.length === 0) {
      notify(text.randomSpellEmpty, 'error')
      return
    }
    openSpell(pool[Math.floor(Math.random() * pool.length)].id)
  }, [addSpellsSearch.filtered, appView, catalogSearch.filtered, notify, openSpell, spells, text.randomSpellEmpty])

  const focusSearch = useCallback(() => {
    if (appView === 'catalog') {
      catalogSearchRef.current?.focus()
    } else {
      openBook()
    }
  }, [appView, openBook])

  const openCommandCenter = useCallback(() => setIsCommandCenterOpen(true), [])

  useGlobalShortcuts({
    isBlocked: isAnyModalOpen,
    onOpenCommandCenter: openCommandCenter,
    onFocusSearch: focusSearch,
    onRandomSpell: openRandomSpell,
    onSelectCharacter: spellbook.viewProfileAt,
  })

  const commandActions = useCommandActions({
    theme,
    profiles: spellbook.store.profiles,
    activeProfileId: activeProfile?.id ?? null,
    onChangeView: changeView,
    onFocusSearch: focusSearch,
    onRandomSpell: openRandomSpell,
    onResetSearch: appView === 'catalog' ? catalogSearch.reset : addSpellsSearch.reset,
    onNewCharacter: () => openDialog({ kind: 'createCharacter' }),
    onSelectProfile: (profileId) => {
      spellbook.pinProfile(profileId)
      changeView('spellbook')
    },
    onAddSpells: openAddSpells,
    onOpenBook: openBook,
    onRest: () => openDialog({ kind: 'confirmRest' }),
    onManageMetamagic: () => openDialog({ kind: 'metamagic' }),
  })

  return (
    <div className="app">
      <TopBar
        appView={appView}
        theme={theme}
        onChangeView={changeView}
        onRandomSpell={openRandomSpell}
        onOpenCommands={openCommandCenter}
      />

      <main className="app__main">
        {appView === 'catalog' ? (
          <CatalogView
            search={catalogSearch}
            options={filterOptions}
            loading={loading}
            loadError={loadError}
            searchInputRef={catalogSearchRef}
            onOpenSpell={openSpell}
          />
        ) : (
          <SpellbookView
            spells={spells}
            spellbook={spellbook}
            openDialog={openDialog}
            onOpenBook={openBook}
            onOpenLevel={openLevel}
            onOpenSpell={openSpell}
            notify={notify}
          />
        )}
      </main>

      {viewerMode && activeProfile ? (
        <SpellbookViewer
          mode={viewerMode}
          profile={activeProfile}
          levelFilter={viewerMode === 'book' ? viewerLevel : null}
          onClearLevel={() => setViewerLevel(null)}
          search={addSpellsSearch}
          options={filterOptions}
          onOpenSpell={openSpell}
          onLearn={learnSpell}
          onForget={spellbook.forget}
          onPrepare={(bookEntryId) => spellbook.prepare(bookEntryId, [])}
          onOpenPrepare={(bookEntryId) => openDialog({ kind: 'prepare', bookEntryId })}
          onUnprepareOne={spellbook.unprepareOne}
          onShowLearn={() => openViewer('learn', viewerLevel)}
          onClose={() => (viewerMode === 'learn' ? openBook() : setViewerMode(null))}
        />
      ) : null}

      {selectedSpell ? (
        <SpellDetailDrawer
          key={`${selectedSpell.id}-${spellStack.length}`}
          spell={selectedSpell}
          onOpenSpell={openSpell}
          onClose={closeSpell}
        />
      ) : null}

      <SpellbookDialogs dialogs={dialogs} spellbook={spellbook} openDialog={openDialog} closeDialog={closeDialog} />

      {isCommandCenterOpen ? <CommandCenter actions={commandActions} onClose={() => setIsCommandCenterOpen(false)} /> : null}

      <Toast toast={toast} onDismiss={dismiss} />
    </div>
  )
}
