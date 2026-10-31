import { useRef, useState } from 'react'
import { useI18n } from '../../i18n/I18nContext'
import type { CommandAction } from '../../types/ui'
import { normalizeLooseText } from '../../utils/text'
import { Icon } from '../common/Icon'
import { ModalShell } from '../common/ModalShell'

type CommandCenterProps = {
  actions: CommandAction[]
  onClose: () => void
}

export function CommandCenter({ actions, onClose }: CommandCenterProps) {
  const { text } = useI18n()
  const [term, setTerm] = useState('')
  const [highlighted, setHighlighted] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const normalizedTerm = normalizeLooseText(term)
  const visibleActions = normalizedTerm
    ? actions.filter((action) =>
        normalizeLooseText([action.label, ...action.keywords].join(' ')).includes(normalizedTerm),
      )
    : actions
  const activeIndex = Math.min(highlighted, Math.max(0, visibleActions.length - 1))

  const runAction = (action: CommandAction) => {
    onClose()
    action.run()
  }

  return (
    <ModalShell variant="palette" label={text.commandCenterTitle} onClose={onClose} initialFocusRef={inputRef}>
      <label className="palette__search">
        <Icon name="search" />
        <input
          ref={inputRef}
          type="search"
          value={term}
          aria-label={text.commandCenterTitle}
          placeholder={text.commandCenterPlaceholder}
          onChange={(event) => {
            setTerm(event.target.value)
            setHighlighted(0)
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault()
              const step = event.key === 'ArrowDown' ? 1 : -1
              setHighlighted((activeIndex + step + visibleActions.length) % Math.max(1, visibleActions.length))
            } else if (event.key === 'Enter' && visibleActions[activeIndex]) {
              event.preventDefault()
              runAction(visibleActions[activeIndex])
            }
          }}
        />
      </label>

      <ul className="palette__list">
        {visibleActions.map((action, index) => (
          <li key={action.id}>
            <button
              type="button"
              className="palette__item"
              data-active={index === activeIndex || undefined}
              onMouseEnter={() => setHighlighted(index)}
              onClick={() => runAction(action)}
            >
              <span>{action.label}</span>
              {action.hint ? <kbd>{action.hint}</kbd> : null}
            </button>
          </li>
        ))}
      </ul>
      {visibleActions.length === 0 ? <p className="empty-note">{text.noCommandMatches}</p> : null}
    </ModalShell>
  )
}
