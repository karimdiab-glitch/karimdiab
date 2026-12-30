/**
 * Every file in content/photos becomes a hashed, cacheable URL at build time,
 * so a post cover or map photo is just a file name.
 */
const files = import.meta.glob('/content/photos/*.{jpg,jpeg,png,webp,avif,gif,svg}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

const byName = new Map(Object.entries(files).map(([path, url]) => [path.split('/').pop()!, url]))

export function photoUrl(name: string | null | undefined): string | null {
  if (!name) return null
  return byName.get(name.replace(/^.*\//, '')) ?? null
}
