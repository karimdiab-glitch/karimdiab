import type { ComponentType } from 'react'
import { photoUrl } from './photos'

/**
 * Blog posts: every content/posts/*.md or *.mdx file. The file name is the URL slug
 * (/#blog/<slug>). Frontmatter: title, date (YYYY-MM-DD), tags [..], cover (a file in
 * content/photos), draft (true hides it).
 */
interface Frontmatter {
  title?: string
  date?: string | Date
  tags?: string[]
  cover?: string
  draft?: boolean
  excerpt?: string
}

type PostModule = { default: ComponentType<{ components?: Record<string, ComponentType<any>> }>; frontmatter?: Frontmatter }

const modules = import.meta.glob<PostModule>('/content/posts/*.{md,mdx}', { eager: true })

export interface Post {
  slug: string
  title: string
  date: string
  tags: string[]
  cover: string | null
  Component: PostModule['default']
}

const iso = (d: Frontmatter['date']) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d ?? ''))

export const posts: Post[] = Object.entries(modules)
  .map(([path, m]) => {
    const fm = m.frontmatter ?? {}
    const slug = path.split('/').pop()!.replace(/\.mdx?$/, '')
    return { slug, title: fm.title ?? slug, date: iso(fm.date), tags: fm.tags ?? [], cover: photoUrl(fm.cover), draft: !!fm.draft, Component: m.default }
  })
  .filter((p) => !p.draft || import.meta.env.DEV)
  .sort((a, b) => b.date.localeCompare(a.date))

export const allTags = [...new Set(posts.flatMap((p) => p.tags))].sort()

export const formatDate = (d: string) => {
  const t = Date.parse(d)
  return Number.isNaN(t) ? d : new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}
