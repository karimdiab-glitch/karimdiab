import { useEffect } from 'react'
import gsap from 'gsap'
import { useRoom } from '@/store/useRoom'
import { cameraPose } from './CameraRig'
import { OVERVIEW } from './layout'
import { OBJECTS } from './objects/registry'

const FLIGHT = 1.45

// Flights run on wall-clock time: on a slow device a heavy frame skips ahead instead of
// stretching a 1.5 s flight into many seconds (GSAP's default lag smoothing).
gsap.ticker.lagSmoothing(0)

if (import.meta.env.DEV) Object.assign(window, { __gsap: gsap })

/**
 * Flies the camera when `focus` changes, then opens the panel just before landing.
 * Reduced motion: cut straight to the shot.
 */
export function FocusController() {
  const focus = useRoom((s) => s.focus)
  const reduced = useRoom((s) => s.reducedMotion)
  const setPanel = useRoom((s) => s.setPanel)

  useEffect(() => {
    const view = focus ? OBJECTS[focus].view : null
    const to = view ?? { position: OVERVIEW.position.toArray(), target: OVERVIEW.target.toArray() }
    const d = reduced ? 0 : FLIGHT
    gsap.killTweensOf([cameraPose.position, cameraPose.target, cameraPose])

    const tl = gsap.timeline()
    const [px, py, pz] = to.position
    const [tx, ty, tz] = to.target
    tl.to(cameraPose.position, { x: px, y: py, z: pz, duration: d, ease: 'power3.inOut' }, 0)
    tl.to(cameraPose.target, { x: tx, y: ty, z: tz, duration: d, ease: 'power3.inOut' }, 0)
    tl.to(cameraPose, { freedom: focus ? 0.18 : 1, shift: focus ? 1 : 0, duration: d, ease: 'power2.inOut' }, 0)
    if (focus) tl.call(() => setPanel(focus), [], d * 0.72)
    return () => {
      tl.kill()
    }
  }, [focus, reduced, setPanel])

  // Esc always takes you back to the overview
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && useRoom.getState().focus) useRoom.getState().back()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return null
}
