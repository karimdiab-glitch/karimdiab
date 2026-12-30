import { contact } from '@/content'

export default function ContactPanel() {
  return (
    <div className="mt-6 space-y-6">
      <a
        href={`mailto:${contact.email}`}
        className="block break-all font-display text-2xl text-nile underline decoration-terracotta/50 decoration-2 underline-offset-4 transition hover:decoration-terracotta"
      >
        {contact.email}
      </a>
      <ul className="flex flex-wrap gap-2">
        {contact.links.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center rounded-full border border-ink/15 px-4 text-sm font-medium transition hover:border-nile hover:bg-nile hover:text-parchment"
            >
              {l.label} ↗
            </a>
          </li>
        ))}
      </ul>
      <a
        href={contact.cv.href}
        download
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-terracotta px-5 text-sm font-semibold text-parchment shadow-sm transition hover:bg-[#b4552f]"
      >
        {contact.cv.label} <span aria-hidden>↓</span>
      </a>
      <p className="text-sm leading-relaxed text-ink/70">{contact.note}</p>
    </div>
  )
}
