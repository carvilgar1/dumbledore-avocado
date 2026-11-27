import { levelTagLabel } from '../../constants/taxonomy'
import { useI18n } from '../../i18n/I18nContext'
import type { SpellLevelTag } from '../../types/spell'

// Tags carry canonical ids; the label is resolved here with the selected locale, so the
// same spell shows "Sor/Wiz 3" or "Hcr/Mag 3" without reloading the dataset.
export function LevelTags({ tags }: { tags: SpellLevelTag[] }) {
  const { language } = useI18n()

  return (
    <>
      {tags.map((tag) => (
        <span key={tag.key} className="level-tag">
          {levelTagLabel(tag, language)}
        </span>
      ))}
    </>
  )
}
