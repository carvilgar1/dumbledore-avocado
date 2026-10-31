import { useRef, useState } from 'react'
import type { Spellbook } from '../../hooks/useSpellbook'
import { useI18n } from '../../i18n/I18nContext'
import { characterSummary } from '../../services/casterClass'
import { getSlotTotals } from '../../services/spellbookProfile'
import type { OpenDialog } from '../../types/dialogs'
import { Icon } from '../common/Icon'

type CharacterRosterProps = {
  spellbook: Spellbook
  openDialog: OpenDialog
  onCreate: () => void
}

export function CharacterRoster({ spellbook, openDialog, onCreate }: CharacterRosterProps) {
  const { text, language } = useI18n()
  const importRef = useRef<HTMLInputElement>(null)
  const { store, activeProfile, viewedProfile } = spellbook
  const [isSelecting, setIsSelecting] = useState(false)
  const [pickedIds, setPickedIds] = useState<string[]>([])
  // Deleted characters drop out of the selection on their own.
  const selectedIds = pickedIds.filter((id) => store.profiles.some((profile) => profile.id === id))
  const allSelected = store.profiles.length > 0 && selectedIds.length === store.profiles.length

  const toggleSelecting = () => {
    setIsSelecting((current) => !current)
    setPickedIds([])
  }

  const togglePicked = (profileId: string) =>
    setPickedIds((current) =>
      current.includes(profileId) ? current.filter((id) => id !== profileId) : [...current, profileId],
    )

  return (
    <aside className="roster" aria-label={text.charactersTitle} data-selecting={isSelecting || undefined}>
      <div className="roster__header">
        <h2 className="section-title">{text.charactersTitle}</h2>
        {store.profiles.length > 0 ? (
          <button
            type="button"
            className="icon-button"
            onClick={toggleSelecting}
            aria-pressed={isSelecting}
            aria-label={text.selectCharacters}
            title={text.selectCharacters}
          >
            <Icon name="select" />
          </button>
        ) : null}
        <button type="button" className="icon-button" onClick={onCreate} aria-label={text.newCharacter} title={text.newCharacter}>
          <Icon name="plus" />
        </button>
      </div>

      {isSelecting ? <p className="hint">{text.selectHint}</p> : null}

      <ul className="roster__list">
        {store.profiles.map((profile, index) => {
          const totals = getSlotTotals(profile)
          const fill = totals.slots > 0 ? (totals.remaining / totals.slots) * 100 : 0
          const isActive = profile.id === activeProfile?.id
          const isPicked = selectedIds.includes(profile.id)

          return (
            <li key={profile.id}>
              <button
                type="button"
                className="roster__item"
                data-active={isActive || undefined}
                aria-current={!isSelecting && profile.id === viewedProfile?.id ? 'true' : undefined}
                aria-pressed={isSelecting ? isPicked : undefined}
                onClick={() => (isSelecting ? togglePicked(profile.id) : spellbook.viewProfile(profile.id))}
                title={!isSelecting && index < 9 ? `Alt ${index + 1}` : undefined}
              >
                <span className="roster__name">
                  {isSelecting ? (
                    <span className="roster__check" aria-hidden="true">
                      {isPicked ? <Icon name="check" /> : null}
                    </span>
                  ) : null}
                  {profile.name}
                  {isActive ? (
                    <span className="roster__active">
                      <Icon name="pin" />
                      {text.activeBadge}
                    </span>
                  ) : null}
                </span>
                <span className="roster__meta">{characterSummary(profile, language, text)}</span>
                {totals.slots > 0 ? (
                  <span className="roster__slots" data-depleted={totals.remaining === 0 || undefined}>
                    <span className="roster__bar" aria-hidden="true">
                      <span style={{ width: `${fill}%` }} />
                    </span>
                    <span>{text.slotsSummary(totals.remaining, totals.slots)}</span>
                  </span>
                ) : null}
              </button>
            </li>
          )
        })}
      </ul>

      {isSelecting ? (
        <div className="roster__footer roster__selection">
          <span className="roster__selected">{text.selectedCount(selectedIds.length)}</span>
          <button
            type="button"
            className="link-button"
            onClick={() => setPickedIds(allSelected ? [] : store.profiles.map((profile) => profile.id))}
          >
            {allSelected ? text.selectNone : text.selectAll}
          </button>
          <div className="roster__selection-actions">
            <button
              type="button"
              className="button button--small"
              disabled={selectedIds.length === 0}
              onClick={() => spellbook.exportProfiles(selectedIds)}
            >
              <Icon name="download" />
              {text.exportSelected}
            </button>
            <button
              type="button"
              className="button button--small button--danger"
              disabled={selectedIds.length === 0}
              onClick={() => openDialog({ kind: 'confirmDeleteMany', profileIds: selectedIds })}
            >
              <Icon name="trash" />
              {text.deleteSelected}
            </button>
          </div>
        </div>
      ) : (
      <div className="roster__footer">
        <button type="button" className="button button--quiet button--small" onClick={() => importRef.current?.click()}>
          <Icon name="upload" />
          {text.importCharacters}
        </button>
        {store.profiles.length > 0 ? (
          <button type="button" className="button button--quiet button--small" onClick={spellbook.exportAll}>
            <Icon name="download" />
            {text.exportAll}
          </button>
        ) : null}
        <input
          ref={importRef}
          type="file"
          accept="application/json"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file) {
              void spellbook.importFile(file)
            }
          }}
        />
      </div>
      )}
    </aside>
  )
}
