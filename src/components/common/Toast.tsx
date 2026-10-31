import { useEffect } from 'react'
import { TOAST_DURATION_MS } from '../../constants/config'
import { useI18n } from '../../i18n/I18nContext'
import type { Toast as ToastModel } from '../../types/ui'
import { Icon } from './Icon'

type ToastProps = {
  toast: ToastModel | null
  onDismiss: () => void
}

export function Toast({ toast, onDismiss }: ToastProps) {
  const { text } = useI18n()

  useEffect(() => {
    if (!toast) {
      return
    }
    const timer = window.setTimeout(onDismiss, toast.tone === 'error' ? TOAST_DURATION_MS * 2 : TOAST_DURATION_MS)
    return () => window.clearTimeout(timer)
  }, [toast, onDismiss])

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast ? (
        <div key={toast.id} className={`toast toast--${toast.tone}`}>
          <p>{toast.message}</p>
          <button type="button" className="icon-button" onClick={onDismiss} aria-label={text.close}>
            <Icon name="close" />
          </button>
        </div>
      ) : null}
    </div>
  )
}
