import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, animate } from 'framer-motion'
import { objects, places, photoUrl, type Place } from '@/content'
import { LAND, NILE, routePath, seeded, tornEdge } from '@/lib/mapArt'
import { useRoom } from '@/store/useRoom'
import { useEscape } from '@/lib/useEscape'
import { sfx } from '@/lib/sound'
import ui from '@content/ui.json'

const W = 1000
const H = 700
const INK = '#5A3B22'
const RED = '#A8322A'
const DRAW = 4.2 // seconds for the trail to draw

function Compass({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={2}>
      <circle r={44} fill="none" />
      <circle r={38} fill="none" strokeDasharray="3 5" />
      {Array.from({ length: 8 }).map((_, i) => {
        const L = i % 2 ? 32 : 60
        return (
          <path
            key={i}
            transform={`rotate(${i * 45})`}
            d={`M0 ${-L} L8 0 L0 8 L-8 0Z`}
            fill={i % 2 ? '#C9A46C' : i === 0 ? RED : INK}
            stroke="none"
          />
        )
      })}
      <text y={-68} textAnchor="middle" className="font-hand" fontSize={30} fill={INK} stroke="none">
        N
      </text>
    </g>
  )
}

function Serpent({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={3} fill="#6E8F6A">
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${i * 34 - 15 + i * 2} 0 a ${15 - i * 2} ${15 - i * 2} 0 0 1 ${30 - i * 4} 0`} />
      ))}
      <ellipse cx={-22} cy={-14} rx={15} ry={10} transform="rotate(-23 -22 -14)" />
      <circle cx={-26} cy={-17} r={2.5} fill={INK} stroke="none" />
      <path d="M125 0 q17 -10 25 -2" fill="none" />
      <path d="M-36 -10 l-12 4 m12 -4 l-10 -6" fill="none" strokeWidth={2} stroke={RED} />
    </g>
  )
}

function Ship({ x, y, angle }: { x: number; y: number; angle: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(0.9)`}>
      <path d="M-16 4 L16 4 L11 12 L-11 12Z" fill="#6A3B25" stroke={INK} strokeWidth={1.5} />
      <path d="M0 4 V-22" stroke={INK} strokeWidth={2} />
      <path d="M1 -20 Q14 -10 1 0Z" fill="#F3E9D2" stroke={INK} strokeWidth={1.5} />
      <path d="M-1 -16 Q-11 -8 -1 -1Z" fill="#F3E9D2" stroke={INK} strokeWidth={1.5} />
      <path d="M0 -22 l8 3 l-8 3" fill={RED} />
    </g>
  )
}

