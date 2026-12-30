import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { desert, EXTERIOR_GROUND, FACE_EYE, OVERVIEW, VIEW_FWD, VIEW_RIGHT } from '../layout'
import { tod } from '../timeOfDay'
import { clay } from '../shared/materials'
import { Dust } from '../shared/Dust'
import { createSkyMaterial } from './skyMaterial'
import { useRoom } from '@/store/useRoom'
import { quality } from '@/lib/device'
import { duneGeometry, pyramidGeometry, type DuneSpec } from './dunes'

const UP = new THREE.Vector3(0, 1, 0)
const deg = THREE.MathUtils.degToRad

/** Unit vector from the eye: `lateral` degrees to the right of the window axis, `elev` degrees up. */
export function viewDir(lateral: number, elev: number, out = new THREE.Vector3()) {
  out.copy(VIEW_FWD).multiplyScalar(Math.cos(deg(lateral))).addScaledVector(VIEW_RIGHT, Math.sin(deg(lateral)))
  out.multiplyScalar(Math.cos(deg(elev))).addScaledVector(UP, Math.sin(deg(elev)))
  return out.normalize()
}

const lerp = THREE.MathUtils.lerp

/* -------------------------------------------------------------------- sky */

function Sky() {
  const mat = useMemo(createSkyMaterial, [])
  useFrame(() => {
    // the sun drifts slowly; at night it sinks and the moon takes over
    const t = tod.time
    const lat = -4.2 + Math.sin((t / 300) * Math.PI * 2) * 1.0
    const el = lerp(3.3 + Math.sin((t / 240) * Math.PI * 2) * 0.6, -6, tod.night)
    viewDir(lat, el, tod.sunDir)
    mat.uniforms.uSunDir.value.copy(tod.sunDir)
    mat.uniforms.uNight.value = tod.night
    mat.uniforms.uTime.value = t
  })
  useMemo(() => viewDir(4.5, 4.4, mat.uniforms.uMoonDir.value), [mat])
  return (
    <mesh position={OVERVIEW.position} material={mat} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[700, lowPoly ? 32 : 48, lowPoly ? 16 : 24]} />
    </mesh>
  )
}

/* ----------------------------------------------------------------- lights */

const dayKey = new THREE.Color('#FFB878')
const nightKey = new THREE.Color('#8FA8E8')
const daySky = new THREE.Color('#FFD7A8')
const nightSky = new THREE.Color('#34507A')
const dayGround = new THREE.Color('#A0603A')
const nightGround = new THREE.Color('#0E1118')

function ExteriorLights() {
  const key = useRef<THREE.DirectionalLight>(null!)
  const hemi = useRef<THREE.HemisphereLight>(null!)
  const glows = useRef<THREE.Group>(null!)
  const target = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.set(...desert(170, 0))
    return o
  }, [])
  // key light is cheated in from the side so the pyramid faces read (the visible sun is almost behind them)
  const keyPos = useMemo(() => {
    const d = viewDir(-78, 16)
    return new THREE.Vector3(...desert(170, 0)).addScaledVector(d, 200)
  }, [])

  useFrame(() => {
    const n = tod.night
    key.current.color.copy(dayKey).lerp(nightKey, n)
    key.current.intensity = lerp(2.6, 0.35, n)
    hemi.current.color.copy(daySky).lerp(nightSky, n)
    hemi.current.groundColor.copy(dayGround).lerp(nightGround, n)
    hemi.current.intensity = lerp(1.1, 0.45, n)
    glows.current.children.forEach((l) => ((l as THREE.PointLight).intensity = n * 260))
  })

  return (
    <>
      <primitive object={target} />
      <directionalLight ref={key} position={keyPos} target={target} />
      <hemisphereLight ref={hemi} />
      {/* night: the pyramids get the soft sound-and-light treatment */}
      <group ref={glows}>
        {[
          [150, -2.5],
          [167, 6],
          [186, 13],
        ].map(([d, l]) => (
          <pointLight key={d} position={desert(d, l, 2)} color="#FFB26B" intensity={0} distance={60} decay={1.6} />
        ))}
      </group>
    </>
  )
}

/* ------------------------------------------------------------------ dunes */

