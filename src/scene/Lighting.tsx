import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import { WINDOW } from './layout'
import { tod } from './timeOfDay'
import { quality } from '@/lib/device'

RectAreaLightUniformsLib.init()

const lerp = THREE.MathUtils.lerp
const C = (h: string) => new THREE.Color(h)
const sunDay = C('#FFB26A')
const sunNight = C('#7F9BD8')
const hemiSkyDay = C('#FFE3C2')
const hemiSkyNight = C('#3F5584')
const hemiGroundDay = C('#7A5443')
const hemiGroundNight = C('#17161D')
const winDay = C('#FFC98E')
const winNight = C('#3B5D8A')

/**
 * Golden-hour key light streaming through the window (the only shadow caster),
 * a soft window "skylight" and a warm hemisphere bounce. The desk lamp carries its own light.
 */
export function Lighting() {
  const sun = useRef<THREE.DirectionalLight>(null!)
  const hemi = useRef<THREE.HemisphereLight>(null!)
  const win = useRef<THREE.RectAreaLight>(null!)
  const scene = useThree((s) => s.scene)

  const target = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.set(2.4, 0, -0.6)
    return o
  }, [])

  useEffect(() => {
    win.current.lookAt(WINDOW.cx, WINDOW.cy, 0)
  }, [])

  useFrame(() => {
    const n = tod.night
    sun.current.color.copy(sunDay).lerp(sunNight, n)
    sun.current.intensity = lerp(5.2, 0.6, n)
    hemi.current.color.copy(hemiSkyDay).lerp(hemiSkyNight, n)
    hemi.current.groundColor.copy(hemiGroundDay).lerp(hemiGroundNight, n)
    hemi.current.intensity = lerp(1.25, 0.32, n)
    win.current.color.copy(winDay).lerp(winNight, n)
    win.current.intensity = lerp(3.2, 0.6, n)
    scene.environmentIntensity = lerp(0.7, 0.12, n)
  })

  const shadowSize = quality === 'high' ? 2048 : 1024

  return (
    <>
      <primitive object={target} />
      <directionalLight
        ref={sun}
        position={[WINDOW.cx - 7.5, 8.2, -17]}
        target={target}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-radius={4}
      >
        <orthographicCamera attach="shadow-camera" args={[-8, 8, 8, -8, 1, 40]} />
      </directionalLight>
      <rectAreaLight ref={win} position={[WINDOW.cx, WINDOW.cy, WINDOW.z + 0.2]} width={WINDOW.width} height={WINDOW.height} />
      <hemisphereLight ref={hemi} />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={1.4} color="#FFD8A8" position={[0, 4, -9]} scale={[10, 5, 1]} />
        <Lightformer form="rect" intensity={0.6} color="#9CC1C9" position={[8, 6, 6]} scale={[8, 8, 1]} />
        <Lightformer form="rect" intensity={0.35} color="#C8643B" position={[-8, 1, 2]} scale={[6, 3, 1]} />
      </Environment>
    </>
  )
}
