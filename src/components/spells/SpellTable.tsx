import { useI18n } from '../../i18n/I18nContext'
import { schoolKey } from '../../services/spellContent'
import type { SpellViewModel } from '../../types/spell'
import { LevelTags } from './LevelTags'

type SpellTableProps = {
  spells: SpellViewModel[]
  emptyMessage: string
  onOpenSpell: (spellId: string) => void
}

export function SpellTable({ spells, emptyMessage, onOpenSpell }: SpellTableProps) {
  const { text } = useI18n()

  return (
    <div className="spell-table">
      <div className="spell-table__head" aria-hidden="true">
        <span>{text.name}</span>
        <span>{text.school}</span>
        <span>{text.levelsAndClasses}</span>
        <span>{text.summary}</span>
      </div>

      {spells.length > 0 ? (
        <ul className="spell-table__body">
          {spells.map((spell) => (
            <li key={spell.id || spell.name} className="spell-row" data-school={schoolKey(spell.schoolBase)}>
              <button type="button" className="spell-row__main" onClick={() => onOpenSpell(spell.id)}>
                <span className="spell-row__name">
                  <strong>{spell.name}</strong>
                  <small>{spell.source}</small>
                </span>
                <span className="spell-row__school">{spell.schoolBase || '—'}</span>
                <span className="spell-row__levels">
                  <LevelTags classLevels={spell.classLevels} />
                </span>
                <span className="spell-row__summary">{spell.summary || text.noSummary}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-note">{emptyMessage}</p>
      )}
    </div>
  )
}
