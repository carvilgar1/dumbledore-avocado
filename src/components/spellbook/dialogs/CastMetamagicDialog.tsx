import { useRef, useState } from 'react'
import { useI18n } from '../../../i18n/I18nContext'
import { metamagicCost } from '../../../services/metamagic'
import { freeSlotLevelsFrom } from '../../../services/spellbookActions'
import { getRemainingSlots } from '../../../services/spellbookProfile'
import type { AppliedMetamagic, BookEntry, MetamagicOption, SpellbookProfile } from '../../../types/spellbook'
import { ModalShell } from '../../common/ModalShell'
import { MetamagicPicker } from './MetamagicPicker'

type CastMetamagicDialogProps = {
  entry: BookEntry
  profile: SpellbookProfile
  knownMetamagic: MetamagicOption[]
  onCast: (slotLevel: number, metamagic: AppliedMetamagic[]) => void
  onManageMetamagic: () => void
  onClose: () => void
}

export function CastMetamagicDialog({
  entry,
  profile,
  knownMetamagic,
  onCast,
  onManageMetamagic,
  onClose,
}: CastMetamagicDialogProps) {
  const { text } = useI18n()
  const confirmRef = useRef<HTMLButtonElement>(null)
  const [metamagic, setMetamagic] = useState<AppliedMetamagic[]>([])
  const [requestedLevel, setRequestedLevel] = useState<number | null>(null)
  const title = text.castMetamagicTitle(entry.name)

  const availableLevels = freeSlotLevelsFrom(profile, entry.level + metamagicCost(metamagic))
  const slotLevel =
    requestedLevel != null && availableLevels.includes(requestedLevel) ? requestedLevel : (availableLevels[0] ?? null)

  return (
    <ModalShell variant="dialog" label={title} onClose={onClose} initialFocusRef={confirmRef}>
      <form
        className="form"
        onSubmit={(event) => {
          event.preventDefault()
          if (slotLevel != null) {
            onCast(slotLevel, metamagic)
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

        {slotLevel != null ? (
          <label className="field">
            <span className="field__label">{text.slotToSpend}</span>
            <select className="select" value={slotLevel} onChange={(event) => setRequestedLevel(Number(event.target.value))}>
              {availableLevels.map((level) => (
                <option key={level} value={level}>
                  {text.slotOption(level, getRemainingSlots(profile, level))}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p className="slot-preview" data-invalid>
            <strong>{text.noSlotForCast}</strong>
          </p>
        )}

        <div className="modal__actions">
          <button type="button" className="button button--quiet" onClick={onClose}>
            {text.cancel}
          </button>
          <button ref={confirmRef} type="submit" className="button button--primary" disabled={slotLevel == null}>
            {slotLevel != null ? text.confirmCast(slotLevel) : text.cast}
          </button>
        </div>
      </form>
    </ModalShell>
  )
}
