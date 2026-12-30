import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { football } from '@/content'
import { useRoom } from '@/store/useRoom'
import { seeded } from '@/lib/mapArt'

const COLORS = ['#C8643B', '#E8D5B0', '#1F4E5A', '#F3E9D2']

/** Football easter egg: five quick taps on the ball. */
export function Goal() {
  const goalAt = useRoom((s) => s.goalAt)
  const reduced = useRoom((s) => s.reducedMotion)
  const [on, setOn] = useState(false)
  const bits = useMemo(() => {
    const r = seeded(goalAt | 0)
    return Array.from({ length: reduced ? 0 : 70 }, () => ({ x: r() * 100, d: r() * 0.6, rot: r() * 720 - 360, w: 6 + r() * 8, c: COLORS[Math.floor(r() * 4)], drift: (r() - 0.5) * 30 }))
  }, [goalAt, reduced])

  useEffect(() => {
    if (!goalAt) return
    setOn(true)
    const t = setTimeout(() => setOn(false), 2800)
    return () => clearTimeout(t)
  }, [goalAt])

  return (
    <AnimatePresence>
      {on && (
        <motion.div key={goalAt} className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="status">
          {bits.map((b, i) => (
            <motion.span
              key={i}
              className="absolute top-0 block rounded-[2px]"
              style={{ left: `${b.x}%`, width: b.w, height: b.w * 0.45, background: b.c }}
              initial={{ y: -40, rotate: 0 }}
              animate={{ y: '110vh', x: b.drift * 4, rotate: b.rot }}
              transition={{ duration: 2.2 + b.d, delay: b.d * 0.5, ease: [0.2, 0.6, 0.4, 1] }}
            />
          ))}
          <div className="absolute inset-0 grid place-items-center">
            <motion.div className="text-center" initial={{ scale: reduced ? 1 : 0.3, rotate: -8 }} animate={{ scale: 1, rotate: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
              <p className="font-display text-[clamp(4rem,16vw,11rem)] font-black leading-none text-terracotta [text-shadow:0_6px_0_#1B1B1F]">{football.goal.title}</p>
              <p className="mt-3 rounded-full bg-ink/70 px-4 py-2 text-sm text-parchment md:text-base">{football.goal.sub}</p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
