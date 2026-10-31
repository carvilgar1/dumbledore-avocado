import { useCallback, useState } from 'react'
import type { Notify, Toast } from '../types/ui'

export function useToast() {
  const [toast, setToast] = useState<Toast | null>(null)

  const notify = useCallback<Notify>((message, tone = 'info') => {
    setToast({ id: Date.now(), message, tone })
  }, [])

  const dismiss = useCallback(() => setToast(null), [])

  return { toast, notify, dismiss }
}
