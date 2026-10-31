import type { CSSProperties, ReactNode } from 'react'
import { useI18n } from '../../i18n/I18nContext'
import { metamagicLabel } from '../../services/metamagic'
import type { AppliedMetamagic } from '../../types/spellbook'
import { Icon } from '../common/Icon'

type SpellEntryRowProps = {
  name: string
  summary: string
  metamagic?: AppliedMetamagic[]
  baseLevel?: number
  isSpent?: boolean
  index?: number
  onOpen: () => void
  actions: ReactNode
}

export function SpellEntryRow({
  name,
  summary,
  metamagic = [],
  baseLevel,
  isSpent = false,
  index = 0,
  onOpen,
  actions,
}: SpellEntryRowProps) {
  const { text } = useI18n()

  return (
    <li className="entry" data-spent={isSpent || undefined} style={{ '--entry-index': index } as CSSProperties}>
      <div className="entry__text">
        <button type="button" className="entry__name" onClick={onOpen}>
          {name}
        </button>
        {metamagic.length > 0 ? (
          <span className="entry__metamagic" title={baseLevel != null ? text.baseLevelNote(baseLevel) : undefined}>
            <Icon name="wand" width={14} height={14} />
            {metamagic.map((feat) => metamagicLabel(feat, text, baseLevel)).join(', ')}
          </span>
        ) : null}
        <p className="entry__summary">{summary}</p>
      </div>
      {actions ? <div className="entry__actions">{actions}</div> : null}
    </li>
  )
}
