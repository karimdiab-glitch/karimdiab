import { useEffect, type ReactNode } from 'react'
import { about, objects, contact, places, football, econ, dofe, tufts } from '@/content'
import plain from '@content/plain.json'
import { posts, formatDate } from '@/content/posts'
import { mdx } from '@/lib/mdx'
import { HASH } from '@/lib/hashNames'

/**
 * /plain: every word of the room as one semantic, scrollable page. No three.js, no animation.
 * Section ids match the room's deep links, so /plain#econ and /plain#blog/<slug> work too.
 */
type Key = keyof typeof HASH
const ORDER: Key[] = ['map', 'ball', 'globe', 'pennant', 'boots', 'diary', 'laptop']

function Section({ id, children }: { id: Key; children: ReactNode }) {
  const o = objects[id]
  return (
    <section id={HASH[id]} aria-labelledby={`${HASH[id]}-h`} className="border-t border-ink/10 py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-rust">{o.kicker}</p>
      <h2 id={`${HASH[id]}-h`} className="mt-2 font-display text-3xl leading-tight sm:text-4xl">
        {o.title}
      </h2>
      <p className="mt-3 text-lg leading-relaxed text-ink/75">{o.intro}</p>
      <div className="mt-8 space-y-8">{children}</div>
    </section>
  )
}

const H3 = ({ children }: { children: ReactNode }) => <h3 className="font-display text-2xl">{children}</h3>
const Label = ({ children }: { children: ReactNode }) => (
  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-rust">{children}</h3>
)
const P = ({ children, muted }: { children: ReactNode; muted?: boolean }) => (
  <p className={`text-[17px] leading-relaxed ${muted ? 'text-ink/70' : 'text-ink/85'}`}>{children}</p>
)
const link = 'text-nile underline decoration-terracotta/60 underline-offset-4 hover:decoration-terracotta'

