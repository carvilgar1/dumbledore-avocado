import type { SpellTextSegment } from '../../types/spell'

type SpellSegmentsProps = {
  segments: SpellTextSegment[]
  onOpenSpell?: (spellId: string) => void
}

// Pure render of the segments prepared by the build: no scanning, no index, no parsing.
export function SpellSegments({ segments, onOpenSpell }: SpellSegmentsProps) {
  if (!onOpenSpell || segments.every((segment) => !segment.r)) {
    return <>{segments.map((segment) => segment.t).join('')}</>
  }

  return (
    <>
      {segments.map((segment, index) =>
        segment.r ? (
          <button
            key={`${index}-${segment.r}`}
            type="button"
            className="link-button spell-reference"
            onClick={() => onOpenSpell(segment.r!)}
          >
            {segment.t}
          </button>
        ) : (
          <span key={index}>{segment.t}</span>
        ),
      )}
    </>
  )
}
