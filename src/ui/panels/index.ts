import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { PanelId } from '@/store/useRoom'

/** Panel bodies are code-split: nothing loads until its object is opened. */
export const PANEL_BODIES: Record<PanelId, LazyExoticComponent<ComponentType>> = {
  map: lazy(() => import('./MapPanel')),
  ball: lazy(() => import('./FootballPanel')),
  globe: lazy(() => import('./EconPanel')),
  boots: lazy(() => import('./DofePanel')),
  pennant: lazy(() => import('./TuftsPanel')),
  diary: lazy(() => import('./BlogPanel')),
  laptop: lazy(() => import('./ContactPanel')),
}

/** Fullscreen panels (map, diary) draw their own headers; the rest use the side panel / bottom sheet. */
export const FULLSCREEN = new Set<PanelId>(['map', 'diary'])

/** Warm the chunk on hover so the panel is ready by the time the camera lands. */
const loaders: Record<PanelId, () => Promise<unknown>> = {
  map: () => import('./MapPanel'),
  ball: () => import('./FootballPanel'),
  globe: () => import('./EconPanel'),
  boots: () => import('./DofePanel'),
  pennant: () => import('./TuftsPanel'),
  diary: () => import('./BlogPanel'),
  laptop: () => import('./ContactPanel'),
}
export const preloadPanel = (id: string) => (id in loaders ? void loaders[id as PanelId]() : undefined)
