import { useRef, useState } from 'react'
import type { Spellbook } from '../../../hooks/useSpellbook'
import { useI18n } from '../../../i18n/I18nContext'
import { getMetamagicCatalog } from '../../../services/metamagic'
import type { SpellbookProfile } from '../../../types/spellbook'
import { Icon } from '../../common/Icon'
import { ModalShell } from '../../common/ModalShell'

type MetamagicDialogProps = {
  profile: SpellbookProfile
  spellbook: Spellbook
  onClose: () => void
}

export function MetamagicDialog({ profile, spellbook, onClose }: MetamagicDialogProps) {
  const { text } = useI18n()
  const doneRef = useRef<HTMLButtonElement>(null)
  const [customName, setCustomName] = useState('')
  const [customCost, setCustomCost] = useState(1)
  const title = text.metamagicDialogTitle(profile.name)

  const addCustomFeat = () => {
    spellbook.addCustomMetamagic(customName, customCost)
    setCustomName('')
    setCustomCost(1)
  }

  return (
    <ModalShell variant="dialog" label={title} onClose={onClose} initialFocusRef={doneRef} className="modal--wide">
      <h2 className="modal__title">{title}</h2>

      <fieldset className="field">
        <legend className="field__label">{text.srdFeats}</legend>
        <ul className="feat-options">
          {getMetamagicCatalog(text).map((feat) => (
            <li key={feat.id}>
              <label className="feat-option">
                <input
                  type="checkbox"
                  checked={profile.metamagicFeatIds.includes(feat.id)}
                  onChange={() => spellbook.toggleMetamagic(feat.id)}
                />
                <span className="feat-option__text">
                  <strong>{feat.name}</strong>
                  <span>{feat.description}</span>
                </span>
                <span className="feat-chip__cost">{feat.isVariable ? text.variableCost : text.levelCost(feat.levelCost)}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      <fieldset className="field">
        <legend className="field__label">{text.customFeats}</legend>
        {profile.customMetamagic.length > 0 ? (
          <ul className="feat-options">
            {profile.customMetamagic.map((feat) => (
              <li key={feat.id} className="feat-option">
                <span className="feat-option__text">
                  <strong>{feat.name}</strong>
                </span>
                <span className="feat-chip__cost">{text.levelCost(feat.levelCost)}</span>
                <button
                  type="button"
                  className="icon-button icon-button--small"
                  onClick={() => spellbook.removeCustomMetamagic(feat.id)}
                  aria-label={text.removeFeat(feat.name)}
                >
                  <Icon name="close" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <form
          className="inline-form"
          onSubmit={(event) => {
            event.preventDefault()
            addCustomFeat()
          }}
        >
          <input
            className="input"
            aria-label={text.customFeatName}
            placeholder={text.customFeatName}
            value={customName}
            onChange={(event) => setCustomName(event.target.value)}
          />
          <input
            className="input input--number"
            type="number"
            min={0}
            max={9}
            aria-label={text.customFeatCost}
            title={text.customFeatCost}
            value={customCost}
            onChange={(event) => setCustomCost(Number(event.target.value) || 0)}
          />
          <button type="submit" className="button" disabled={!customName.trim()}>
            {text.addCustomFeat}
          </button>
        </form>
      </fieldset>

      <div className="modal__actions">
        <button ref={doneRef} type="button" className="button button--primary" onClick={onClose}>
          {text.done}
        </button>
      </div>
    </ModalShell>
  )
}
