import type { ComponentProps } from 'react'

/** MDX element overrides: readable, bookish, still on the lined paper. */
export const mdx = {
  h2: (p: ComponentProps<'h2'>) => <h2 className="mt-8 font-display text-2xl leading-8 text-ink" {...p} />,
  h3: (p: ComponentProps<'h3'>) => <h3 className="mt-8 font-display text-xl leading-8 text-ink" {...p} />,
  p: (p: ComponentProps<'p'>) => <p className="mt-8 first:mt-0" {...p} />,
  ul: (p: ComponentProps<'ul'>) => <ul className="mt-8 list-disc pl-6 marker:text-terracotta" {...p} />,
  ol: (p: ComponentProps<'ol'>) => <ol className="mt-8 list-decimal pl-6 marker:font-display marker:text-terracotta" {...p} />,
  blockquote: (p: ComponentProps<'blockquote'>) => <blockquote className="mt-8 border-l-4 border-terracotta/60 pl-4 italic text-ink/75" {...p} />,
  a: (p: ComponentProps<'a'>) => <a className="text-nile underline decoration-terracotta/60 underline-offset-4 hover:decoration-terracotta" target={p.href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer" {...p} />,
  img: (p: ComponentProps<'img'>) => <img className="mt-8 w-full rounded shadow" loading="lazy" {...p} alt={p.alt ?? ''} />,
  code: (p: ComponentProps<'code'>) => <code className="rounded bg-ink/5 px-1 py-0.5 text-[0.9em]" {...p} />,
  hr: () => <hr className="my-8 border-dashed border-ink/20" />,
}