const lowPoly = quality === 'low'
const DUNES: (DuneSpec & { dist: number; lateral: number; color: string })[] = [
  { dist: 330, lateral: 0, width: 900, depth: 160, crest: 5.5, crestVar: 3, freq: 0.012, seed: 4, color: '#EDCB96' },
  { dist: 120, lateral: -40, width: 260, depth: 70, crest: 1.3, crestVar: 0.8, freq: 0.03, seed: 9, color: '#E6BC84' },
  { dist: 62, lateral: -10, width: 180, depth: 36, crest: 1.4, crestVar: 0.7, freq: 0.09, seed: 21, color: '#DDA96E' },
  { dist: 30, lateral: 0, width: 110, depth: 20, crest: 1.75, crestVar: 0.7, freq: 0.18, seed: 33, color: '#D9A46C' },
]

function Dunes() {
  const items = useMemo(() => DUNES.map((d) => ({ ...d, geo: duneGeometry(lowPoly ? { ...d, segX: 45, segZ: 6 } : d) })), [])
  return (
    <group>
      {/* desert floor */}
      <mesh position={desert(200, 0, -0.02)} rotation-x={-Math.PI / 2} material={clay('#E2B57B', { flat: true })}>
        <planeGeometry args={[1400, 500]} />
      </mesh>
      {items.map((d) => (
        <mesh key={d.seed} geometry={d.geo} position={desert(d.dist, d.lateral)} rotation-y={FACE_EYE} material={clay(d.color, { flat: true, roughness: 1 })} />
      ))}
    </group>
  )
}

/* --------------------------------------------------------------- pyramids */

function Pyramid({ dist, lateral, height, rise = 0, cap = false }: { dist: number; lateral: number; height: number; rise?: number; cap?: boolean }) {
  const geo = useMemo(() => pyramidGeometry(height), [height])
  const capGeo = useMemo(() => pyramidGeometry(height * 0.16), [height])
  const base = desert(dist, lateral, rise)
  return (
    <group position={base} rotation-y={FACE_EYE + 0.32}>
      <mesh geometry={geo} material={clay('#E3BC82', { flat: true, roughness: 0.95 })} />
      {cap && <mesh geometry={capGeo} position-y={height * 0.84 + 0.01} scale={1.03} material={clay('#F1DDB4', { flat: true })} />}
      {/* plinth of rubble so it doesn't look pasted on */}
      <mesh position-y={0.15} material={clay('#CFA36C', { flat: true })}>
        <cylinderGeometry args={[height * 1.25, height * 1.4, 0.3, 4, 1]} />
      </mesh>
    </group>
  )
}

function Pyramids() {
  return (
    <group>
      {/* Khufu, Khafre (higher bedrock + surviving casing cap), Menkaure, and the queens' pyramids */}
      <Pyramid dist={165} lateral={-2.5} height={7.6} />
      <Pyramid dist={182} lateral={6} height={7.3} rise={0.7} cap />
      <Pyramid dist={200} lateral={13} height={3.6} rise={0.3} />
      <Pyramid dist={156} lateral={-9.2} height={1.4} />
      <Pyramid dist={158} lateral={-11} height={1.3} />
      <Pyramid dist={203} lateral={16.5} height={1.1} rise={0.3} />
    </group>
  )
}

/* ------------------------------------------------------------------ palms */

