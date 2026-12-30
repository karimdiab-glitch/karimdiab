import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useRoom } from '@/store/useRoom'
import ui from '@content/ui.json'

const MAX_MS = 3000

/** Sand fills an hourglass while the room loads. Never blocks for more than 3 s. */
export function Loader() {
  const ready = useRoom((s) => s.sceneReady)
  const [gone, setGone] = useState(false)
  const [p, setP] = useState(0)

  useEffect(() => {
    if (gone) return
    const t0 = performance.now()
    let raf = 0
    const tick = () => {
      const el = performance.now() - t0
      const target = useRoom.getState().sceneReady ? 1 : Math.min(0.92, 1 - Math.exp(-el / 900))
      setP((v) => v + (target - v) * 0.12)
      if (el > MAX_MS) setGone(true)
      else raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    // rAF pauses in background tabs: a plain timer guarantees the 3 s cap either way
    const cap = setTimeout(() => setGone(true), MAX_MS)
    // The loop stops once the loader is gone: a setState every frame forever would starve
    // React's low-priority work (Suspense retries), leaving lazy panels stuck on their skeleton.
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(cap)
    }
  }, [gone])

  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => setGone(true), 450)
    return () => clearTimeout(t)
  }, [ready])

  const top = 1 - p
  return (
    <AnimatePresence>
      {!gone && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-ink"
          exit={{ opacity: 0, transition: { duration: 0.6 } }}
          role="progressbar"
          aria-label={ui.loading}
          aria-valuenow={Math.round(p * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="flex flex-col items-center gap-5">
            <svg width="76" height="112" viewBox="0 0 76 112" aria-hidden>
              <defs>
                <clipPath id="hg-top">
                  <path d="M10 8 H66 C66 34 42 46 38 56 C34 46 10 34 10 8Z" />
                </clipPath>
                <clipPath id="hg-bot">
                  <path d="M38 56 C42 66 66 78 66 104 H10 C10 78 34 66 38 56Z" />
                </clipPath>
              </defs>
              <rect x="10" y={8 + 48 * (1 - top)} width="56" height={48 * top} fill="#E8D5B0" clipPath="url(#hg-top)" />
              <rect x="10" y={104 - 48 * p} width="56" height={48 * p} fill="#E8D5B0" clipPath="url(#hg-bot)" />
              {p < 0.99 && <rect x="37" y="54" width="2" height={50 - 48 * p} fill="#E8D5B0" opacity="0.8" />}
              <path d="M10 8 H66 C66 34 42 46 38 56 C42 66 66 78 66 104 H10 C10 78 34 66 38 56 C34 46 10 34 10 8Z" fill="none" stroke="#F3E9D2" strokeOpacity="0.55" strokeWidth="2" />
              <rect x="4" y="2" width="68" height="6" rx="3" fill="#C8643B" />
              <rect x="4" y="104" width="68" height="6" rx="3" fill="#C8643B" />
            </svg>
            <p className="font-display text-lg text-parchment">{ui.loaderTitle}</p>
            <p className="-mt-3 text-xs tabular-nums tracking-widest text-sand/50">{Math.round(p * 100)}%</p>
            <button onClick={() => setGone(true)} className="min-h-11 rounded-full px-4 text-xs text-sand/60 hover:text-parchment">
              {ui.skip} →
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
