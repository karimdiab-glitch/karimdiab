import { football } from '@/content'

export default function FootballPanel() {
  return (
    <div className="mt-6 space-y-8">
      <section>
        <ol className="relative space-y-4 border-l-2 border-dashed border-ink/15 pl-5">
          {football.clubs.map((c) => (
            <li key={c.name} className="relative">
              <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-parchment bg-terracotta" aria-hidden />
              <h3 className="font-display text-xl">{c.name}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-ink/80">{c.story}</p>
            </li>
          ))}
          <li className="relative">
            <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-parchment bg-nile" aria-hidden />
            <h3 className="font-display text-xl">{football.school.name}</h3>
            <p className="mt-0.5 inline-block rounded-full bg-nile px-2.5 py-0.5 text-xs font-semibold text-parchment">{football.school.detail}</p>
            <p className="mt-1.5 text-[15px] leading-relaxed text-ink/80">{football.school.story}</p>
          </li>
        </ol>
      </section>
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-rust">{football.gaveTitle}</h3>
        <ul className="mt-3 space-y-3">
          {football.gave.map((g) => (
            <li key={g.title} className="rounded-xl bg-white/50 p-4 ring-1 ring-ink/5">
              <h4 className="font-display text-lg">{g.title}</h4>
              <p className="mt-1 text-[15px] leading-relaxed text-ink/75">{g.text}</p>
            </li>
          ))}
        </ul>
      </section>
      <p className="text-sm italic text-ink/45">{football.tapHint}</p>
    </div>
  )
}