function StoryCard({ place, onClose, onStep }: { place: Place; onClose: () => void; onStep: (d: number) => void }) {
  const img = photoUrl(place.photo)
  const i = places.findIndex((p) => p.id === place.id)
  return (
    <motion.article
      key={place.id}
      initial={{ opacity: 0, y: 16, rotate: -1.5 }}
      animate={{ opacity: 1, y: 0, rotate: -0.6 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      className="paper-card absolute bottom-3 left-3 right-3 z-10 max-h-[70%] overflow-y-auto rounded-md p-5 text-ink shadow-2xl md:bottom-auto md:left-auto md:right-6 md:top-6 md:max-h-[88%] md:w-[340px]"
      aria-labelledby="place-title"
    >
      <button onClick={onClose} aria-label={ui.close} className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full text-ink/60 hover:bg-ink/5 hover:text-ink">
        ✕
      </button>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
        {place.country} · {place.years}
      </p>
      <h3 id="place-title" className="mt-1 font-display text-3xl">
        {place.name}
      </h3>
      <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{place.story}</p>
      {img && <img src={img} alt={place.name} loading="lazy" className="mt-4 aspect-[4/3] w-full rounded object-cover" />}
      <h4 className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-nile">{ui.map.tookAway}</h4>
      <p className="mt-1.5 text-[15px] leading-relaxed text-ink/80">{place.tookAway}</p>
      <div className="mt-5 flex justify-between">
        <button disabled={i === 0} onClick={() => onStep(-1)} className="min-h-11 rounded-full px-3 text-sm text-ink/70 hover:bg-ink/5 disabled:opacity-30">
          ← {places[i - 1]?.name ?? ''}
        </button>
        <button disabled={i === places.length - 1} onClick={() => onStep(1)} className="min-h-11 rounded-full px-3 text-sm text-ink/70 hover:bg-ink/5 disabled:opacity-30">
          {places[i + 1]?.name ?? ''} →
        </button>
      </div>
    </motion.article>
  )
}

export default function MapPanel() {
  const copy = objects.map
  const reduced = useRoom((s) => s.reducedMotion)
  const [selected, setSelected] = useState<string | null>(null)
  const [ship, setShip] = useState({ x: 0, y: 0, angle: 0 })
  const route = useRef<SVGPathElement>(null)
  const stops = useMemo(() => places.map((p) => [p.map.x, p.map.y] as const), [])
  const d = useMemo(() => routePath(stops, W, H), [stops])
  const edge = useMemo(() => tornEdge(W, H, 7, 110, [6, 22]).map((p) => p.join(',')).join(' '), [])
  const waves = useMemo(() => {
    const r = seeded(3)
    return Array.from({ length: 18 }, () => [(0.3 + r() * 0.14) * W, (0.12 + r() * 0.78) * H])
  }, [])

  useEscape(!!selected, () => setSelected(null))

  // ship sails the route in step with the ink
  useEffect(() => {
    const path = route.current
    if (!path) return
    const len = path.getTotalLength()
    const place = (t: number) => {
      const a = path.getPointAtLength(Math.max(0, t * len - 1))
      const b = path.getPointAtLength(Math.min(len, t * len + 1))
      setShip({ x: b.x, y: b.y - 6, angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI * 0.25 })
    }
    if (reduced) return place(1)
    const ctrl = animate(0, 1, { duration: DRAW, ease: [0.45, 0, 0.25, 1], delay: 0.5, onUpdate: place })
    return () => ctrl.stop()
  }, [reduced])

  const sel = places.find((p) => p.id === selected) ?? null
  const choose = (id: string) => {
    sfx('tap')
    setSelected(id)
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-3 pb-4 pt-16 md:px-10 md:pt-6">
      <header className="w-full max-w-[1100px] text-parchment md:pl-40">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">{copy.kicker}</p>
        <h2 id="panel-title" className="mt-1 font-display text-2xl md:text-3xl">
          {copy.intro}
        </h2>
      </header>
      <div className="relative w-full max-w-[1100px]">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto max-h-[78dvh] w-full drop-shadow-[0_24px_40px_rgba(0,0,0,0.55)]" role="img" aria-label={ui.map.aria}>
          <defs>
            <radialGradient id="parch" cx="50%" cy="50%" r="65%">
              <stop offset="0" stopColor="#F6EBD3" />
              <stop offset="0.72" stopColor="#EBD5AA" />
              <stop offset="1" stopColor="#B8884F" />
            </radialGradient>
            <clipPath id="torn">
              <polygon points={edge} />
            </clipPath>
            <filter id="grain">
              <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="4" />
              <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.22  0 0 0 0 0.1  0 0 0 0.22 0" />
            </filter>
            <filter id="burn" x="-5%" y="-5%" width="110%" height="110%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <mask id="reveal">
              <motion.path
                d={d}
                fill="none"
                stroke="#fff"
                strokeWidth={14}
                strokeLinecap="round"
                initial={{ pathLength: reduced ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduced ? 0 : DRAW, ease: [0.45, 0, 0.25, 1], delay: 0.5 }}
              />
            </mask>
          </defs>
          <g clipPath="url(#torn)">
            <rect width={W} height={H} fill="url(#parch)" />
            <rect width={W} height={H} filter="url(#grain)" />
            {LAND.map((shape, i) => (
              <polygon key={i} points={shape.map(([x, y]) => `${x * W},${y * H}`).join(' ')} fill="rgba(214,178,120,0.55)" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            ))}
            <path d={`M${NILE.from[0] * W} ${NILE.from[1] * H} C ${NILE.c1[0] * W} ${NILE.c1[1] * H}, ${NILE.c2[0] * W} ${NILE.c2[1] * H}, ${NILE.to[0] * W} ${NILE.to[1] * H}`} stroke="#3E6E78" strokeWidth={3} fill="none" />
            {waves.map(([x, y], i) => (
              <path key={i} d={`M${x - 7} ${y} q7 -8 14 0 q7 -8 14 0`} stroke="rgba(90,59,34,0.45)" strokeWidth={2} fill="none" />
            ))}
            <Serpent x={0.33 * W} y={0.74 * H} />
            <Compass x={0.16 * W} y={0.83 * H} />
            <text x={0.36 * W} y={0.52 * H} className="font-hand" fontSize={26} fill="rgba(90,59,34,0.6)" transform={`rotate(-8 ${0.36 * W} ${0.52 * H})`}>
              here be homework
            </text>
            {/* the route, revealed by the animated mask */}
            <path ref={route} d={d} fill="none" stroke="none" />
            <path d={d} mask="url(#reveal)" fill="none" stroke={RED} strokeWidth={4.5} strokeDasharray="14 11" strokeLinecap="round" />
            <polygon points={edge} fill="none" stroke="rgba(70,35,12,0.65)" strokeWidth={46} filter="url(#burn)" />
          </g>
          <polygon points={edge} fill="none" stroke="rgba(60,28,10,0.9)" strokeWidth={2.5} />

          <Ship {...ship} />

          {places.map((p, i) => {
            const x = p.map.x * W
            const y = p.map.y * H
            const active = selected === p.id
            return (
              <g
                key={p.id}
                role="button"
                tabIndex={0}
                aria-label={`${p.name}, ${p.years}`}
                aria-pressed={active}
                onClick={() => choose(p.id)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), choose(p.id))}
                className="map-x cursor-pointer outline-none"
              >
                <circle cx={x} cy={y} r={34} fill="transparent" />
                <circle cx={x} cy={y} r={26} className="map-x-ring" fill="none" stroke={RED} strokeWidth={2} strokeDasharray="4 5" opacity={active ? 1 : 0} />
                <motion.g
                  initial={reduced ? false : { scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: reduced ? 0 : 0.5 + (DRAW * i) / (places.length - 1) * 0.92, type: 'spring', stiffness: 400, damping: 14 }}
                  style={{ originX: `${x}px`, originY: `${y}px` }}
                >
                  <path d={`M${x - 14} ${y - 14} L${x + 14} ${y + 14} M${x + 14} ${y - 14} L${x - 14} ${y + 14}`} stroke={RED} strokeWidth={7} strokeLinecap="round" />
                </motion.g>
                <text x={x + 22} y={y - 10} className="font-hand" fontSize={42} fontWeight={600} fill={INK}>
                  {p.name}
                </text>
                <text x={x + 24} y={y + 20} className="font-hand" fontSize={26} fill={INK}>
                  {p.years}
                </text>
              </g>
            )
          })}
        </svg>
        <AnimatePresence>{sel && <StoryCard place={sel} onClose={() => setSelected(null)} onStep={(dlt) => setSelected(places[places.indexOf(sel) + dlt].id)} />}</AnimatePresence>
      </div>
      <p className="font-hand text-xl text-sand/80">{ui.map.hint}</p>
    </div>
  )
}
