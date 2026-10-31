import type { ReactNode } from 'react'
import { useI18n } from '../../i18n/I18nContext'
import { getSlotStatus } from '../../services/spellbookProfile'
import type { SpellbookProfile } from '../../types/spellbook'
import { Icon } from '../common/Icon'

type LevelGroupProps = {
  level: number
  count: number
  profile: SpellbookProfile
  addLabel: string
  onAdd?: () => void
  children: ReactNode
}

export function LevelGroup({ level, count, profile, addLabel, onAdd, children }: LevelGroupProps) {
  const { text } = useI18n()
  const { slots, remaining } = getSlotStatus(profile, level)
  const isDepleted = slots > 0 && remaining === 0

  return (
    <section className="level-group" data-depleted={isDepleted || undefined}>
      <header className="level-group__header">
        <h3>{text.levelHeading(level)}</h3>
        {count > 0 ? <span>{text.levelCount(count)}</span> : null}
        <span className="level-group__slots">
          {isDepleted ? text.noSlotsLeft : text.levelSlotsLeft(remaining, slots)}
        </span>
        {onAdd ? (
          <button
            type="button"
            className="icon-button icon-button--small level-group__add"
            onClick={onAdd}
            aria-label={addLabel}
            title={addLabel}
          >
            <Icon name="plus" />
          </button>
        ) : null}
      </header>
      <ul className="entry-list">{children}</ul>
    </section>
  )
}
