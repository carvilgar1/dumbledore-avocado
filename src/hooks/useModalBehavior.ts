import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

// Only the topmost open modal reacts to Escape; scroll stays locked while any is open.
const modalStack: Array<RefObject<() => void>> = []
let lockedOverflow = ''

function handleEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && modalStack.length > 0) {
    event.preventDefault()
    modalStack[modalStack.length - 1].current()
  }
}

export function useModalBehavior(onClose: () => void, initialFocusRef?: RefObject<HTMLElement | null>) {
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    if (modalStack.length === 0) {
      lockedOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      document.addEventListener('keydown', handleEscape)
    }
    modalStack.push(onCloseRef)
    const focusTimer = window.setTimeout(() => initialFocusRef?.current?.focus(), 0)

    return () => {
      window.clearTimeout(focusTimer)
      modalStack.splice(modalStack.indexOf(onCloseRef), 1)
      if (modalStack.length === 0) {
        document.body.style.overflow = lockedOverflow
        document.removeEventListener('keydown', handleEscape)
      }
      if (previouslyFocused?.isConnected) {
        previouslyFocused.focus()
      }
    }
  }, [initialFocusRef])
}
