/// <reference types="vite/client" />

declare module '*.mdx' {
  import type { ComponentType } from 'react'
  export const frontmatter: Record<string, unknown>
  const Component: ComponentType<{ components?: Record<string, ComponentType<any>> }>
  export default Component
}
declare module '*.md' {
  import type { ComponentType } from 'react'
  export const frontmatter: Record<string, unknown>
  const Component: ComponentType<{ components?: Record<string, ComponentType<any>> }>
  export default Component
}
