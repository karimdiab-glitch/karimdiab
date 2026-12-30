import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { econ } from '@/content'
import { sfx } from '@/lib/sound'

const H = 'text-xs font-semibold uppercase tracking-[0.16em] text-rust'

export default function EconPanel() {
  const [book, setBook] = useState<number | null>(null)
  const b = book === null ? null : econ.reading[book]
  return (
    <div className="mt-6 space-y-9">
      <p className="text-[15px] leading-relaxed text-ink/80">{econ.why}</p>

      <section className="rounded-2xl bg-nile p-5 text-parchment">
        <h3 className="font-display text-2xl">{econ.research.title}</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {econ.research.orgs.map((o) => (
            <li key={o} className="rounded-full bg-parchment/10 px-3 py-1 text-sm ring-1 ring-parchment/20">
              {o}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[15px] leading-relaxed text-parchment/85">{econ.research.text}</p>
        <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-parchment/85">
          {econ.research.did.map((d) => (
            <li key={d} className="flex gap-2">
              <span className="text-terracotta" aria-hidden>
                ▸
              </span>
              {d}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className={H}>{econ.programsTitle}</h3>
        <ul className="mt-3 divide-y divide-ink/10">
          {econ.programs.map((p) => (
            <li key={p.name} className="py-3">
              <h4 className="font-display text-lg">{p.name}</h4>
              <p className="text-[15px] text-ink/70">{p.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className={H}>{econ.questionsTitle}</h3>
        <ol className="mt-3 space-y-3">
          {econ.questions.map((q, i) => (
            <li key={q} className="flex gap-3 text-[15px] leading-relaxed">
              <span className="font-display text-2xl leading-none text-terracotta">{i + 1}</span>
              <span className="text-ink/80">{q}</span>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <div className="flex items-baseline justify-between">
          <h3 className={H}>{econ.readingTitle}</h3>
          <span className="text-xs text-ink/40">{econ.readingHint}</span>
        </div>
        <div className="mt-3 flex h-48 items-end gap-1 overflow-x-auto rounded-b-md border-b-[10px] border-[#8A5A3B] px-1" role="list">
          {econ.reading.map((r, i) => (
            <button
              key={r.title}
              role="listitem"
              aria-pressed={book === i}
              aria-label={`${r.title} by ${r.author}`}
              onClick={() => {
                sfx('tap')
                setBook(book === i ? null : i)
              }}
              style={{ backgroundColor: r.color, height: `${78 + ((i * 37) % 22)}%`, maxWidth: `${46 + ((i * 13) % 12)}px` }}
              className={`relative flex min-w-11 flex-1 items-center justify-center rounded-t-sm px-1 text-parchment shadow-md transition-transform duration-200 hover:-translate-y-2 focus-visible:-translate-y-2 focus-visible:outline-2 focus-visible:outline-terracotta ${book === i ? '-translate-y-3' : ''}`}
            >
              <span className="line-clamp-1 font-display text-[13px] [writing-mode:vertical-rl] rotate-180">{r.title}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          {b && (
            <motion.div key={b.title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="mt-4 rounded-xl bg-white/60 p-4 ring-1 ring-ink/5">
              <h4 className="font-display text-xl">{b.title}</h4>
              <p className="text-sm text-ink/55">{b.author}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/80">{b.note}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  )
}
