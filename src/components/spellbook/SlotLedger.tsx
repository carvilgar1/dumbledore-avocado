import { useState } from 'react'
import { SPELL_LEVELS } from '../../constants/config'
import { useI18n } from '../../i18n/I18nContext'
import { getSlotStatus, getSlotTotals } from '../../services/spellbookProfile'
import type { SpellbookProfile } from '../../types/spellbook'
import { Icon } from '../common/Icon'

const MAX_VISIBLE_PIPS = 12

type SlotLedgerProps = {
  profile: SpellbookProfile
  isReadOnly: boolean
  onAdjust: (level: number, delta: number) => void
}

export function SlotLedger({ profile, isReadOnly, onAdjust }: SlotLedgerProps) {
  const { text } = useI18n()
  const [isEditingState, setIsEditing] = useState(false)
  const isEditing = isEditingState && !isReadOnly

  const levels = SPELL_LEVELS.map((level) => ({ level, ...getSlotStatus(profile, level) }))
  const visibleLevels = isEditing ? levels : levels.filter((status) => status.slots > 0)
  const totals = getSlotTotals(profile)

  return (
    <section className="ledger" data-editing={isEditing || undefined}>
      <div className="ledger__header">
        <h2 className="section-title">{text.slotsTitle}</h2>
        {totals.slots > 0 ? (
          <span className="ledger__total" data-depleted={totals.remaining === 0 || undefined}>
            <strong>{totals.remaining}</strong> {text.slotsAvailableOf(totals.slots)}
          </span>
        ) : null}
        {isReadOnly ? null : (
          <button
            type="button"
            className={`button button--small ${isEditing ? 'button--primary' : ''}`.trim()}
            aria-pressed={isEditing}
            onClick={() => setIsEditing((current) => !current)}
          >
            <Icon name={isEditing ? 'check' : 'edit'} />
            {isEditing ? text.done : text.editSlots}
          </button>
        )}
      </div>

      {isEditing ? <p className="hint">{text.editSlotsHint}</p> : null}
      {visibleLevels.length === 0 ? <p className="hint">{text.noSlotsConfigured}</p> : null}

      <ol className="ledger__levels">
        {visibleLevels.map(({ level, slots, remaining }) => (
          <li
            key={level}
            className="ledger__level"
            data-depleted={(slots > 0 && remaining === 0) || undefined}
            aria-label={text.slotAria(level, remaining, slots)}
          >
            <span className="ledger__number" aria-hidden="true">
              {level}
            </span>
            {isEditing ? (
              <span className="ledger__stepper">
                <button
                  type="button"
                  className="icon-button icon-button--small"
                  onClick={() => onAdjust(level, -1)}
                  disabled={slots === 0}
                  aria-label={text.decreaseSlots(level)}
                >
                  <Icon name="minus" />
                </button>
                <button
                  type="button"
                  className="icon-button icon-button--small"
                  onClick={() => onAdjust(level, 1)}
                  aria-label={text.increaseSlots(level)}
                >
                  <Icon name="plus" />
                </button>
              </span>
            ) : null}
            <span className="ledger__pips" aria-hidden="true">
              {Array.from({ length: Math.min(slots, MAX_VISIBLE_PIPS) }, (_, index) => (
                <span key={index} className="pip" data-spent={index >= remaining || undefined} />
              ))}
            </span>
            <span className="ledger__count" aria-hidden="true">
              {isEditing ? slots : `${remaining}/${slots}`}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
