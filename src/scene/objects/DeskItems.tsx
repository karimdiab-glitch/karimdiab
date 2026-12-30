import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { tod } from '../timeOfDay'
import { clay } from '../shared/materials'
import { rng } from '../shared/textures'
import { palette } from '@/lib/palette'
import { about, contact } from '@/content'
import { useRoom } from '@/store/useRoom'
import { Interactive } from './Interactive'
import ui from '@content/ui.json'

const DESK_Y = 1.0
const damp = THREE.MathUtils.damp

/* ------------------------------------------------------------------- diary */

export function Diary() {
  const cover = useRef<THREE.Group>(null!)
  const page = useRef<THREE.Group>(null!)
  const opened = useRef(0)
  const focused = useRoom((s) => s.focus === 'diary')
  useFrame((_, dt) => {
    // every few seconds a draught lifts the cover and a loose page; clicked, the journal opens
    const t = tod.time
    opened.current = damp(opened.current, focused ? 1 : 0, 3.5, dt)
    const gust = Math.pow(Math.max(0, Math.sin(t * 0.55)), 6) * (1 - opened.current)
    cover.current.rotation.z = gust * 0.1 + Math.sin(t * 7) * 0.006 * gust + opened.current * 2.9
    page.current.rotation.z = gust * 0.22 + Math.sin(t * 9 + 1) * 0.03 * gust + opened.current * Math.max(0, Math.sin(t * 2.2)) * 0.9
  })
  const leather = clay('#6A3B25', { roughness: 0.75 })
  const pages = clay(palette.parchment, { roughness: 0.95 })
  return (
    <Interactive id="diary" liftAmount={0.05}>
      <group position={[-0.08, DESK_Y, -3.62]} rotation-y={0.32}>
        <RoundedBox args={[0.44, 0.016, 0.58]} radius={0.006} position={[0, 0.008, 0]} material={leather} castShadow receiveShadow />
        <RoundedBox args={[0.42, 0.045, 0.55]} radius={0.01} position={[0.005, 0.038, 0]} material={pages} castShadow />
        {/* loose page */}
        <group ref={page} position={[-0.21, 0.06, 0]}>
          <mesh position={[0.205, 0.001, 0]} rotation-x={-Math.PI / 2} material={clay('#F7F0DE', { side: THREE.DoubleSide })}>
            <planeGeometry args={[0.41, 0.54]} />
          </mesh>
        </group>
        {/* cover, hinged at the spine */}
        <group ref={cover} position={[-0.22, 0.068, 0]}>
          <RoundedBox args={[0.44, 0.016, 0.58]} radius={0.006} position={[0.22, 0.004, 0]} material={leather} castShadow />
          {/* elastic band */}
          <mesh position={[0.36, 0.0, 0]} material={clay('#1B1B1F')}>
            <boxGeometry args={[0.03, 0.03, 0.585]} />
          </mesh>
        </group>
        <mesh position={[-0.23, 0.04, 0]} material={leather}>
          <cylinderGeometry args={[0.035, 0.035, 0.58, 10, 1, false, Math.PI, Math.PI]} />
        </mesh>
        {/* ribbon bookmark */}
        <mesh position={[0.05, 0.02, 0.33]} rotation={[0.9, 0, 0.1]} material={clay(palette.terracotta)}>
          <boxGeometry args={[0.025, 0.004, 0.14]} />
        </mesh>
      </group>
    </Interactive>
  )
}

/* ------------------------------------------------------------------ laptop */

