import { useRef } from 'react'
import { useI18n } from '../../i18n/I18nContext'
import { ModalShell } from './ModalShell'

type ConfirmDialogProps = {
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog({ title, message, confirmLabel, onConfirm, onClose }: ConfirmDialogProps) {
  const { text } = useI18n()
  const cancelRef = useRef<HTMLButtonElement>(null)

  return (
    <ModalShell variant="dialog" label={title} onClose={onClose} initialFocusRef={cancelRef}>
      <h2 className="modal__title">{title}</h2>
      <p className="modal__body">{message}</p>
      <div className="modal__actions">
        <button ref={cancelRef} type="button" className="button button--quiet" onClick={onClose}>
          {text.cancel}
        </button>
        <button
          type="button"
          className="button button--danger"
          onClick={() => {
            onConfirm()
            onClose()
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </ModalShell>
  )
}
