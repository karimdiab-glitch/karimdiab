import { motion } from 'framer-motion'
import { dofe } from '@/content'
import { useRoom } from '@/store/useRoom'

/** Faint contour lines, like an OS map. */
const contours = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240' fill='none' stroke='#1F4E5A' stroke-opacity='0.09' stroke-width='1.2'>${[30, 50, 70, 90, 110]
    .map((r) => `<ellipse cx='120' cy='130' rx='${r * 1.3}' ry='${r}' transform='rotate(-12 120 130)'/>`)
    .join('')}</svg>`,
)}")`

function Stamp({ delay }: { delay: number }) {
  const reduced = useRoom((s) => s.reducedMotion)
  return (
    <motion.span
      initial={reduced ? false : { scale: 2.4, opacity: 0, rotate: -28 }}
      animate={{ scale: 1, opacity: 0.9, rotate: -12 }}
      transition={{ delay, type: 'spring', stiffness: 500, damping: 18 }}
      className="pointer-events-none absolute -right-1 top-1 rounded-md border-[3px] border-[#A8322A] px-2 py-0.5 text-[11px] font-black uppercase tracking-[0.2em] text-[#A8322A] mix-blend-multiply"
      aria-hidden
    >
      {dofe.stamp}
    </motion.span>
  )
}

export default function DofePanel() {
  const reduced = useRoom((s) => s.reducedMotion)
  return (
    <motion.div
      initial={reduced ? false : { clipPath: 'inset(0 0 100% 0)' }}
      animate={{ clipPath: 'inset(0 0 0% 0)' }}
      transition={{ duration: 0.7, ease: [0.3, 0.7, 0.2, 1] }}
      className="mt-6 space-y-8"
    >
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="py-1 text-ink/70">{dofe.levelsTitle}:</span>
        {dofe.levels.map((l) => (
          <span key={l} className="rounded-full bg-nile px-3 py-1 font-semibold text-parchment">
            {l} ✓
          </span>
        ))}
      </div>
      <p className="text-[15px] leading-relaxed text-ink/80">{dofe.explainer}</p>

      <section className="-mx-2 rounded-2xl p-2" style={{ backgroundImage: contours }}>
        <h3 className="px-2 text-xs font-semibold uppercase tracking-[0.16em] text-rust">{dofe.sectionsTitle}</h3>
        <p className="mt-2 px-2 font-display text-lg">{dofe.hoursSummary}</p>
        <ol className="relative mt-4 space-y-5 pl-12">
          <svg className="absolute left-3 top-2 h-[calc(100%-1rem)] w-6" preserveAspectRatio="none" viewBox="0 0 24 100" aria-hidden>
            <motion.path
              d="M12 0 C 2 20, 22 30, 12 50 S 2 80, 12 100"
              fill="none"
              stroke="#C8643B"
              strokeWidth="2.5"
              strokeDasharray="5 5"
              vectorEffect="non-scaling-stroke"
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.6, delay: 0.4, ease: 'easeInOut' }}
            />
          </svg>
          {dofe.sections.map((s, i) => (
            <li key={s.id} className="relative rounded-xl bg-parchment/90 p-4 pr-24 shadow-sm ring-1 ring-ink/10">
              <span className="absolute -left-[42px] top-4 grid h-8 w-8 place-items-center rounded-full border-2 border-terracotta bg-parchment font-display text-sm font-bold text-terracotta">
                {i + 1}
              </span>
              <Stamp delay={0.7 + i * 0.35} />
              <h4 className="font-display text-xl">{s.name}</h4>
              {'detail' in s && <p className="mt-1 text-[15px] leading-relaxed text-ink/80">{s.detail}</p>}
              {'link' in s && s.link && (
                <a href={s.link.href} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-nile underline decoration-terracotta/50 underline-offset-4 hover:decoration-terracotta">
                  {s.link.label} →
                </a>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-rust">{dofe.gotTitle}</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {dofe.got.map((g) => (
            <li key={g} className="rounded-full bg-white/60 px-4 py-2 font-display text-lg ring-1 ring-ink/10">
              {g}
            </li>
          ))}
        </ul>
      </section>
    </motion.div>
  )
}
