import { useEffect } from 'react'

type ShortcutHandlers = {
  isBlocked: boolean
  onOpenCommandCenter: () => void
  onFocusSearch: () => void
  onRandomSpell: () => void
  onSelectCharacter: (index: number) => void
}

function isTypingTarget(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null
  return element != null && (['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName) || element.isContentEditable)
}

export function useGlobalShortcuts({
  isBlocked,
  onOpenCommandCenter,
  onFocusSearch,
  onRandomSpell,
  onSelectCharacter,
}: ShortcutHandlers) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()

      if ((event.ctrlKey || event.metaKey) && key === 'k') {
        event.preventDefault()
        onOpenCommandCenter()
        return
      }

      if (event.altKey && /^Digit[1-9]$/.test(event.code)) {
        event.preventDefault()
        onSelectCharacter(Number(event.code.slice(-1)) - 1)
        return
      }

      if (isTypingTarget(event.target) || isBlocked) {
        return
      }

      if (event.key === '/') {
        event.preventDefault()
        onFocusSearch()
      } else if (event.shiftKey && key === 's') {
        event.preventDefault()
        onRandomSpell()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isBlocked, onOpenCommandCenter, onFocusSearch, onRandomSpell, onSelectCharacter])
}
