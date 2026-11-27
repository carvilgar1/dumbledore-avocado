import { useRef } from 'react'
import { useI18n } from '../../i18n/I18nContext'
import type { SpellViewModel } from '../../types/spell'
import { Icon } from '../common/Icon'
import { ModalShell } from '../common/ModalShell'
import { LevelTags } from './LevelTags'
import { SpellDescription } from './SpellDescription'
import { SpellSegments } from './SpellSegments'

type SpellDetailDrawerProps = {
  spell: SpellViewModel
  onOpenSpell: (spellId: string) => void
  onClose: () => void
}

export function SpellDetailDrawer({ spell, onOpenSpell, onClose }: SpellDetailDrawerProps) {
  const { text } = useI18n()
  const closeRef = useRef<HTMLButtonElement>(null)

  return (
    <ModalShell variant="drawer" label={spell.name} onClose={onClose} initialFocusRef={closeRef} className="spell-detail">
      <header className="spell-detail__header" data-school={spell.schoolKey}>
        <div className="spell-detail__topline">
          <span className="spell-detail__school">{spell.school || text.unknown}</span>
          <button ref={closeRef} type="button" className="icon-button" onClick={onClose} aria-label={text.closeDetail}>
            <Icon name="close" />
          </button>
        </div>
        <h2 className="spell-detail__name">{spell.name}</h2>
        <p className="spell-detail__summary">
          {spell.summary ? (
            <SpellSegments segments={spell.summarySegments} onOpenSpell={onOpenSpell} />
          ) : (
            text.noSummary
          )}
        </p>
        <div className="spell-detail__tags">
          <LevelTags tags={spell.levelTags} />
        </div>
      </header>

      <dl className="spell-detail__stats">
        {spell.stats.map((stat) => (
          <div key={stat.key}>
            <dt>{(text.statLabels as Record<string, string>)[stat.key] ?? stat.key}</dt>
            <dd>
              <SpellSegments segments={stat.segments} onOpenSpell={onOpenSpell} />
            </dd>
          </div>
        ))}
        <div>
          <dt>{text.descriptors}</dt>
          <dd>{spell.descriptors.length > 0 ? spell.descriptors.join(', ') : text.none}</dd>
        </div>
        <div>
          <dt>{text.source}</dt>
          <dd>{spell.source}</dd>
        </div>
      </dl>

      <SpellDescription content={spell.content} onOpenSpell={onOpenSpell} />
    </ModalShell>
  )
}