function Palm({ dist, lateral, height, lean }: { dist: number; lateral: number; height: number; lean: number }) {
  const segs = 6
  const trunk = clay('#5B4636', { flat: true })
  const frond = clay('#4E6A3E', { flat: true })
  return (
    <group position={desert(dist, lateral, 1.0)} rotation-y={FACE_EYE} rotation-z={lean} scale={0.55}>
      {Array.from({ length: segs }).map((_, i) => (
        <mesh key={i} position={[i * i * 0.012, (i + 0.5) * (height / segs) * 1.8, 0]} material={trunk}>
          <cylinderGeometry args={[0.11 - i * 0.01, 0.13 - i * 0.01, (height / segs) * 1.8 + 0.02, 6]} />
        </mesh>
      ))}
      <group position={[0.3, height * 1.8, 0]} scale={0.75}>
        {Array.from({ length: 7 }).map((_, i) => (
          <group key={i} rotation-y={(i / 7) * Math.PI * 2}>
            <mesh position={[1.0, -0.25, 0]} rotation-z={-0.55} scale={[1.25, 0.06, 0.28]} material={frond}>
              <octahedronGeometry args={[1, 0]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ birds */

function Birds() {
  const group = useRef<THREE.Group>(null!)
  const wing = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.18, 0, 0, 0.18, 0.75, 0, 0.05], 3))
    g.computeVertexNormals()
    return g
  }, [])
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#3B2A24', side: THREE.DoubleSide, fog: false, transparent: true }), [])
  const flock = [
    { off: 0, dist: 78, h: 6.2, phase: 0 },
    { off: 1.3, dist: 80, h: 5.6, phase: 1.2 },
    { off: -1.2, dist: 81, h: 5.5, phase: 2.1 },
    { off: 2.6, dist: 83, h: 5.0, phase: 0.6 },
    { off: 7, dist: 95, h: 7.5, phase: 2.7 },
  ]
  const tmp = new THREE.Vector3()

  useFrame(() => {
    const t = tod.time
    const cycle = 48 // seconds to cross the window
    const lateral = -14 + ((t % cycle) / cycle) * 30
    mat.opacity = 1 - tod.night
    group.current.visible = tod.night < 0.98
    group.current.children.forEach((b, i) => {
      const f = flock[i]
      tmp.set(...desert(f.dist, lateral - Math.abs(f.off) * 0.5 + f.off * 0.15, f.h * 0.55 + Math.sin(t * 0.7 + f.phase) * 0.15 + f.off * 0.05))
      b.position.copy(tmp)
      const flap = Math.sin(t * 7 + f.phase * 3) * 0.55
      b.children[0].rotation.z = flap
      b.children[1].rotation.z = -flap
    })
  })

  return (
    <group ref={group}>
      {flock.map((f) => (
        <group key={f.phase} rotation-y={FACE_EYE + Math.PI / 2} scale={0.32}>
          <mesh geometry={wing} material={mat} />
          <mesh geometry={wing} material={mat} scale-x={-1} />
        </group>
      ))}
    </group>
  )
}

/* -------------------------------------------------------------- exterior */

/**
 * Everything outside the window. Rendered into its own scene and composited
 * onto the glass, so the room diorama keeps its dark ink surroundings.
 */
export function Exterior({ rootRef }: { rootRef: RefObject<THREE.Group | null> }) {
  const reduced = useRoom((s) => s.reducedMotion)
  // a rough "box" in desert space for the sand blowing past
  const dustMin = useMemo(() => {
    const a = new THREE.Vector3(...desert(14, -5, 0))
    const b = new THREE.Vector3(...desert(45, 5, 4))
    return [new THREE.Vector3().copy(a).min(b), new THREE.Vector3().copy(a).max(b)]
  }, [])

  return (
    <group ref={rootRef} matrixAutoUpdate={false}>
      <Sky />
      <ExteriorLights />
      <Dunes />
      <Pyramids />
      <Palm dist={36} lateral={-3.6} height={2.2} lean={0.07} />
      <Palm dist={38} lateral={-2.9} height={1.7} lean={-0.1} />
      <Palm dist={44} lateral={4.4} height={2.3} lean={0.05} />
      <Palm dist={45} lateral={5.4} height={1.9} lean={-0.12} />
      <Birds />
      {!reduced && <Dust
        count={lowPoly ? 70 : 140}
        min={dustMin[0].toArray() as [number, number, number]}
        max={dustMin[1].toArray() as [number, number, number]}
        color="#FFE0B0"
        size={14}
        opacity={0.5}
        wind={[VIEW_RIGHT.x * 1.4, 0.05, VIEW_RIGHT.z * 1.4]}
        nightFade={0.85}
        seed={5}
      />}
      {/* keep the ground below the eye even if the camera dips */}
      <mesh position={[OVERVIEW.position.x, EXTERIOR_GROUND - 0.05, OVERVIEW.position.z]} rotation-x={-Math.PI / 2} material={clay('#C98A52')}>
        <circleGeometry args={[40, 16]} />
      </mesh>
    </group>
  )
}
