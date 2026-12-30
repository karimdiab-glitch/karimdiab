import { useEffect, useRef } from 'react'

/**
 * Esc handler that wins over the global "Esc = back to the room" while `active`
 * (e.g. close a lightbox first). Registered in the capture phase on window.
 */
export function useEscape(active: boolean, handler: () => void) {
  const h = useRef(handler)
  h.current = handler
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      e.preventDefault()
      h.current()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [active])
}
