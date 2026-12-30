import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { about } from '@/content'
import { useRoom } from '@/store/useRoom'

const KEY = 'karim-room:visited'

/** One quiet line on the very first visit, gone after a few seconds or the first click. */
export function FirstVisitHint() {
  const ready = useRoom((s) => s.sceneReady)
  const focus = useRoom((s) => s.focus)
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (!ready) return
    let seen = true
    try {
      seen = localStorage.getItem(KEY) === '1'
      localStorage.setItem(KEY, '1')
    } catch {
      seen = false
    }
    if (seen) return
    const a = setTimeout(() => setShow(true), 900)
    const b = setTimeout(() => setShow(false), 7500)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [ready])

  useEffect(() => {
    if (focus) setShow(false)
  }, [focus])

  return (
    <AnimatePresence>
      {show && (
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="pointer-events-none fixed inset-x-0 bottom-24 z-20 text-center font-display text-base italic text-parchment/85 [text-shadow:0_2px_12px_rgba(0,0,0,0.6)] md:text-lg"
          role="status"
        >
          {about.firstVisitHint}
        </motion.p>
      )}
    </AnimatePresence>
  )
}
