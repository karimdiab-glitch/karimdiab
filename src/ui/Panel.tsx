import { Suspense, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useRoom, type PanelId } from '@/store/useRoom'
import { useMediaQuery } from '@/lib/useMediaQuery'
import { objects } from '@/content'
import { FULLSCREEN, PANEL_BODIES } from './panels'
import { PanelBoundary } from './PanelBoundary'

function BackButton({ onClick, dark, btnRef }: { onClick: () => void; dark?: boolean; btnRef: React.RefObject<HTMLButtonElement | null> }) {
  return (
    <button
      ref={btnRef}
      onClick={onClick}
      className={`-ml-2 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-terracotta ${
        dark ? 'bg-parchment/10 text-parchment ring-1 ring-parchment/20 backdrop-blur hover:bg-parchment/20' : 'text-ink/70 hover:bg-ink/5 hover:text-ink'
      }`}
    >
      <span aria-hidden>←</span> {objects.ui.back}
    </button>
  )
}

/** Side panel on desktop, bottom sheet on mobile, or fullscreen for the map, gallery and diary. */
export function Panel() {
  const panel = useRoom((s) => s.panel)
  const back = useRoom((s) => s.back)
  const reduced = useRoom((s) => s.reducedMotion)
  const desktop = useMediaQuery('(min-width: 768px)')
  const backBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (panel) backBtn.current?.focus({ preventScroll: true })
  }, [panel])

  const id = panel && panel !== 'lamp' ? (panel as PanelId) : null
  const Body = id ? PANEL_BODIES[id] : null
  const full = id ? FULLSCREEN.has(id) : false
  const copy = id ? objects[id] : null
  const transition = reduced ? { duration: 0 } : { type: 'spring' as const, stiffness: 260, damping: 32 }

  const fallback = <div className={`m-8 h-24 animate-pulse rounded-lg ${full ? 'bg-parchment/10' : 'bg-ink/5'}`} />

  return (
    <AnimatePresence>
      {id && Body && copy && full && (
        <motion.div
          key={`full-${id}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="panel-title"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.02 }}
          transition={{ duration: reduced ? 0 : 0.35, ease: [0.3, 0.7, 0.3, 1] }}
          className="fixed inset-0 z-30 bg-ink/90 backdrop-blur-md"
        >
          <div className="absolute left-4 top-3 z-20 md:left-6 md:top-5">
            <BackButton onClick={back} dark btnRef={backBtn} />
          </div>
          <PanelBoundary dark>
            <Suspense fallback={fallback}>
              <Body />
            </Suspense>
          </PanelBoundary>
        </motion.div>
      )}
      {id && Body && copy && !full && (
        <motion.aside
          key={id}
          role="dialog"
          aria-modal="false"
          aria-labelledby="panel-title"
          initial={desktop ? { x: '104%' } : { y: '104%' }}
          animate={{ x: 0, y: 0 }}
          exit={reduced ? { opacity: 0 } : desktop ? { x: '104%' } : { y: '104%' }}
          transition={transition}
          drag={desktop ? false : 'y'}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.6 }}
          onDragEnd={(_, info) => {
            if (info.offset.y > 120 || info.velocity.y > 600) back()
          }}
          className={
            desktop
              ? 'fixed bottom-4 right-4 top-4 z-30 flex w-[min(500px,42vw)] flex-col overflow-hidden rounded-2xl bg-parchment text-ink shadow-2xl shadow-black/40'
              : 'fixed inset-x-0 bottom-0 z-30 flex max-h-[62dvh] flex-col overflow-hidden rounded-t-3xl bg-parchment text-ink shadow-2xl shadow-black/50'
          }
        >
          {!desktop && <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-ink/20" aria-hidden />}
          <header className="flex shrink-0 items-center justify-between px-6 pt-4 md:px-8 md:pt-6">
            <BackButton onClick={back} btnRef={backBtn} />
            {desktop && <kbd className="rounded border border-ink/15 px-1.5 py-0.5 font-sans text-[11px] text-ink/45">{objects.ui.closeHint}</kbd>}
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-10 pt-4 md:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-rust">{copy.kicker}</p>
            <h2 id="panel-title" className="mt-2 font-display text-3xl leading-tight tracking-tight text-ink md:text-4xl">
              {copy.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink/75">{copy.intro}</p>
            <PanelBoundary>
              <Suspense fallback={fallback}>
                <Body />
              </Suspense>
            </PanelBoundary>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
