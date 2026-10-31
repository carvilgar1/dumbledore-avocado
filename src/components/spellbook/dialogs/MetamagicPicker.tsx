import { useI18n } from '../../../i18n/I18nContext'
import { applyMetamagic, metamagicCost } from '../../../services/metamagic'
import type { AppliedMetamagic, MetamagicOption } from '../../../types/spellbook'
import { SPELL_LEVEL_MAX } from '../../../constants/config'

type MetamagicPickerProps = {
  baseLevel: number
  options: MetamagicOption[]
  value: AppliedMetamagic[]
  onChange: (value: AppliedMetamagic[]) => void
  onManage: () => void
}

export function MetamagicPicker({ baseLevel, options, value, onChange, onManage }: MetamagicPickerProps) {
  const { text } = useI18n()

  if (options.length === 0) {
    return (
      <div className="field">
        <span className="field__label">{text.metamagicTitle}</span>
        <p className="hint">
          {text.noKnownMetamagic}{' '}
          <button type="button" className="link-button" onClick={onManage}>
            {text.manageMetamagic}
          </button>
        </p>
      </div>
    )
  }

  const findApplied = (featId: string) => value.find((feat) => feat.featId === featId)

  const toggle = (option: MetamagicOption) =>
    onChange(
      findApplied(option.id) ? value.filter((feat) => feat.featId !== option.id) : [...value, applyMetamagic(option)],
    )

  const setVariableCost = (featId: string, levelCost: number) =>
    onChange(value.map((feat) => (feat.featId === featId ? { ...feat, levelCost } : feat)))

  // Variable feats (Heighten) ask for the target spell level instead of a raw level count.
  const variableTargets = (applied: AppliedMetamagic) => {
    const otherCosts = metamagicCost(value) - applied.levelCost
    const highest = Math.max(baseLevel + 1, SPELL_LEVEL_MAX - otherCosts)
    return Array.from({ length: highest - baseLevel }, (_, index) => baseLevel + index + 1)
  }

  return (
    <fieldset className="field">
      <legend className="field__label">{text.metamagicTitle}</legend>
      <ul className="feat-options feat-options--compact">
        {options.map((option) => {
          const applied = findApplied(option.id)
          return (
            <li key={option.id} className="feat-option">
              <label className="feat-option__toggle">
                <input type="checkbox" checked={applied != null} onChange={() => toggle(option)} />
                <span className="feat-option__text">
                  <strong>{option.name}</strong>
                  <span>{option.description}</span>
                </span>
              </label>
              {option.isVariable && applied ? (
                <select
                  className="select select--compact"
                  aria-label={text.heightenTo}
                  title={text.heightenTo}
                  value={baseLevel + applied.levelCost}
                  onChange={(event) => setVariableCost(option.id, Number(event.target.value) - baseLevel)}
                >
                  {variableTargets(applied).map((level) => (
                    <option key={level} value={level}>
                      {text.levelOption(level)}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="feat-chip__cost">
                  {option.isVariable ? text.variableCost : text.levelCost(option.levelCost)}
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </fieldset>
  )
}
