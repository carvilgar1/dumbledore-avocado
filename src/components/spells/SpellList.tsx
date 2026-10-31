import type { ReactNode } from 'react'
import { useI18n } from '../../i18n/I18nContext'
import { schoolKey } from '../../services/spellContent'
import type { SpellViewModel } from '../../types/spell'

type SpellListProps = {
  spells: SpellViewModel[]
  emptyMessage: string
  onOpenSpell: (spellId: string) => void
  renderMeta: (spell: SpellViewModel) => ReactNode
  renderActions: (spell: SpellViewModel) => ReactNode
}

// Two-line rows with trailing actions; used where each spell needs buttons (the spellbook).
export function SpellList({ spells, emptyMessage, onOpenSpell, renderMeta, renderActions }: SpellListProps) {
  const { text } = useI18n()

  if (spells.length === 0) {
    return <p className="empty-note">{emptyMessage}</p>
  }

  return (
    <ul className="spell-list-rows">
      {spells.map((spell) => (
        <li key={spell.id || spell.name} className="spell-item" data-school={schoolKey(spell.schoolBase)}>
          <button type="button" className="spell-item__main" onClick={() => onOpenSpell(spell.id)}>
            <span className="spell-item__title">
              <strong>{spell.name}</strong>
              <span className="spell-item__meta">{renderMeta(spell)}</span>
            </span>
            <span className="spell-item__line">
              <span className="spell-item__school">{spell.schoolBase || text.unknown}</span>
              <span className="spell-item__summary">{spell.summary || text.noSummary}</span>
            </span>
          </button>
          <div className="spell-item__actions">{renderActions(spell)}</div>
        </li>
      ))}
    </ul>
  )
}
