import { asText } from '../../utils/text'
import type { SpellRow } from '../../types/spell'

type ParsedTable = { header: string[]; rows: string[][] }

function parseTable(rowsRaw: unknown): ParsedTable | null {
  if (!Array.isArray(rowsRaw)) {
    return null
  }

  const rows: string[][] = []
  let header: string[] | null = null

  for (const row of rowsRaw as SpellRow[]) {
    if (typeof row !== 'object' || row == null || !Array.isArray(row.cells)) {
      continue
    }

    const cells = row.cells.map(asText)
    if (cells.every((cell) => !cell)) {
      continue
    }

    if (!header && row.is_header) {
      header = cells
    } else {
      rows.push(cells)
    }
  }

  const resolvedHeader = header ?? rows.shift() ?? null
  return resolvedHeader && resolvedHeader.length > 0 && rows.length > 0 ? { header: resolvedHeader, rows } : null
}

export function SpellContentTable({ rows: rowsRaw }: { rows: unknown }) {
  const table = parseTable(rowsRaw)
  if (!table) {
    return null
  }

  const columnCount = Math.max(table.header.length, ...table.rows.map((row) => row.length))
  const pad = (cells: string[]) => [...cells, ...Array.from({ length: columnCount - cells.length }, () => '')]

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {pad(table.header).map((cell, index) => (
              <th key={`h-${index}`}>{cell}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr key={`r-${rowIndex}`}>
              {pad(row).map((cell, cellIndex) => (
                <td key={`c-${rowIndex}-${cellIndex}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
