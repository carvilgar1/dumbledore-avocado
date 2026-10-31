import { useRef } from 'react'
import { useI18n } from '../../i18n/I18nContext'
import { extractDescriptorsFromSchool, orderedStats, schoolKey } from '../../services/spellContent'
import type { SpellViewModel } from '../../types/spell'
import { Icon } from '../common/Icon'
import { ModalShell } from '../common/ModalShell'
import { LevelTags } from './LevelTags'
import { SpellDescription } from './SpellDescription'

type SpellDetailDrawerProps = {
  spell: SpellViewModel
  onClose: () => void
}

export function SpellDetailDrawer({ spell, onClose }: SpellDetailDrawerProps) {
  const { text } = useI18n()
  const closeRef = useRef<HTMLButtonElement>(null)
  const descriptors = extractDescriptorsFromSchool(spell.school)

  return (
    <ModalShell variant="drawer" label={spell.name} onClose={onClose} initialFocusRef={closeRef} className="spell-detail">
      <header className="spell-detail__header" data-school={schoolKey(spell.schoolBase)}>
        <div className="spell-detail__topline">
          <span className="spell-detail__school">{spell.school || spell.schoolBase || text.unknown}</span>
          <button ref={closeRef} type="button" className="icon-button" onClick={onClose} aria-label={text.closeDetail}>
            <Icon name="close" />
          </button>
        </div>
        <h2 className="spell-detail__name">{spell.name}</h2>
        <p className="spell-detail__summary">{spell.summary || text.noSummary}</p>
        <div className="spell-detail__tags">
          <LevelTags classLevels={spell.classLevels} />
        </div>
      </header>

      <dl className="spell-detail__stats">
        {orderedStats(spell.stats).map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div>
          <dt>{text.descriptors}</dt>
          <dd>{descriptors.length > 0 ? descriptors.join(', ') : text.none}</dd>
        </div>
        <div>
          <dt>{text.source}</dt>
          <dd>{spell.source}</dd>
        </div>
      </dl>

      <SpellDescription content={spell.content} />
    </ModalShell>
  )
}
