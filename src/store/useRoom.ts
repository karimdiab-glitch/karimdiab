import { create } from 'zustand'
import { prefersReducedMotion } from '@/lib/useReducedMotion'

export type ObjectId = 'map' | 'ball' | 'globe' | 'boots' | 'pennant' | 'diary' | 'laptop' | 'lamp'
export type PanelId = Exclude<ObjectId, 'lamp'>

const SOUND_KEY = 'karim-room:sound'

interface RoomState {
  /** true = lamp on, sun down, stars out */
  night: boolean
  toggleNight: () => void
  /** object the camera is flying to / framing */
  focus: ObjectId | null
  /** panel currently open (set once the camera has arrived) */
  panel: ObjectId | null
  /** open blog post slug (inside the diary) */
  post: string | null
  open: (id: ObjectId) => void
  back: () => void
  setPanel: (id: ObjectId | null) => void
  setPost: (slug: string | null) => void
  hovered: ObjectId | null
  setHovered: (id: ObjectId | null) => void
  reducedMotion: boolean
  setReducedMotion: (v: boolean) => void
  /** timestamp of the last goal celebration (football easter egg) */
  goalAt: number
  celebrate: () => void
  sound: boolean
  toggleSound: () => void
  /** first frame of the 3D scene has rendered */
  sceneReady: boolean
  setSceneReady: () => void
}

const storedSound = () => {
  try {
    return localStorage.getItem(SOUND_KEY) === 'on'
  } catch {
    return false
  }
}

export const useRoom = create<RoomState>((set, get) => ({
  night: false,
  toggleNight: () => set((s) => ({ night: !s.night })),
  focus: null,
  panel: null,
  post: null,
  open: (id) => {
    if (id === 'lamp') return get().toggleNight()
    if (get().focus === id) return
    set({ focus: id, panel: null, hovered: null, post: id === 'diary' ? get().post : null })
  },
  back: () => set({ focus: null, panel: null, post: null }),
  setPanel: (panel) => set({ panel }),
  setPost: (post) => set({ post }),
  hovered: null,
  setHovered: (hovered) => set({ hovered }),
  reducedMotion: prefersReducedMotion(),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  goalAt: 0,
  celebrate: () => set({ goalAt: performance.now() }),
  sound: storedSound(),
  toggleSound: () =>
    set((s) => {
      try {
        localStorage.setItem(SOUND_KEY, s.sound ? 'off' : 'on')
      } catch {
        /* private mode */
      }
      return { sound: !s.sound }
    }),
  sceneReady: false,
  setSceneReady: () => set({ sceneReady: true }),
}))
