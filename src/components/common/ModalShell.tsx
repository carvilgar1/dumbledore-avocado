import type { ReactNode, RefObject } from 'react'
import { useModalBehavior } from '../../hooks/useModalBehavior'

type ModalVariant = 'dialog' | 'sheet' | 'drawer' | 'palette'

type ModalShellProps = {
  variant: ModalVariant
  label: string
  onClose: () => void
  initialFocusRef?: RefObject<HTMLElement | null>
  className?: string
  children: ReactNode
}

export function ModalShell({ variant, label, onClose, initialFocusRef, className = '', children }: ModalShellProps) {
  useModalBehavior(onClose, initialFocusRef)

  return (
    <div className={`overlay overlay--${variant}`} onClick={onClose} role="presentation">
      <section
        className={`modal modal--${variant} ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </section>
    </div>
  )
}
