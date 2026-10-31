import { buildLevelClassTags } from '../../services/spellClassification'
import type { ClassLevel } from '../../types/spell'

export function LevelTags({ classLevels }: { classLevels: ClassLevel[] }) {
  return (
    <>
      {buildLevelClassTags(classLevels).map((tag) => (
        <span key={tag.key} className="level-tag">
          {tag.label}
        </span>
      ))}
    </>
  )
}
