import type { SpellTextSegment } from '../../types/spell'
import { SpellSegments } from './SpellSegments'

type SpellContentTableProps = {
  head: SpellTextSegment[][]
  rows: SpellTextSegment[][][]
  onOpenSpell?: (spellId: string) => void
}

export function SpellContentTable({ head, rows, onOpenSpell }: SpellContentTableProps) {
  const columnCount = Math.max(head.length, ...rows.map((row) => row.length))
  const pad = (cells: SpellTextSegment[][]) => [
    ...cells,
    ...Array.from({ length: columnCount - cells.length }, () => [] as SpellTextSegment[]),
  ]

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {pad(head).map((cell, index) => (
              <th key={`h-${index}`}>
                <SpellSegments segments={cell} onOpenSpell={onOpenSpell} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={`r-${rowIndex}`}>
              {pad(row).map((cell, cellIndex) => (
                <td key={`c-${rowIndex}-${cellIndex}`}>
                  <SpellSegments segments={cell} onOpenSpell={onOpenSpell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
