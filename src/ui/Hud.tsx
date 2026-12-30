import { AnimatePresence, motion } from 'framer-motion'
import { about, objects } from '@/content'
import { useRoom, type PanelId } from '@/store/useRoom'
import { preloadPanel } from './panels'
import { Icon, OBJECT_ICON } from './icons'
import { sfx } from '@/lib/sound'
import ui from '@content/ui.json'

const NAV: PanelId[] = ['map', 'ball', 'globe', 'pennant', 'boots', 'diary', 'laptop']

const chip = 'grid h-11 w-11 place-items-center rounded-full text-parchment/85 outline-none transition hover:bg-parchment/15 hover:text-parchment focus-visible:ring-2 focus-visible:ring-terracotta'

/**
 * Name top-left, toggles top-right, and an icon dock that doubles as keyboard
 * navigation: Tab moves between objects (highlighting them in the room), Enter flies there.
 */
export function Hud() {
  const focus = useRoom((s) => s.focus)
  const panel = useRoom((s) => s.panel)
  const night = useRoom((s) => s.night)
  const sound = useRoom((s) => s.sound)
  const toggleNight = useRoom((s) => s.toggleNight)
  const toggleSound = useRoom((s) => s.toggleSound)
  const setHovered = useRoom((s) => s.setHovered)
  const open = useRoom((s) => s.open)
  const back = useRoom((s) => s.back)
  const ready = useRoom((s) => s.sceneReady)

  const hover = (id: PanelId | null) => {
    if (useRoom.getState().focus) return
    if (id) preloadPanel(id)
    setHovered(id)
  }

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between p-4 md:p-6">
        <button onClick={() => focus && back()} className={`pointer-events-auto text-left ${focus ? 'cursor-pointer' : 'cursor-default'}`} tabIndex={focus ? 0 : -1} aria-label={focus ? objects.ui.back : about.name}>
          <span className="block font-display text-lg leading-tight tracking-tight text-parchment md:text-xl">{about.name}</span>
          <span className="hidden text-xs text-sand/60 md:block">{about.shortLine}</span>
        </button>
        <nav className={`pointer-events-auto flex items-center gap-1 rounded-full bg-ink/40 p-1 ring-1 ring-parchment/10 backdrop-blur transition-opacity ${panel ? 'opacity-0 md:opacity-100' : ''}`} aria-label={ui.settings}>
          <button
            className={chip}
            onClick={() => {
              toggleSound()
              if (!sound) setTimeout(() => sfx('tap'), 50)
            }}
            aria-pressed={sound}
            aria-label={sound ? ui.soundOn : ui.soundOff}
            title={sound ? ui.soundOnShort : ui.soundOffShort}
          >
            {sound ? <Icon.soundOn /> : <Icon.soundOff />}
          </button>
          <button
            className={chip}
            onClick={() => {
              sfx('switch')
              toggleNight()
            }}
            aria-pressed={night}
            aria-label={night ? ui.nightOn : ui.nightOff}
            title={objects.lamp.label}
          >
            {night ? <Icon.moon /> : <Icon.sun />}
          </button>
          <a href="/plain" className="hidden h-11 items-center rounded-full px-3 text-xs font-medium text-parchment/75 hover:bg-parchment/15 hover:text-parchment md:inline-flex">
            {ui.plainVersion}
          </a>
        </nav>
      </header>

      <AnimatePresence>
        {ready && !focus && (
          <motion.nav
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            aria-label={ui.objectsNav}
            className="fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 mx-auto flex w-max max-w-[calc(100vw-1.5rem)] items-center gap-0.5 overflow-x-auto rounded-full bg-ink/55 p-1 ring-1 ring-parchment/10 backdrop-blur"
          >
            {NAV.map((id) => {
              const I = Icon[OBJECT_ICON[id]]
              return (
                <button
                  key={id}
                  className={chip}
                  onClick={() => {
                    sfx('whoosh')
                    open(id)
                  }}
                  onPointerEnter={() => hover(id)}
                  onPointerLeave={() => hover(null)}
                  onFocus={() => hover(id)}
                  onBlur={() => hover(null)}
                  aria-label={`${objects[id].label}: ${objects[id].kicker}`}
                  title={objects[id].kicker}
                >
                  <I />
                </button>
              )
            })}
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}
