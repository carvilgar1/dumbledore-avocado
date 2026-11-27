import type { SpellContentBlock } from '../../types/spell'
import { SpellContentTable } from './SpellContentTable'
import { SpellSegments } from './SpellSegments'

type BlockContext = {
  onOpenSpell?: (spellId: string) => void
}

function SpellContentBlockView({ block, context }: { block: SpellContentBlock; context: BlockContext }) {
  if (block.type === 'paragraph') {
    return (
      <p>
        <SpellSegments segments={block.segments} onOpenSpell={context.onOpenSpell} />
      </p>
    )
  }

  if (block.type === 'list') {
    return (
      <ul>
        {block.items.map((item, itemIndex) => (
          <li key={itemIndex}>
            <SpellSegments segments={item} onOpenSpell={context.onOpenSpell} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div>
      <SpellContentTable head={block.head} rows={block.rows} onOpenSpell={context.onOpenSpell} />
    </div>
  )
}

type SpellDescriptionProps = {
  content: SpellContentBlock[]
  onOpenSpell?: (spellId: string) => void
}

export function SpellDescription({ content, onOpenSpell }: SpellDescriptionProps) {
  const context: BlockContext = { onOpenSpell }
  return (
    <section className="description">
      {content.map((block, index) => (
        <SpellContentBlockView key={index} block={block} context={context} />
      ))}
    </section>
  )
}
