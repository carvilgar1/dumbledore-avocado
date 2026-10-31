import { SPELL_LEVELS } from '../../constants/config'
import { useI18n } from '../../i18n/I18nContext'
import { canCastPrepared, freeSlotLevelsFrom, groupByLevel } from '../../services/spellbookActions'
import { getRemainingSlots, getSlotStatus } from '../../services/spellbookProfile'
import { findSummary } from '../../services/spellLookup'
import type { BookEntry, PreparedSpell, SpellbookProfile } from '../../types/spellbook'
import { SplitButton } from '../common/SplitButton'
import { LevelGroup } from './LevelGroup'
import { SpellEntryRow } from './SpellEntryRow'

type ReadySpellListProps = {
  profile: SpellbookProfile
  isReadOnly: boolean
  summaryLookup: Map<string, string>
  onOpen: (entry: { spellId: string; name: string }) => void
  onCastPrepared: (preparedId: string) => void
  onCastFromBook: (entry: BookEntry) => void
  onOpenCast: (entry: BookEntry) => void
  onOpenBook: () => void
  onOpenLevel: (level: number) => void
}

// Character summary: only what can be cast right now. Learning and preparing live in the spellbook.
export function ReadySpellList({
  profile,
  isReadOnly,
  summaryLookup,
  onOpen,
  onCastPrepared,
  onCastFromBook,
  onOpenCast,
  onOpenBook,
  onOpenLevel,
}: ReadySpellListProps) {
  const { text } = useI18n()
  const isPrepared = profile.isPreparedSpellcasting
  const items: Array<PreparedSpell | BookEntry> = isPrepared ? profile.preparedSpells : profile.bookSpells
  // Every level with slots gets a section, even before any spell is assigned to it.
  const entriesByLevel = new Map(groupByLevel(items))
  const levels = SPELL_LEVELS.filter((level) => entriesByLevel.has(level) || getSlotStatus(profile, level).slots > 0)
  const summaryOf = (entry: { spellId: string; name: string }) => findSummary(summaryLookup, entry) ?? text.noSummary

  const preparedRow = (entry: PreparedSpell, index: number) => {
    const canCast = canCastPrepared(profile, entry)
    const isSpent = !canCast
    return (
      <SpellEntryRow
        key={entry.id}
        name={entry.name}
        summary={summaryOf(entry)}
        metamagic={entry.metamagic}
        baseLevel={entry.baseLevel}
        isSpent={isSpent}
        index={index}
        onOpen={() => onOpen(entry)}
        actions={
          isReadOnly ? null : (
            <SplitButton
              label={entry.consumed ? text.consumed : canCast ? text.cast : text.depleted}
              disabled={!canCast}
              onClick={() => onCastPrepared(entry.id)}
            />
          )
        }
      />
    )
  }

  const bookRow = (entry: BookEntry, index: number) => {
    const canCast = getRemainingSlots(profile, entry.level) > 0
    const canBoost = freeSlotLevelsFrom(profile, entry.level).length > 0
    return (
      <SpellEntryRow
        key={entry.id}
        name={entry.name}
        summary={summaryOf(entry)}
        isSpent={!canCast}
        index={index}
        onOpen={() => onOpen(entry)}
        actions={
          isReadOnly ? null : (
            <SplitButton
              label={canCast || canBoost ? text.cast : text.depleted}
              title={text.castOptionsTitle(entry.name)}
              disabled={!canCast && !canBoost}
              onClick={() => onOpenCast(entry)}
              quick={{
                label: text.quick,
                title: text.quickCastTitle(entry.name),
                disabled: !canCast,
                onClick: () => onCastFromBook(entry),
              }}
            />
          )
        }
      />
    )
  }

  return (
    <section className="spell-list">
      <h2 className="section-title">{isPrepared ? text.preparedTitle : text.readyTitle}</h2>

      {levels.length === 0 ? (
        <div className="spell-list--empty">
          <p className="hint">{isPrepared ? text.noPreparedHint : text.emptyBookBody}</p>
          {isReadOnly ? null : (
            <button type="button" className="button" onClick={onOpenBook}>
              {text.bookTitle}
            </button>
          )}
        </div>
      ) : null}

      {levels.map((level) => {
        const entries = entriesByLevel.get(level) ?? []
        return (
          <LevelGroup
            key={level}
            level={level}
            count={entries.length}
            profile={profile}
            addLabel={isPrepared ? text.prepareAtLevel(level) : text.learnAtLevel(level)}
            onAdd={isReadOnly ? undefined : () => onOpenLevel(level)}
          >
            {entries.length === 0 ? (
              <li className="level-group__empty">{isPrepared ? text.emptyPreparedLevel : text.emptyKnownLevel}</li>
            ) : (
              entries.map((entry, index) =>
                'bookEntryId' in entry ? preparedRow(entry, index) : bookRow(entry, index),
              )
            )}
          </LevelGroup>
        )
      })}
    </section>
  )
}
