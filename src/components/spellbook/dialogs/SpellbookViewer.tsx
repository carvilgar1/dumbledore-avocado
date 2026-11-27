import { useMemo, useRef } from 'react'
import type { SpellSearch } from '../../../hooks/useSpellSearch'
import { useI18n } from '../../../i18n/I18nContext'
import { spellMatchesId } from '../../../services/spellLookup'
import type { SpellFilterOptions, SpellViewModel } from '../../../types/spell'
import type { BookEntry, SpellbookProfile } from '../../../types/spellbook'
import { Icon } from '../../common/Icon'
import { ModalShell } from '../../common/ModalShell'
import { Pagination } from '../../common/Pagination'
import { SplitButton } from '../../common/SplitButton'
import { SpellFilterBar } from '../../spells/SpellFilterBar'
import { LevelTags } from '../../spells/LevelTags'
import { SpellList } from '../../spells/SpellList'

export type SpellbookViewerMode = 'book' | 'learn'

export type SpellbookViewerActions = {
  onLearn: (spell: SpellViewModel) => void
  onForget: (bookEntryId: string) => void
  onPrepare: (bookEntryId: string) => void
  onOpenPrepare: (bookEntryId: string) => void
  onUnprepareOne: (bookEntryId: string) => void
}

type SpellbookViewerProps = SpellbookViewerActions & {
  mode: SpellbookViewerMode
  profile: SpellbookProfile
  levelFilter: number | null
  onClearLevel: () => void
  search: SpellSearch
  options: SpellFilterOptions
  onOpenSpell: (spellId: string) => void
  onShowLearn: () => void
  onClose: () => void
}

// The only place where spells are learned, forgotten and prepared.
export function SpellbookViewer({
  mode,
  profile,
  levelFilter,
  onClearLevel,
  search,
  options,
  onOpenSpell,
  onShowLearn,
  onClose,
  ...actions
}: SpellbookViewerProps) {
  const { text } = useI18n()
  const searchRef = useRef<HTMLInputElement>(null)
  const isLearning = mode === 'learn'
  const title = isLearning ? text.learnTitle(profile.name) : text.bookViewerTitle(profile.name)

  const entryForSpell = useMemo(() => {
    const entries = [...profile.bookSpells].sort((a, b) => b.level - a.level)
    return (spell: SpellViewModel) => entries.find((entry) => spellMatchesId(spell, entry.spellId))
  }, [profile.bookSpells])

  const copiesOf = (entryId: string) => profile.preparedSpells.filter((item) => item.bookEntryId === entryId).length
  const emptyMessage =
    isLearning || search.hasFilters
      ? text.noMatches
      : levelFilter != null
        ? text.emptyBookLevel(levelFilter)
        : profile.bookSpells.length === 0
          ? text.emptyBookTitle
          : text.noMatches

  const renderMeta = (spell: SpellViewModel) => {
    const entry = entryForSpell(spell)
    if (isLearning) {
      return (
        <>
          <LevelTags tags={spell.levelTags} />
          {entry ? <span className="tag tag--accent">{text.learnedAt([entry.level])}</span> : null}
        </>
      )
    }
    if (!entry) {
      return null
    }
    const copies = copiesOf(entry.id)
    return (
      <>
        <span className="tag">{text.levelOption(entry.level)}</span>
        {copies > 0 ? (
          <span className="tag tag--accent" title={text.preparedCount(copies)}>
            {text.preparedCount(copies)}
          </span>
        ) : null}
      </>
    )
  }

  const renderBookActions = (entry: BookEntry) => {
    const copies = copiesOf(entry.id)
    return (
      <>
        {profile.isPreparedSpellcasting ? (
          <>
            {copies > 0 ? (
              <button
                type="button"
                className="icon-button icon-button--small"
                onClick={() => actions.onUnprepareOne(entry.id)}
                aria-label={text.unprepareOne(entry.name)}
                title={text.unprepareOne(entry.name)}
              >
                <Icon name="minus" />
              </button>
            ) : null}
            <SplitButton
              label={text.prepare}
              title={text.prepareOptionsTitle(entry.name)}
              onClick={() => actions.onOpenPrepare(entry.id)}
              quick={{
                label: text.quick,
                title: text.quickPrepareTitle(entry.name),
                onClick: () => actions.onPrepare(entry.id),
              }}
            />
          </>
        ) : null}
        <button
          type="button"
          className="icon-button icon-button--small icon-button--danger"
          onClick={() => actions.onForget(entry.id)}
          aria-label={text.forgetSpell(entry.name)}
          title={text.forgetSpell(entry.name)}
        >
          <Icon name="trash" />
        </button>
      </>
    )
  }

  const renderActions = (spell: SpellViewModel) => {
    const entry = entryForSpell(spell)
    if (!isLearning) {
      return entry ? renderBookActions(entry) : null
    }
    return entry ? null : (
      <button type="button" className="button button--small" onClick={() => actions.onLearn(spell)}>
        <Icon name="plus" />
        {text.learn}
      </button>
    )
  }

  return (
    <ModalShell key={mode} variant="sheet" label={title} onClose={onClose} initialFocusRef={searchRef}>
      <header className="sheet__header">
        <div className="sheet__heading">
          <h2 className="modal__title">{title}</h2>
          {levelFilter != null ? (
            <button
              type="button"
              className="tag tag--accent tag--removable"
              onClick={onClearLevel}
              aria-label={text.clearLevelFilter(levelFilter)}
              title={text.clearLevelFilter(levelFilter)}
            >
              {text.levelOption(levelFilter)}
              <Icon name="close" width={14} height={14} />
            </button>
          ) : null}
        </div>
        <div className="sheet__tools">
          {!isLearning ? (
            <button type="button" className="button button--small button--primary" onClick={onShowLearn}>
              <Icon name="plus" />
              {text.learnSpells}
            </button>
          ) : null}
          <button type="button" className="icon-button" onClick={onClose} aria-label={text.close} title={text.close}>
            <Icon name="close" />
          </button>
        </div>
      </header>

      <SpellFilterBar search={search} options={options} idPrefix="spellbook-viewer" searchInputRef={searchRef} compact />

      <div className="sheet__body">
        <SpellList
          spells={search.pageItems}
          emptyMessage={emptyMessage}
          onOpenSpell={onOpenSpell}
          renderMeta={renderMeta}
          renderActions={renderActions}
        />
      </div>

      {search.filtered.length > 0 ? (
        <Pagination
          pagination={search.pagination}
          totalItems={search.filtered.length}
          pageSize={search.pageSize}
          onPageSizeChange={search.setPageSize}
        />
      ) : null}
    </ModalShell>
  )
}