export default function Plain() {
  useEffect(() => {
    const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (el) el.scrollIntoView()
  }, [])

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-10 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-parchment">
        {plain.skip}
      </a>
      <div className="mx-auto max-w-2xl px-5 pb-16 pt-12 sm:pt-20">
        <header>
          <h1 className="font-display text-5xl leading-none sm:text-6xl">{about.name}</h1>
          <p className="mt-4 text-xl text-ink/75">{about.shortLine}</p>
          <p className="mt-6 text-[17px] leading-relaxed text-ink/70">{plain.intro}</p>
          <a href={'/' + location.hash} className="mt-6 inline-flex min-h-11 items-center rounded-full bg-rust px-5 text-sm font-semibold text-parchment hover:bg-[#873a1e]">
            {plain.backToRoom} →
          </a>
          <nav aria-label={plain.contents} className="mt-10">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/70">{plain.contents}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {ORDER.map((k) => (
                <li key={k}>
                  <a href={`#${HASH[k]}`} className="inline-flex min-h-11 items-center rounded-full border border-ink/15 px-4 text-sm hover:border-nile hover:text-nile">
                    {objects[k].kicker}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </header>

        <main id="main" className="mt-12">
          <Section id="map">
            {places.map((p) => (
              <article key={p.id}>
                <H3>
                  {p.name}, {p.country}
                </H3>
                <p className="mt-1 text-sm font-medium uppercase tracking-[0.12em] text-ink/70">{p.years}</p>
                <div className="mt-3 space-y-3">
                  <P>{p.story}</P>
                  <P>
                    <strong className="font-semibold">{plain.tookAway}:</strong> {p.tookAway}
                  </P>
                </div>
              </article>
            ))}
          </Section>

          <Section id="ball">
            <div>
              <Label>{plain.clubs}</Label>
              <ul className="mt-4 space-y-5">
                {football.clubs.map((c) => (
                  <li key={c.name}>
                    <H3>{c.name}</H3>
                    <div className="mt-2">
                      <P>{c.story}</P>
                    </div>
                  </li>
                ))}
                <li>
                  <H3>{football.school.name}</H3>
                  <p className="text-sm text-ink/70">{football.school.detail}</p>
                  <div className="mt-2">
                    <P>{football.school.story}</P>
                  </div>
                </li>
              </ul>
            </div>
            <div>
              <Label>{football.gaveTitle}</Label>
              <dl className="mt-4 space-y-4">
                {football.gave.map((g) => (
                  <div key={g.title}>
                    <dt className="font-display text-xl">{g.title}</dt>
                    <dd className="mt-1 text-[17px] leading-relaxed text-ink/85">{g.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Section>

          <Section id="globe">
            <P>{econ.why}</P>
            <div>
              <Label>{plain.research}</Label>
              <H3>{econ.research.title}</H3>
              <p className="text-sm text-ink/70">
                {econ.research.orgs.join(', ')}
              </p>
              <div className="mt-3">
                <P>{econ.research.text}</P>
              </div>
              <ul className="mt-3 list-disc space-y-2 pl-6 text-[17px] leading-relaxed text-ink/85 marker:text-terracotta">
                {econ.research.did.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
            <div>
              <Label>{econ.programsTitle}</Label>
              <dl className="mt-4 space-y-3">
                {econ.programs.map((p) => (
                  <div key={p.name}>
                    <dt className="font-semibold">{p.name}</dt>
                    <dd className="text-[17px] leading-relaxed text-ink/80">{p.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <Label>{econ.questionsTitle}</Label>
              <ul className="mt-4 list-disc space-y-2 pl-6 text-[17px] leading-relaxed text-ink/85 marker:text-terracotta">
                {econ.questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>
            <div>
              <Label>{econ.readingTitle}</Label>
              <ul className="mt-4 space-y-3">
                {econ.reading.map((b) => (
                  <li key={b.title}>
                    <cite className="font-display text-lg not-italic">{b.title}</cite> <span className="text-ink/70">by {b.author}</span>
                    <P muted>{b.note}</P>
                  </li>
                ))}
              </ul>
            </div>
          </Section>

          <Section id="pennant">
            <p className="text-sm text-ink/70">{tufts.degree}</p>
            <div>
              <Label>{tufts.soFarTitle}</Label>
              <ul className="mt-3 list-disc space-y-1 pl-6 text-[17px] text-ink/85 marker:text-rust">
                {tufts.soFar.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <P muted>{tufts.footer}</P>
          </Section>

          <Section id="boots">
            <p className="text-sm text-ink/70">
              {dofe.levelsTitle}: {dofe.levels.join(', ')}
            </p>
            <P>{dofe.explainer}</P>
            <div>
              <Label>{dofe.sectionsTitle}</Label>
              <div className="mt-3">
                <P>{dofe.hoursSummary}</P>
              </div>
              <ol className="mt-4 list-decimal space-y-5 pl-6 marker:font-display marker:text-terracotta">
                {dofe.sections.map((s) => (
                  <li key={s.id}>
                    <h4 className="font-display text-xl">{s.name}</h4>
                    {'detail' in s && <P>{s.detail}</P>}
                    {'link' in s && s.link && (
                      <a href={s.link.href} className={link} target="_blank" rel="noreferrer">
                        {s.link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <Label>{dofe.gotTitle}</Label>
              <p className="mt-3 text-[17px] text-ink/85">{dofe.got.join(' · ')}</p>
            </div>
          </Section>


          <Section id="diary">
            {posts.length === 0 && <P muted>{plain.noPosts}</P>}
            {posts.map(({ slug, title, date, tags, cover, Component }) => (
              <article key={slug} id={`blog/${slug}`} className="diary-prose border-t border-dashed border-ink/15 pt-8 first:border-0 first:pt-0">
                <h3 className="font-display text-3xl leading-tight">
                  <a href={`#blog/${slug}`} className="hover:text-nile">
                    {title}
                  </a>
                </h3>
                <p className="mt-2 font-sans text-sm text-ink/70">
                  <time dateTime={date}>{formatDate(date)}</time>
                  {tags.length > 0 && ` · ${tags.join(', ')}`}
                </p>
                {cover && <img src={cover} alt="" loading="lazy" decoding="async" width={800} height={450} className="mt-6 aspect-video w-full rounded-lg object-cover" />}
                <div className="mt-6 text-[18px] leading-8 text-ink/90">
                  <Component components={mdx} />
                </div>
              </article>
            ))}
          </Section>

          <Section id="laptop">
            <p>
              <a href={`mailto:${contact.email}`} className={`break-all font-display text-2xl ${link}`}>
                {contact.email}
              </a>
            </p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {contact.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className={`inline-flex min-h-11 items-center ${link}`} target="_blank" rel="noreferrer">
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={contact.cv.href} download className={`inline-flex min-h-11 items-center ${link}`}>
                  {contact.cv.label}
                </a>
              </li>
            </ul>
            <P muted>{contact.note}</P>
          </Section>
        </main>

        <footer className="border-t border-ink/10 pt-8 text-sm text-ink/70">
          <p>{plain.footer}</p>
        </footer>
      </div>
    </>
  )
}
