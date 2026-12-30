import { useEffect, useState } from 'react'
import { mdx } from '@/lib/mdx'
import { AnimatePresence, motion } from 'framer-motion'
import { objects } from '@/content'
import { posts, allTags, formatDate, type Post } from '@/content/posts'
import { useRoom } from '@/store/useRoom'
import { sfx } from '@/lib/sound'
import ui from '@content/ui.json'

const turn = {
  initial: { rotateY: 75, opacity: 0, transformOrigin: 'left center' },
  animate: { rotateY: 0, opacity: 1, transformOrigin: 'left center' },
  exit: { rotateY: -75, opacity: 0, transformOrigin: 'left center' },
}

function Tags({ tags }: { tags: string[] }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {tags.map((t) => (
        <span key={t} className="rounded-full bg-nile/10 px-2.5 text-[12px] leading-6 text-nile">
          {t}
        </span>
      ))}
    </span>
  )
}

function Index({ onOpen }: { onOpen: (slug: string) => void }) {
  const [tag, setTag] = useState<string | null>(null)
  const list = tag ? posts.filter((p) => p.tags.includes(tag)) : posts
  return (
    <div>
      <p className="font-hand text-3xl leading-8 text-terracotta">{ui.blog.contents}</p>
      <h2 id="panel-title" className="font-display text-3xl leading-[64px] text-ink">
        {objects.diary.title}
      </h2>
      <div className="flex flex-wrap gap-2 py-1" role="group" aria-label={ui.blog.filter}>
        {[null, ...allTags].map((t) => (
          <button
            key={t ?? 'all'}
            aria-pressed={tag === t}
            onClick={() => setTag(t)}
            className={`min-h-11 rounded-full px-3.5 text-sm transition md:min-h-8 ${tag === t ? 'bg-ink text-parchment' : 'bg-ink/5 text-ink/70 hover:bg-ink/10'}`}
          >
            {t ?? 'everything'}
          </button>
        ))}
      </div>
      <ol className="mt-4">
        {list.map((p) => (
          <li key={p.slug}>
            <button onClick={() => onOpen(p.slug)} className="group flex w-full flex-col items-start py-4 text-left md:flex-row md:items-baseline md:gap-6">
              <span className="w-36 shrink-0 font-hand text-xl text-ink/55">{formatDate(p.date)}</span>
              <span className="flex-1">
                <span className="block font-display text-2xl leading-8 text-ink decoration-terracotta decoration-2 underline-offset-4 group-hover:underline">{p.title}</span>
                <Tags tags={p.tags} />
              </span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="py-4 text-ink/50">Nothing tagged {tag} yet.</li>}
      </ol>
    </div>
  )
}

function Article({ post, onBack }: { post: Post; onBack: () => void }) {
  const Body = post.Component
  return (
    <article>
      <button onClick={onBack} className="-ml-2 inline-flex min-h-11 items-center rounded-full px-2 font-hand text-2xl text-terracotta hover:bg-terracotta/10">
        ← contents
      </button>
      <p className="font-hand text-xl leading-8 text-ink/55">{formatDate(post.date)}</p>
      <h2 id="panel-title" className="font-display text-3xl leading-[64px] text-ink md:text-4xl">
        {post.title}
      </h2>
      <Tags tags={post.tags} />
      {post.cover && <img src={post.cover} alt="" className="mt-8 aspect-[16/9] w-full rounded object-cover shadow" />}
      <div className="diary-prose mt-8">
        <Body components={mdx} />
      </div>
    </article>
  )
}

export default function BlogPanel() {
  const slug = useRoom((s) => s.post)
  const setPost = useRoom((s) => s.setPost)
  const reduced = useRoom((s) => s.reducedMotion)
  const [coverOpen, setCoverOpen] = useState(reduced)
  const post = slug ? posts.find((p) => p.slug === slug) : null

  useEffect(() => {
    if (reduced) return
    sfx('page')
    const t = setTimeout(() => setCoverOpen(true), 900)
    return () => clearTimeout(t)
  }, [reduced])

  const go = (s: string | null) => {
    sfx('page')
    setPost(s)
    document.getElementById('diary-scroll')?.scrollTo({ top: 0 })
  }

  return (
    <div className="flex h-full items-stretch justify-center px-2 pb-2 pt-14 md:px-6 md:pb-6 md:pt-6" style={{ perspective: 1800 }}>
      <div className="relative flex w-full max-w-[880px] rounded-xl bg-[#6A3B25] p-2 shadow-2xl md:p-4">
        {/* spine stitching */}
        <div className="pointer-events-none absolute inset-y-6 left-2 w-1 border-l-2 border-dashed border-sand/30 md:left-3" aria-hidden />
        <div id="diary-scroll" className="lined relative min-h-0 flex-1 overflow-y-auto rounded-md" style={{ transformStyle: 'preserve-3d' }}>
          <div className="mx-auto max-w-[660px] px-6 py-8 pl-14 text-[17px] leading-8 text-ink md:px-10 md:pl-20">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={post?.slug ?? 'index'} {...(reduced ? {} : turn)} transition={{ duration: 0.38, ease: [0.4, 0, 0.2, 1] }}>
                {slug && !post ? (
                  <div>
                    <p className="font-display text-2xl leading-[64px]">{ui.blog.missing}</p>
                    <button className="font-hand text-2xl text-terracotta" onClick={() => go(null)}>
                      ← contents
                    </button>
                  </div>
                ) : post ? (
                  <Article post={post} onBack={() => go(null)} />
                ) : (
                  <Index onOpen={(s) => go(s)} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        {/* the leather cover swings open */}
        <AnimatePresence>
          {!coverOpen && (
            <motion.div
              className="absolute inset-0 z-10 grid place-items-center rounded-xl bg-[#6A3B25] shadow-[inset_0_0_80px_rgba(0,0,0,0.45)]"
              style={{ transformOrigin: 'left center', backfaceVisibility: 'hidden' }}
              initial={{ rotateY: 0 }}
              exit={{ rotateY: -165, transition: { duration: 0.9, ease: [0.55, 0, 0.3, 1] } }}
              aria-hidden
            >
              <div className="text-center">
                <p className="font-hand text-6xl text-sand/90">{ui.blog.cover}</p>
                <p className="mt-2 text-sm uppercase tracking-[0.3em] text-sand/50">{ui.blog.coverName}</p>
              </div>
              <div className="absolute inset-y-0 right-[16%] w-3 bg-ink/80" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
