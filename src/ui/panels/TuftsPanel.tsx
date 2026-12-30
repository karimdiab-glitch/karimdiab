import { tufts } from '@/content'

export default function TuftsPanel() {
  return (
    <div className="mt-6 space-y-6">
      <p className="inline-block rounded-full bg-[#3172AE] px-3 py-1 text-sm font-semibold text-white">{tufts.degree}</p>
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-rust">{tufts.soFarTitle}</h3>
        <ul className="mt-3 space-y-2">
          {tufts.soFar.map((s) => (
            <li key={s} className="flex items-center gap-3 rounded-xl bg-white/55 px-4 py-3 font-display text-xl ring-1 ring-ink/5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#3172AE]" aria-hidden />
              {s}
            </li>
          ))}
        </ul>
      </section>
      <p className="text-sm italic text-ink/70">{tufts.footer}</p>
    </div>
  )
}
