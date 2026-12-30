import { useEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { useRoom } from '@/store/useRoom'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { clay } from '../shared/materials'
import { rng } from '../shared/textures'
import { Interactive } from './Interactive'

const LEATHER = '#7A4A2B'
const LEATHER_DARK = '#5C3620'
const SOLE = '#2E2520'
const MUD = '#5E4633'
const LACE = '#E8D5B0'

function Lace({ points }: { points: [number, number, number][] }) {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 24, 0.006, 5), [points])
  return <mesh geometry={geo} material={clay(LACE)} castShadow />
}

/** One hiking boot, toe pointing +z. `seed` varies the mud. */
function Boot({ seed }: { seed: number }) {
  const mud = useMemo(() => {
    const r = rng(seed)
    return Array.from({ length: 9 }, () => ({
      p: [(r() - 0.5) * 0.2, 0.03 + r() * 0.07, (r() - 0.5) * 0.36] as [number, number, number],
      s: [0.03 + r() * 0.03, 0.015 + r() * 0.015, 0.03 + r() * 0.03] as [number, number, number],
    }))
  }, [seed])
  return (
    <group>
      {/* lugged sole */}
      <RoundedBox args={[0.2, 0.05, 0.38]} radius={0.02} position={[0, 0.025, 0.01]} material={clay(SOLE)} castShadow receiveShadow />
      {/* foot */}
      <RoundedBox args={[0.18, 0.13, 0.34]} radius={0.055} smoothness={4} position={[0, 0.11, 0.02]} material={clay(LEATHER)} castShadow />
      {/* toe cap */}
      <RoundedBox args={[0.185, 0.07, 0.1]} radius={0.03} position={[0, 0.08, 0.15]} material={clay(LEATHER_DARK)} castShadow />
      {/* shaft + padded collar */}
      <RoundedBox args={[0.17, 0.26, 0.17]} radius={0.05} smoothness={4} position={[0, 0.28, -0.07]} material={clay(LEATHER)} castShadow />
      <RoundedBox args={[0.18, 0.05, 0.18]} radius={0.022} position={[0, 0.41, -0.07]} material={clay(LEATHER_DARK)} castShadow />
      {/* tongue */}
      <RoundedBox args={[0.09, 0.2, 0.04]} radius={0.015} position={[0, 0.3, 0.02]} rotation-x={-0.25} material={clay('#8B5A36')} castShadow />
      {/* lace hooks */}
      {[0.2, 0.27, 0.34].map((y) =>
        [-1, 1].map((s) => (
          <mesh key={`${y}${s}`} position={[s * 0.065, y, 0.015]} material={clay('#C9B48A', { metalness: 0.5, roughness: 0.4 })}>
            <sphereGeometry args={[0.009, 6, 4]} />
          </mesh>
        )),
      )}
      {/* mud */}
      {mud.map((m, i) => (
        <mesh key={i} position={m.p} scale={m.s} material={clay(MUD, { flat: true })}>
          <icosahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

/** A pair of muddy boots by the door, laces trailing on the floor. */
export function Boots() {
  const walker = useRef<THREE.Group>(null!)
  const fallen = useRef<THREE.Group>(null!)
  const focused = useRoom((s) => s.focus === 'boots')
  const reduced = useRoom((s) => s.reducedMotion)

  // clicked: the standing boot takes two steps forward, the fallen one gets nudged
  useEffect(() => {
    const w = walker.current
    if (reduced) return
    const tl = gsap.timeline()
    if (focused) {
      tl.to(w.position, { duration: 0.22, y: 0.12, ease: 'power2.out' })
        .to(w.rotation, { duration: 0.22, x: -0.25 }, '<')
        .to(w.position, { duration: 0.3, x: 0.12, z: 0.18, ease: 'power1.inOut' }, '<')
        .to(w.position, { duration: 0.2, y: 0, ease: 'bounce.out' })
        .to(w.rotation, { duration: 0.2, x: 0 }, '<')
        .to(w.position, { duration: 0.2, y: 0.1, ease: 'power2.out' })
        .to(w.position, { duration: 0.28, x: 0.26, z: 0.38, ease: 'power1.inOut' }, '<')
        .to(w.position, { duration: 0.2, y: 0, ease: 'bounce.out' })
        .to(fallen.current.rotation, { duration: 0.15, z: 1.3, yoyo: true, repeat: 1 }, 0.3)
    } else {
      tl.to(w.position, { duration: 0.6, x: 0, y: 0, z: 0, ease: 'power2.inOut' })
    }
    return () => {
      tl.kill()
    }
  }, [focused, reduced])

  return (
    <Interactive id="boots">
      <group position={[-3.75, 0, -1.55]}>
        <group ref={walker}>
        <group position={[-0.13, 0, -0.08]} rotation-y={0.95}>
          <Boot seed={3} />
          <Lace points={[[-0.06, 0.2, 0.02], [-0.12, 0.12, 0.08], [-0.16, 0.01, 0.1], [-0.26, 0.004, 0.22]]} />
          <Lace points={[[0.06, 0.2, 0.02], [0.12, 0.1, 0.06], [0.17, 0.005, 0.05], [0.28, 0.004, -0.02]]} />
        </group>
        </group>
        {/* the second boot has fallen over */}
        <group ref={fallen} position={[0.18, 0.09, 0.16]} rotation={[0, 1.6, 1.45]}>
          <Boot seed={8} />
          <Lace points={[[-0.06, 0.2, 0.02], [-0.1, 0.25, 0.1], [-0.14, 0.32, 0.13]]} />
        </group>
      </group>
    </Interactive>
  )
}
