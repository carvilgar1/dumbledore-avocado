import { useRef, useState } from 'react'
import { CASTER_CLASSES, CHARACTER_LEVELS } from '../../../constants/classes'
import { useI18n } from '../../../i18n/I18nContext'
import { findCasterClass } from '../../../services/casterClass'
import type { CastingMode, ProfileDetails, SpellbookProfile } from '../../../types/spellbook'
import { ModalShell } from '../../common/ModalShell'

type CharacterDialogProps = {
  profile?: SpellbookProfile
  onSubmit: (details: ProfileDetails, mode: CastingMode) => void
  onClose: () => void
}

export function CharacterDialog({ profile, onSubmit, onClose }: CharacterDialogProps) {
  const { text, language } = useI18n()
  const nameRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(profile?.name ?? '')
  const [className, setClassName] = useState(profile?.className ?? '')
  const [characterLevel, setCharacterLevel] = useState(profile?.characterLevel ?? 1)
  const [mode, setMode] = useState<CastingMode>(profile?.isPreparedSpellcasting ? 'prepared' : 'spontaneous')
  const isEditing = profile != null
  const title = isEditing ? text.editCharacterTitle : text.createCharacterTitle

  const changeClass = (classId: string) => {
    setClassName(classId)
    const casting = findCasterClass(classId)?.casting
    if (!isEditing && casting) {
      setMode(casting)
    }
  }

  const modes: Array<{ value: CastingMode; label: string; hint: string }> = [
    { value: 'spontaneous', label: text.spontaneousCaster, hint: text.spontaneousHint },
    { value: 'prepared', label: text.preparedCaster, hint: text.preparedHint },
  ]

  return (
    <ModalShell variant="dialog" label={title} onClose={onClose} initialFocusRef={nameRef}>
      <form
        className="form"
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit({ name, className, characterLevel }, mode)
          onClose()
        }}
      >
        <h2 className="modal__title">{title}</h2>

        <label className="field">
          <span className="field__label">{text.characterName}</span>
          <input ref={nameRef} className="input" value={name} onChange={(event) => setName(event.target.value)} />
        </label>

        <div className="field-row">
          <label className="field">
            <span className="field__label">{text.characterClass}</span>
            <select className="select" value={className} onChange={(event) => changeClass(event.target.value)}>
              <option value="">{text.classNone}</option>
              {CASTER_CLASSES.map((casterClass) => (
                <option key={casterClass.id} value={casterClass.id}>
                  {casterClass[language]}
                </option>
              ))}
            </select>
          </label>

          <label className="field field--narrow">
            <span className="field__label">{text.characterLevel}</span>
            <select
              className="select"
              value={characterLevel}
              onChange={(event) => setCharacterLevel(Number(event.target.value))}
            >
              {CHARACTER_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="hint">{text.classHint}</p>

        <fieldset className="field choice-group" disabled={isEditing}>
          <legend className="field__label">{text.casterType}</legend>
          {modes.map((option) => (
            <label key={option.value} className="choice">
              <input
                type="radio"
                name="caster-type"
                value={option.value}
                checked={mode === option.value}
                onChange={() => setMode(option.value)}
              />
              <span className="choice__text">
                <strong>{option.label}</strong>
                <span>{option.hint}</span>
              </span>
            </label>
          ))}
          {isEditing ? <p className="hint">{text.casterTypeLocked}</p> : null}
        </fieldset>

        <div className="modal__actions">
          <button type="button" className="button button--quiet" onClick={onClose}>
            {text.cancel}
          </button>
          <button type="submit" className="button button--primary">
            {isEditing ? text.save : text.create}
          </button>
        </div>
      </form>
    </ModalShell>
  )
}
