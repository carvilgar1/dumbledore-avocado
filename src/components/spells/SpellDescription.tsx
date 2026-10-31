import { isBoilerplateParagraph } from '../../services/spellContent'
import type { SpellContentBlock } from '../../types/spell'
import { asText } from '../../utils/text'
import { SpellContentTable } from './SpellContentTable'

function SpellContentBlockView({ block, index }: { block: SpellContentBlock; index: number }) {
  const type = asText(block.type).toLowerCase()

  if (type === 'paragraph') {
    const paragraph = asText(block.text)
    return paragraph && !isBoilerplateParagraph(paragraph) ? <p>{paragraph}</p> : null
  }

  if (type === 'list' && Array.isArray(block.items)) {
    const items = block.items.map(asText).filter((item) => item && !isBoilerplateParagraph(item))
    return items.length > 0 ? (
      <ul>
        {items.map((item, itemIndex) => (
          <li key={`li-${index}-${itemIndex}`}>{item}</li>
        ))}
      </ul>
    ) : null
  }

  if (type === 'table') {
    return (
      <div>
        <SpellContentTable rows={block.rows} />
      </div>
    )
  }

  return null
}

export function SpellDescription({ content }: { content: SpellContentBlock[] }) {
  return (
    <section className="description">
      {content.map((block, index) => (
        <SpellContentBlockView key={index} block={block} index={index} />
      ))}
    </section>
  )
}