function screenTexture() {
  const W = 1024
  const H = 640
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  const draw = () => {
    ctx.fillStyle = '#1B1B1F'
    ctx.fillRect(0, 0, W, H)
    const g = ctx.createRadialGradient(W * 0.3, H * 0.2, 10, W * 0.3, H * 0.2, W)
    g.addColorStop(0, 'rgba(31, 78, 90, 0.9)')
    g.addColorStop(1, 'rgba(27, 27, 31, 0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = 'rgba(243,233,210,0.08)'
    ctx.fillRect(0, 0, W, 44)
    ;['#C8643B', '#E8D5B0', '#5F7F4E'].forEach((col, i) => {
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.arc(30 + i * 28, 22, 8, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.fillStyle = palette.parchment
    ctx.font = '600 112px "Fraunces Variable", Georgia, serif'
    ctx.fillText(ui.laptop.greeting, 72, 250)
    ctx.font = '400 40px "Inter Variable", system-ui, sans-serif'
    ctx.fillStyle = palette.sand
    ctx.fillText(contact.email, 76, 330)
    ctx.fillStyle = 'rgba(232,213,176,0.6)'
    ctx.fillText(contact.links.map((l) => l.label).concat(ui.laptop.cv).join('  ·  '), 76, 395)
    ctx.fillStyle = palette.terracotta
    ctx.fillRect(76, 470, 300, 72)
    ctx.fillStyle = palette.parchment
    ctx.font = '600 32px "Inter Variable", system-ui, sans-serif'
    ctx.fillText(ui.laptop.download, 102, 517)
    ctx.fillStyle = 'rgba(232,213,176,0.35)'
    ctx.font = '400 26px "Inter Variable", system-ui, sans-serif'
    ctx.fillText(about.name, W - 260, H - 30)
  }
  draw()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  document.fonts?.ready.then(() => {
    draw()
    t.needsUpdate = true
  })
  return t
}

export function Laptop() {
  const screenMat = useMemo(() => {
    const tex = screenTexture()
    return new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.75, roughness: 0.35 })
  }, [])
  useFrame(() => {
    screenMat.emissiveIntensity = THREE.MathUtils.lerp(0.55, 0.95, tod.night)
  })
  const shell = clay('#3A3A42', { roughness: 0.45, metalness: 0.35 })
  return (
    <Interactive id="laptop" liftAmount={0.04}>
      <group position={[0.62, DESK_Y, -3.76]} rotation-y={-0.12}>
        <RoundedBox args={[0.8, 0.03, 0.54]} radius={0.012} position={[0, 0.015, 0]} material={shell} castShadow receiveShadow />
        <mesh position={[0, 0.031, -0.04]} rotation-x={-Math.PI / 2} material={clay('#2A2A30')}>
          <planeGeometry args={[0.68, 0.26]} />
        </mesh>
        <mesh position={[0, 0.031, 0.17]} rotation-x={-Math.PI / 2} material={clay('#4A4A52', { roughness: 0.4 })}>
          <planeGeometry args={[0.26, 0.15]} />
        </mesh>
        {/* lid, hinged at the back edge, opened ~105° */}
        <group position={[0, 0.03, -0.265]} rotation-x={-0.26}>
          <RoundedBox args={[0.8, 0.52, 0.022]} radius={0.012} position={[0, 0.26, -0.011]} material={shell} castShadow />
          <mesh position={[0, 0.265, 0.002]} material={screenMat}>
            <planeGeometry args={[0.74, 0.46]} />
          </mesh>
        </group>
      </group>
    </Interactive>
  )
}

/* ----------------------------------------------------------- books + globe */

function globeTexture() {
  const W = 512
  const H = 256
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#2B6371'
  ctx.fillRect(0, 0, W, H)
  const r = rng(77)
  ctx.fillStyle = palette.sand
  // rough continents in equirectangular space
  const land: [number, number, number, number][] = [
    [0.18, 0.3, 0.09, 0.12], [0.24, 0.45, 0.05, 0.1], [0.3, 0.68, 0.05, 0.14],
    [0.5, 0.3, 0.06, 0.07], [0.53, 0.55, 0.07, 0.17], [0.68, 0.3, 0.14, 0.12],
    [0.8, 0.5, 0.05, 0.06], [0.86, 0.72, 0.05, 0.05],
  ]
  for (const [x, y, rx, ry] of land) {
    for (let i = 0; i < 26; i++) {
      ctx.beginPath()
      ctx.ellipse((x + (r() - 0.5) * rx * 1.6) * W, (y + (r() - 0.5) * ry * 1.6) * H, rx * W * (0.3 + r() * 0.4), ry * H * (0.3 + r() * 0.4), r() * 3, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.strokeStyle = 'rgba(243,233,210,0.25)'
  for (let i = 1; i < 6; i++) {
    ctx.beginPath()
    ctx.moveTo(0, (i / 6) * H)
    ctx.lineTo(W, (i / 6) * H)
    ctx.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

const BOOKS = [
  { w: 0.5, h: 0.07, d: 0.36, color: '#1F4E5A', rot: 0.05 },
  { w: 0.46, h: 0.06, d: 0.33, color: '#C8643B', rot: -0.08 },
  { w: 0.42, h: 0.08, d: 0.3, color: '#E8D5B0', rot: 0.12 },
  { w: 0.38, h: 0.05, d: 0.28, color: '#5E3B27', rot: -0.03 },
]

export function BooksGlobe() {
  const globe = useRef<THREE.Group>(null!)
  const spin = useRef(0.25)
  const hovered = useRoom((s) => s.hovered === 'globe')
  const globeMat = useMemo(() => new THREE.MeshStandardMaterial({ map: globeTexture(), roughness: 0.55 }), [])
  useFrame((_, dt) => {
    spin.current = damp(spin.current, hovered ? 2.4 : 0.25, 3, dt)
    globe.current.rotation.y += spin.current * dt
  })
  const brass = clay('#B89A5E', { roughness: 0.35, metalness: 0.6 })
  let y = 0
  return (
    <Interactive id="globe" liftAmount={0.04}>
      <group position={[1.42, DESK_Y, -4.08]} rotation-y={-0.15}>
        {BOOKS.map((b, i) => {
          const py = y + b.h / 2
          y += b.h
          return (
            <group key={i} position={[0, py, 0]} rotation-y={b.rot}>
              <RoundedBox args={[b.w, b.h, b.d]} radius={0.008} material={clay(b.color)} castShadow receiveShadow />
              <mesh position={[0.008, 0, 0.004]} material={clay(palette.parchment)}>
                <boxGeometry args={[b.w - 0.02, b.h - 0.014, b.d - 0.0]} />
              </mesh>
            </group>
          )
        })}
      </group>
      <group position={[1.78, DESK_Y, -3.7]}>
        <mesh position-y={0.015} material={clay(tones_wood)} castShadow>
          <cylinderGeometry args={[0.09, 0.11, 0.03, 20]} />
        </mesh>
        <mesh position-y={0.09} material={brass}>
          <cylinderGeometry args={[0.012, 0.012, 0.13, 8]} />
        </mesh>
        <group position-y={0.32} rotation-z={0.41}>
          <mesh rotation-y={Math.PI / 2} material={brass}>
            <torusGeometry args={[0.185, 0.008, 6, 40, Math.PI * 1.25]} />
          </mesh>
          <group ref={globe}>
            <mesh material={globeMat} castShadow>
              <sphereGeometry args={[0.17, 32, 20]} />
            </mesh>
          </group>
        </group>
      </group>
    </Interactive>
  )
}
const tones_wood = '#5E3B27'

/* -------------------------------------------------------------------- lamp */

export function Lamp() {
  const bulb = useMemo(() => new THREE.MeshStandardMaterial({ color: '#FFF1D6', emissive: '#FFC27A', emissiveIntensity: 0 }), [])
  const head = useRef<THREE.Group>(null!)
  const light = useRef<THREE.PointLight>(null!)
  const night = useRoom((s) => s.night)
  const nod = useRef(0)
  const prev = useRef(night)
  useFrame((_, dt) => {
    bulb.emissiveIntensity = tod.night * 6
    light.current.intensity = tod.night * 7
    if (prev.current !== night) {
      prev.current = night
      nod.current = 1
    }
    nod.current = damp(nod.current, 0, 6, dt)
    head.current.rotation.x = 0.5 + Math.sin(nod.current * Math.PI) * 0.12
  })
  const metal = clay(palette.nile, { roughness: 0.5, metalness: 0.2 })
  return (
    <Interactive id="lamp" liftAmount={0.03}>
      <group position={[-0.55, DESK_Y, -4.15]}>
        <mesh position-y={0.02} material={metal} castShadow receiveShadow>
          <cylinderGeometry args={[0.12, 0.14, 0.04, 24]} />
        </mesh>
        {/* lower arm */}
        <group position={[0, 0.04, 0]} rotation-x={-0.35} rotation-y={0.75}>
          <mesh position-y={0.24} material={metal} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.48, 8]} />
          </mesh>
          {/* elbow + upper arm */}
          <group position-y={0.48} rotation-x={1.25}>
            <mesh material={metal}>
              <sphereGeometry args={[0.028, 12, 8]} />
            </mesh>
            <mesh position-y={0.2} material={metal} castShadow>
              <cylinderGeometry args={[0.012, 0.012, 0.4, 8]} />
            </mesh>
            {/* shade */}
            <group ref={head} position-y={0.4} rotation-x={0.5}>
              <mesh position-y={-0.06} material={clay(palette.terracotta, { side: THREE.DoubleSide })} castShadow>
                <cylinderGeometry args={[0.05, 0.14, 0.16, 24, 1, true]} />
              </mesh>
              <mesh position-y={-0.08} material={bulb}>
                <sphereGeometry args={[0.04, 16, 10]} />
              </mesh>
              <pointLight ref={light} position-y={-0.14} color="#FFB36B" intensity={0} distance={0} decay={2} />
            </group>
          </group>
        </group>
      </group>
    </Interactive>
  )
}
