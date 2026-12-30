import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { tod } from '../timeOfDay'
import { clay } from '../shared/materials'
import { useRoom } from '@/store/useRoom'
import { sfx } from '@/lib/sound'
import { Interactive } from './Interactive'

const R = 0.2
const TOUCHES = [0.62, 0.85, 0.7] // apex heights of the three keepy-uppies
const HOP = 0.52 // seconds per touch

/** Classic 32-panel ball: a white sphere with dark pentagonal caps on the 12 icosahedron vertices. */
export function Football() {
  const rock = useRef<THREE.Group>(null!)
  const spin = useRef<THREE.Group>(null!)
  const juggle = useRef({ start: -1, kicked: 0 })
  const clicks = useRef<number[]>([])
  const reduced = useRoom((s) => s.reducedMotion)

  const patches = useMemo(() => {
    const ico = new THREE.IcosahedronGeometry(1, 0)
    const p = ico.attributes.position as THREE.BufferAttribute
    const seen: THREE.Vector3[] = []
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(p, i).normalize()
      if (!seen.some((s) => s.distanceTo(v) < 1e-3)) seen.push(v)
    }
    // pentagonal spherical caps hug the surface (flat discs would float at their edges)
    const up = new THREE.Vector3(0, 1, 0)
    return seen.map((n) => ({ quaternion: new THREE.Quaternion().setFromUnitVectors(up, n) }))
  }, [])

  const onActivate = () => {
    const now = performance.now()
    clicks.current = [...clicks.current.filter((t) => now - t < 4000), now]
    if (clicks.current.length >= 5) {
      clicks.current = []
      useRoom.getState().celebrate()
      sfx('goal')
    }
    if (!reduced) juggle.current = { start: tod.time, kicked: 0 }
  }

  useFrame(() => {
    const t = tod.time
    const j = juggle.current
    let y = 0
    if (j.start >= 0) {
      const e = t - j.start
      const k = Math.floor(e / HOP)
      if (k >= TOUCHES.length) {
        j.start = -1
      } else {
        if (k >= j.kicked) {
          j.kicked = k + 1
          sfx('kick')
        }
        const u = (e % HOP) / HOP
        y = TOUCHES[k] * 4 * u * (1 - u)
        spin.current.rotation.x += 0.18
      }
    }
    rock.current.position.y = y
    // idle: the ball rocks slowly as if it never quite settled
    const idle = j.start < 0 ? 1 : 0
    rock.current.rotation.z = Math.sin(t * 0.9) * 0.12 * idle
    rock.current.position.x = -Math.sin(t * 0.9) * 0.12 * R * idle
  })

  return (
    <Interactive id="ball" onActivate={onActivate}>
      <group position={[2.35, R, 1.4]}>
        <group ref={rock}>
          <group ref={spin} rotation={[0.4, 0.3, 0]}>
            <mesh material={clay('#F6F0E4', { roughness: 0.55 })} castShadow receiveShadow>
              <icosahedronGeometry args={[R, 5]} />
            </mesh>
            {patches.map((p, i) => (
              <mesh key={i} quaternion={p.quaternion} material={clay('#1B1B1F', { roughness: 0.5 })}>
                <sphereGeometry args={[R * 1.024, 5, 2, 0, Math.PI * 2, 0, 0.35]} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </Interactive>
  )
}
