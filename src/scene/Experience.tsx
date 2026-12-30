import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { palette } from '@/lib/palette'
import { maxDpr, quality } from '@/lib/device'
import { useRoom } from '@/store/useRoom'
import { OVERVIEW } from './layout'
import { tod } from './timeOfDay'
import { CameraRig } from './CameraRig'
import { Lighting } from './Lighting'
import { Effects } from './Effects'
import { RoomShell } from './room/RoomShell'
import { Furniture } from './room/Furniture'
import { WindowView } from './window/WindowView'
import { Dust } from './shared/Dust'
import { Selection } from '@react-three/postprocessing'
import { RoomObjects } from './objects'
import { FocusController } from './FocusController'
import { FULLSCREEN } from '@/ui/panels'
import type { PanelId } from '@/store/useRoom'

/** Advances the shared clock and eases day ↔ night. */
function TimeOfDayDriver() {
  const night = useRoom((s) => s.night)
  const reduced = useRoom((s) => s.reducedMotion)
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.1)
    if (!reduced) tod.time += d
    tod.haze = reduced ? 0 : 1
    tod.night = reduced ? (night ? 1 : 0) : THREE.MathUtils.damp(tod.night, night ? 1 : 0, 2.2, d)
  })
  return null
}

/** Tell the loader we're live once a few frames have actually rendered. */
function SceneReady() {
  const frames = useRef(0)
  const setReady = useRoom((s) => s.setSceneReady)
  useFrame(() => {
    if (++frames.current === 3) setReady()
  })
  return null
}

function useDevShortcuts() {
  const toggleNight = useRoom((s) => s.toggleNight)
  useEffect(() => {
    // Dev shortcut; visitors use the desk lamp.
    const onKey = (e: KeyboardEvent) => {
      if (import.meta.env.DEV && e.key === 'n' && !e.metaKey && !e.ctrlKey) toggleNight()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggleNight])
}

export default function Experience() {
  const reduced = useRoom((s) => s.reducedMotion)
  const panel = useRoom((s) => s.panel)
  // a fullscreen panel hides the room completely: stop rendering to save battery
  const covered = !!panel && FULLSCREEN.has(panel as PanelId)
  useDevShortcuts()

  return (
    <Canvas
      frameloop={covered ? 'never' : 'always'}
      shadows="percentage"
      dpr={[1, maxDpr]}
      gl={{ antialias: quality === 'low', powerPreference: 'high-performance' }}
      camera={{ fov: OVERVIEW.fov, near: 0.1, far: 1600, position: OVERVIEW.position.toArray() }}
      onPointerMissed={(e) => {
        // clicking empty space while zoomed in takes you back
        if (e.type === 'click' && useRoom.getState().focus) useRoom.getState().back()
      }}
    >
      <color attach="background" args={[palette.ink]} />
      <TimeOfDayDriver />
      <SceneReady />
      <CameraRig />
      <FocusController />
      <Selection>
        <Suspense fallback={null}>
          <Lighting />
          <RoomShell />
          <Furniture />
          <WindowView />
          <RoomObjects />
          {!reduced && (
            <Dust count={quality === 'high' ? 140 : 60} min={[-1.2, 0.4, -4.3]} max={[3.6, 3.6, -0.6]} color="#FFD9A0" size={9} opacity={0.55} wind={[0.03, 0.01, 0.02]} nightFade={0.9} seed={2} />
          )}
        </Suspense>
        {quality === 'high' && <Effects />}
      </Selection>
    </Canvas>
  )
}
