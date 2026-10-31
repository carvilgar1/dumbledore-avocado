import { useRef, useState } from 'react'
import { useI18n } from '../../../i18n/I18nContext'
import { metamagicCost } from '../../../services/metamagic'
import { getSlotStatus, isValidLevel } from '../../../services/spellbookProfile'
import type { AppliedMetamagic, BookEntry, MetamagicOption, SpellbookProfile } from '../../../types/spellbook'
import { ModalShell } from '../../common/ModalShell'
import { MetamagicPicker } from './MetamagicPicker'

type PrepareDialogProps = {
  entry: BookEntry
  profile: SpellbookProfile
  knownMetamagic: MetamagicOption[]
  onSubmit: (metamagic: AppliedMetamagic[]) => boolean
  onManageMetamagic: () => void
  onClose: () => void
}

export function PrepareDialog({ entry, profile, knownMetamagic, onSubmit, onManageMetamagic, onClose }: PrepareDialogProps) {
  const { text } = useI18n()
  const confirmRef = useRef<HTMLButtonElement>(null)
  const [metamagic, setMetamagic] = useState<AppliedMetamagic[]>([])
  const title = text.prepareTitle(entry.name)

  const slotLevel = entry.level + metamagicCost(metamagic)
  const isLevelValid = isValidLevel(slotLevel)
  const slotStatus = isLevelValid ? getSlotStatus(profile, slotLevel) : null

  return (
    <ModalShell variant="dialog" label={title} onClose={onClose} initialFocusRef={confirmRef}>
      <form
        className="form"
        onSubmit={(event) => {
          event.preventDefault()
          if (onSubmit(metamagic)) {
            onClose()
          }
        }}
      >
        <h2 className="modal__title">{title}</h2>
        <p className="modal__body">{text.levelHeading(entry.level)}</p>

        <MetamagicPicker
          baseLevel={entry.level}
          options={knownMetamagic}
          value={metamagic}
          onChange={setMetamagic}
          onManage={onManageMetamagic}
        />

        <p className="slot-preview" data-invalid={!isLevelValid || slotStatus?.slots === 0 || undefined}>
          {isLevelValid ? (
            <>
              <strong>{text.resultingSlot(slotLevel)}</strong>
              <span>{text.slotsFreeAt(slotStatus?.remaining ?? 0, slotStatus?.slots ?? 0)}</span>
            </>
          ) : (
            <strong>{text.levelTooHighError}</strong>
          )}
        </p>

        <div className="modal__actions">
          <button type="button" className="button button--quiet" onClick={onClose}>
            {text.cancel}
          </button>
          <button ref={confirmRef} type="submit" className="button button--primary" disabled={!isLevelValid}>
            {text.confirmPrepare}
          </button>
        </div>
      </form>
    </ModalShell>
  )
}
