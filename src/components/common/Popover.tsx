import { useCallback, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useDismiss } from '../../hooks/useDismiss'

type PopoverProps = {
  trigger: (props: { isOpen: boolean; toggle: () => void }) => ReactNode
  align?: 'start' | 'end'
  className?: string
  children: (close: () => void) => ReactNode
}

export function Popover({ trigger, align = 'end', className = '', children }: PopoverProps) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setIsOpen(false), [])
  useDismiss(containerRef, isOpen, close)

  return (
    <div className="popover" ref={containerRef}>
      {trigger({ isOpen, toggle: () => setIsOpen((current) => !current) })}
      {isOpen ? (
        <div className={`popover__panel popover__panel--${align} ${className}`.trim()}>{children(close)}</div>
      ) : null}
    </div>
  )
}

type MenuItem = {
  label: string
  onSelect: () => void
  tone?: 'danger'
}

type MenuProps = {
  label: string
  items: MenuItem[]
  trigger: ReactNode
}

export function Menu({ label, items, trigger }: MenuProps) {
  return (
    <Popover
      trigger={({ isOpen, toggle }) => (
        <button
          type="button"
          className="icon-button"
          aria-label={label}
          title={label}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          onClick={toggle}
        >
          {trigger}
        </button>
      )}
    >
      {(close) => (
        <ul className="menu" role="menu" aria-label={label}>
          {items.map((item) => (
            <li key={item.label} role="none">
              <button
                type="button"
                role="menuitem"
                className={`menu__item ${item.tone === 'danger' ? 'menu__item--danger' : ''}`.trim()}
                onClick={() => {
                  close()
                  item.onSelect()
                }}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Popover>
  )
}
