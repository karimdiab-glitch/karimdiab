import { useEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useRoom } from '@/store/useRoom'
import { tufts } from '@/content'
import { ROOM } from '../layout'
import { clay } from '../shared/materials'
import { Interactive } from './Interactive'

const BLUE = '#3E8EDE'
const BROWN = '#4E3524'
const L = 1.5
const H = 0.56

/** Felt pennant: blue triangle, brown hoist strip, white letters. Drawn once to a canvas. */
function pennantTexture() {
  const W = 1024
  const Hc = Math.round((W * H) / L)
  const c = document.createElement('canvas')
  c.width = W
  c.height = Hc
  const ctx = c.getContext('2d')!
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(W, Hc / 2)
  ctx.lineTo(0, Hc)
  ctx.closePath()
  ctx.fillStyle = BLUE
  ctx.fill()
  // felt grain
  for (let i = 0; i < 2500; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`
    ctx.fillRect(Math.random() * W, Math.random() * Hc, 2, 2)
  }
  ctx.globalCompositeOperation = 'source-atop'
  ctx.fillStyle = BROWN
  ctx.fillRect(0, 0, W * 0.09, Hc)
  ctx.fillStyle = '#FFFFFF'
  ctx.font = `700 ${Math.round(Hc * 0.3)}px "Fraunces Variable", Georgia, serif`
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  ;(ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${Math.round(Hc * 0.04)}px`
  ctx.fillText(tufts.pennant, W * 0.4, Hc / 2 + Hc * 0.02)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** A Tufts pennant pinned to the wall above the bed. It sways a little; clicked, it flaps. */
export function Pennant() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(L, H, 24, 6)
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / L + 0.5 // 0 at the hoist, 1 at the tip
      p.setZ(i, Math.sin(u * 7) * 0.012 * u)
    }
    g.computeVertexNormals()
    return g
  }, [])
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: pennantTexture(), roughness: 1, alphaTest: 0.5, side: THREE.DoubleSide }), [])
  const swing = useRef<THREE.Group>(null!)
  const reduced = useRoom((s) => s.reducedMotion)
  const focused = useRoom((s) => s.focus === 'pennant')

  useFrame(({ clock }) => {
    if (reduced) return
    swing.current.rotation.y = Math.sin(clock.elapsedTime * 0.9) * 0.025
  })
  useEffect(() => {
    if (!focused || reduced) return
    const tl = gsap.timeline({ delay: 0.6 })
    tl.to(swing.current.rotation, { z: -0.12, duration: 0.18, ease: 'power2.out' }).to(swing.current.rotation, { z: 0, duration: 1.1, ease: 'elastic.out(1, 0.3)' })
    return () => {
      tl.kill()
    }
  }, [focused, reduced])

  const pin = clay('#E8D5B0', { roughness: 0.4, metalness: 0.3 })
  // On the left wall, facing into the room; the hoist is toward the front of the room.
  const hoistZ = 2.95
  return (
    <Interactive id="pennant" liftAmount={0.04}>
      <group position={[ROOM.minX + 0.02, 2.75, hoistZ]} rotation-y={Math.PI / 2}>
        <group ref={swing}>
          <mesh geometry={geo} material={mat} position={[L / 2, 0, 0.004]} castShadow receiveShadow />
          {[H * 0.38, -H * 0.38].map((y) => (
            <mesh key={y} position={[0.05, y, 0.02]} material={pin} castShadow>
              <sphereGeometry args={[0.022, 10, 8]} />
            </mesh>
          ))}
        </group>
      </group>
    </Interactive>
  )
}
