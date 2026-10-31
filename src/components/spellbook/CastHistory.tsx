import { useI18n } from '../../i18n/I18nContext'
import { metamagicLabel } from '../../services/metamagic'
import type { SpellCastRecord } from '../../types/spellbook'

const VISIBLE_RECORDS = 20

export function CastHistory({ history }: { history: SpellCastRecord[] }) {
  const { text, language } = useI18n()
  const locale = language === 'es' ? 'es-ES' : 'en-US'

  const formatDate = (isoDate: string) => {
    const date = new Date(isoDate)
    return Number.isNaN(date.getTime())
      ? text.noDate
      : date.toLocaleString(locale, { weekday: 'short', hour: '2-digit', minute: '2-digit' })
  }

  return (
    <details className="history">
      <summary>{text.historyTitle(history.length)}</summary>
      {history.length > 0 ? (
        <ol className="history__list">
          {history.slice(0, VISIBLE_RECORDS).map((record) => (
            <li key={record.id}>
              <time dateTime={record.castAt}>{formatDate(record.castAt)}</time>
              <strong>{record.spellName}</strong>
              <span>
                {[...record.metamagic.map((feat) => metamagicLabel(feat, text)), text.castAtLevel(record.level)].join(', ')}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="hint">{text.noCasts}</p>
      )}
    </details>
  )
}
