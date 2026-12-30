import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import mdx from '@mdx-js/rollup'
import remarkFrontmatter from 'remark-frontmatter'
import remarkMdxFrontmatter from 'remark-mdx-frontmatter'
import remarkGfm from 'remark-gfm'
import { fileURLToPath, URL } from 'node:url'

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url))

/** /plain → /plain.html in dev and preview (Vercel does the same with cleanUrls). */
const plainRoute = {
  name: 'plain-route',
  configureServer(server: { middlewares: { use: (fn: (req: { url?: string }, res: unknown, next: () => void) => void) => void } }) {
    server.middlewares.use((req, _res, next) => {
      if (req.url === '/plain' || req.url?.startsWith('/plain?')) req.url = req.url.replace('/plain', '/plain.html')
      next()
    })
  },
  configurePreviewServer(server: { middlewares: { use: (fn: (req: { url?: string }, res: unknown, next: () => void) => void) => void } }) {
    server.middlewares.use((req, _res, next) => {
      if (req.url === '/plain' || req.url?.startsWith('/plain?')) req.url = req.url.replace('/plain', '/plain.html')
      next()
    })
  },
}

export default defineConfig({
  plugins: [
    plainRoute,
    // Blog posts: content/posts/*.md and *.mdx compile to React components with a `frontmatter` export.
    { enforce: 'pre', ...mdx({ remarkPlugins: [remarkFrontmatter, [remarkMdxFrontmatter, { name: 'frontmatter' }], remarkGfm] }) },
    react({ include: /\.(jsx|js|mdx|md|tsx|ts)$/ }),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@content': r('./content'),
      '@': r('./src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      // two pages: the 3D room and the lightweight /plain version
      input: { main: r('./index.html'), plain: r('./plain.html') },
    },
  },
})
