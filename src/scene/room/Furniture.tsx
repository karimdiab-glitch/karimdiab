import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import { ROOM, WINDOW } from '../layout'
import { clay } from '../shared/materials'
import { rugTexture } from '../shared/textures'
import { palette, tones } from '@/lib/palette'

type V3 = [number, number, number]

function Box({ size, position, color, rotation, cast = true }: { size: V3; position: V3; color: string; rotation?: V3; cast?: boolean }) {
  return (
    <mesh position={position} rotation={rotation} material={clay(color)} castShadow={cast} receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  )
}

function Soft({ size, position, color, radius = 0.04, rotation }: { size: V3; position: V3; color: string; radius?: number; rotation?: V3 }) {
  return (
    <RoundedBox args={size} radius={radius} smoothness={3} position={position} rotation={rotation} material={clay(color)} castShadow receiveShadow />
  )
}

/* ------------------------------------------------------------------ window */

function WindowFrame() {
  const { left, right, bottom, top, cx, z, width, height } = WINDOW
  const f = 0.1 // frame bar width
  const d = 0.16 // frame depth
  const frame = palette.nile
  const transomY = bottom + height * 0.68
  return (
    <group>
      <Box size={[f, height, d]} position={[left + f / 2, bottom + height / 2, z]} color={frame} />
      <Box size={[f, height, d]} position={[right - f / 2, bottom + height / 2, z]} color={frame} />
      <Box size={[width, f, d]} position={[cx, top - f / 2, z]} color={frame} />
      <Box size={[width, f, d]} position={[cx, bottom + f / 2, z]} color={frame} />
      {/* mullion + transom */}
      <Box size={[0.06, height, 0.08]} position={[cx, bottom + height / 2, z + 0.02]} color={frame} />
      <Box size={[width, 0.06, 0.08]} position={[cx, transomY, z + 0.02]} color={frame} />
      {/* sill */}
      <Soft size={[width + 0.4, 0.07, 0.5]} position={[cx, bottom - 0.01, ROOM.minZ + 0.06]} color={palette.parchment} radius={0.025} />
      {/* lintel trim */}
      <Box size={[width + 0.3, 0.1, 0.05]} position={[cx, top + 0.05, ROOM.minZ + 0.02]} color={tones.trim} />
    </group>
  )
}

function curtainGeometry(w: number, h: number, folds: number, seed: number) {
  const g = new THREE.PlaneGeometry(w, h, 40, 12)
  const p = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const t = (x / w + 0.5) * folds * Math.PI * 2
    const flare = 1 + (0.5 - y / h) * 0.35 // fuller toward the hem
    p.setZ(i, Math.sin(t + seed) * 0.055 * flare + Math.sin(t * 2.3 + seed) * 0.012)
    p.setX(i, x * flare)
  }
  g.computeVertexNormals()
  return g
}

function Curtains() {
  const h = 3.75
  const top = 4.12
  const geoL = useMemo(() => curtainGeometry(0.62, h, 4.5, 0.3), [])
  const geoR = useMemo(() => curtainGeometry(0.62, h, 4.5, 1.7), [])
  const mat = useMemo(() => clay(palette.terracotta, { side: THREE.DoubleSide, roughness: 0.95 }), [])
  const z = ROOM.minZ + 0.18
  return (
    <group>
      {/* rod */}
      <mesh position={[WINDOW.cx, top + 0.04, z]} rotation-z={Math.PI / 2} material={clay(tones.woodDark)} castShadow>
        <cylinderGeometry args={[0.025, 0.025, WINDOW.width + 1.7, 10]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[WINDOW.cx + s * (WINDOW.width / 2 + 0.86), top + 0.04, z]} material={clay(palette.sand)} castShadow>
          <sphereGeometry args={[0.055, 14, 10]} />
        </mesh>
      ))}
      <mesh geometry={geoL} material={mat} position={[WINDOW.left - 0.32, top - h / 2, z]} castShadow receiveShadow />
      <mesh geometry={geoR} material={mat} position={[WINDOW.right + 0.32, top - h / 2, z]} castShadow receiveShadow />
    </group>
  )
}

/* -------------------------------------------------------------------- desk */

function Desk() {
  const top = 1.0
  const z = -3.95
  const wood = tones.woodLight
  return (
    <group>
      <Soft size={[2.7, 0.08, 1.0]} position={[0.6, top - 0.04, z]} color={wood} radius={0.03} />
      {/* left legs */}
      <Box size={[0.07, top - 0.08, 0.07]} position={[-0.66, (top - 0.08) / 2, z - 0.42]} color={tones.wood} />
      <Box size={[0.07, top - 0.08, 0.07]} position={[-0.66, (top - 0.08) / 2, z + 0.42]} color={tones.wood} />
      {/* drawer pedestal */}
      <Box size={[0.58, top - 0.08, 0.92]} position={[1.6, (top - 0.08) / 2, z]} color={tones.wood} />
      {[0.72, 0.44, 0.16].map((y) => (
        <group key={y}>
          <Soft size={[0.5, 0.24, 0.04]} position={[1.6, y, z + 0.47]} color={wood} radius={0.015} />
          <mesh position={[1.6, y, z + 0.5]} material={clay(palette.sand, { roughness: 0.4, metalness: 0.3 })}>
            <sphereGeometry args={[0.025, 10, 8]} />
          </mesh>
        </group>
      ))}
      {/* modesty bar */}
      <Box size={[1.9, 0.06, 0.04]} position={[0.3, 0.3, z - 0.42]} color={tones.wood} />
    </group>
  )
}

function Chair() {
  const seatY = 0.58
  return (
    <group position={[0.35, 0, -3.0]} rotation-y={0.22}>
      <Soft size={[0.62, 0.06, 0.58]} position={[0, seatY, 0]} color={tones.wood} radius={0.02} />
      <Soft size={[0.56, 0.08, 0.52]} position={[0, seatY + 0.07, 0]} color={tones.fabricTeal} radius={0.035} />
      {[
        [-0.26, -0.24],
        [0.26, -0.24],
        [-0.26, 0.24],
        [0.26, 0.24],
      ].map(([x, z]) => (
        <Box key={`${x}${z}`} size={[0.05, seatY, 0.05]} position={[x, seatY / 2, z]} color={tones.wood} />
      ))}
      {/* backrest posts + slats */}
      {[-0.26, 0.26].map((x) => (
        <Box key={x} size={[0.05, 0.62, 0.05]} position={[x, seatY + 0.34, 0.26]} color={tones.wood} rotation={[0.08, 0, 0]} />
      ))}
      {[0.28, 0.48].map((y) => (
        <Box key={y} size={[0.55, 0.07, 0.035]} position={[0, seatY + y, 0.27 + y * 0.08]} color={tones.woodLight} rotation={[0.08, 0, 0]} />
      ))}
    </group>
  )
}

/* --------------------------------------------------------------------- bed */

function Bed() {
  const x0 = ROOM.minX
  const w = 1.95
  const cx = x0 + w / 2
  const z0 = 0.5
  const len = 3.8
  const cz = z0 + len / 2
  return (
    <group>
      <Box size={[w, 0.34, len]} position={[cx, 0.17, cz]} color={tones.wood} />
      <Box size={[w + 0.04, 0.62, 0.08]} position={[cx, 0.31, z0 + len + 0.0]} color={tones.woodDark} />
      <Soft size={[w - 0.1, 0.26, len - 0.1]} position={[cx, 0.47, cz]} color={palette.parchment} radius={0.08} />
      {/* blanket draped over the front two-thirds */}
      <Soft size={[w - 0.04, 0.09, 2.5]} position={[cx + 0.02, 0.63, z0 + len - 1.3]} color={tones.fabricTeal} radius={0.04} />
      <Soft size={[0.07, 0.46, 2.5]} position={[x0 + w + 0.005, 0.45, z0 + len - 1.3]} color={tones.fabricTeal} radius={0.03} />
      {/* folded stripe at the blanket edge */}
      <Soft size={[w - 0.02, 0.1, 0.22]} position={[cx + 0.02, 0.66, z0 + len - 2.55]} color={palette.sand} radius={0.04} />
      {/* pillows against the wall end near the door */}
      <Soft size={[1.15, 0.2, 0.55]} position={[cx - 0.05, 0.7, z0 + 0.42]} color={palette.parchment} radius={0.09} rotation={[0.25, 0.08, 0]} />
      <Soft size={[0.5, 0.42, 0.14]} position={[cx + 0.42, 0.82, z0 + 0.72]} color={palette.terracotta} radius={0.07} rotation={[-0.35, -0.3, 0.1]} />
    </group>
  )
}

/* -------------------------------------------------------------------- door */

function Door() {
  const x = ROOM.minX + 0.03
  const zc = -2.6
  const w = 1.1
  const h = 2.55
  return (
    <group>
      {/* casing */}
      <Box size={[0.05, h + 0.12, 0.1]} position={[x, (h + 0.12) / 2, zc - w / 2 - 0.05]} color={tones.trim} />
      <Box size={[0.05, h + 0.12, 0.1]} position={[x, (h + 0.12) / 2, zc + w / 2 + 0.05]} color={tones.trim} />
      <Box size={[0.05, 0.12, w + 0.2]} position={[x, h + 0.06, zc]} color={tones.trim} />
      {/* leaf */}
      <Box size={[0.05, h, w]} position={[x + 0.005, h / 2, zc]} color={palette.nile} />
      {[0.72, 1.82].map((y) => (
        <Soft key={y} size={[0.03, y < 1 ? 0.95 : 1.0, w - 0.32]} position={[x + 0.04, y, zc]} color={tones.fabricTeal} radius={0.012} />
      ))}
      {/* handle */}
      <mesh position={[x + 0.09, 1.08, zc + w / 2 - 0.14]} material={clay(palette.sand, { roughness: 0.35, metalness: 0.5 })} castShadow>
        <sphereGeometry args={[0.045, 14, 10]} />
      </mesh>
      {/* doormat */}
      <Soft size={[0.75, 0.025, 1.05]} position={[ROOM.minX + 0.6, 0.013, zc]} color={palette.sand} radius={0.01} />
      <Box size={[0.6, 0.03, 0.06]} position={[ROOM.minX + 0.6, 0.014, zc - 0.36]} color={palette.terracotta} cast={false} />
      <Box size={[0.6, 0.03, 0.06]} position={[ROOM.minX + 0.6, 0.014, zc + 0.36]} color={palette.terracotta} cast={false} />
    </group>
  )
}

/* ------------------------------------------------------------------- plant */

function Plant({ position, scale = 1 }: { position: V3; scale?: number }) {
  const leaves = useMemo(() => {
    const out: { rot: V3; len: number; tilt: number }[] = []
    for (let i = 0; i < 9; i++) {
      out.push({ rot: [0, (i / 9) * Math.PI * 2 + (i % 2) * 0.3, 0], len: 0.55 + (i % 3) * 0.15, tilt: 0.45 + (i % 4) * 0.12 })
    }
    return out
  }, [])
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.28, 0]} material={clay(palette.terracotta)} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.22, 0.56, 20]} />
      </mesh>
      <mesh position={[0, 0.57, 0]} material={clay(tones.terracottaDark)} castShadow>
        <cylinderGeometry args={[0.33, 0.33, 0.06, 20]} />
      </mesh>
      <mesh position={[0, 0.56, 0]} material={clay(tones.woodDark)}>
        <cylinderGeometry args={[0.28, 0.28, 0.05, 20]} />
      </mesh>
      {leaves.map((l, i) => (
        <group key={i} position={[0, 0.58, 0]} rotation={l.rot}>
          <group rotation-x={l.tilt}>
            <mesh position={[0, l.len * 0.5, 0]} material={clay(tones.plantDark)}>
              <cylinderGeometry args={[0.012, 0.016, l.len, 5]} />
            </mesh>
            <mesh position={[0, l.len + 0.12, 0.02]} rotation-x={0.6} scale={[0.2, 0.3, 0.05]} material={clay(i % 2 ? tones.plant : tones.plantDark, { flat: true })} castShadow>
              <icosahedronGeometry args={[1, 1]} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  )
}

/* ------------------------------------------------------- dresser + shelves */

function Dresser() {
  const x = 3.55
  const z = ROOM.minZ + 0.32
  return (
    <group>
      <Soft size={[1.7, 1.05, 0.62]} position={[x, 0.53, z]} color={tones.wood} radius={0.03} />
      {[0.78, 0.32].map((y) =>
        [-0.4, 0.4].map((dx) => (
          <group key={`${y}${dx}`}>
            <Soft size={[0.74, 0.36, 0.04]} position={[x + dx, y, z + 0.32]} color={tones.woodLight} radius={0.015} />
            <mesh position={[x + dx, y, z + 0.35]} material={clay(palette.sand, { roughness: 0.4, metalness: 0.3 })}>
              <sphereGeometry args={[0.028, 10, 8]} />
            </mesh>
          </group>
        )),
      )}
    </group>
  )
}

function WallShelves() {
  const z = ROOM.minZ + 0.17
  return (
    <group>
      {[2.45, 3.3].map((y) => (
        <group key={y}>
          <Soft size={[1.6, 0.05, 0.34]} position={[3.5, y, z]} color={tones.woodLight} radius={0.015} />
          {[2.9, 4.1].map((x) => (
            <Box key={x} size={[0.04, 0.16, 0.24]} position={[x, y - 0.1, z - 0.04]} color={tones.woodDark} />
          ))}
        </group>
      ))}
    </group>
  )
}

/* --------------------------------------------------------------------- rug */

function Rug() {
  const tex = useMemo(() => rugTexture(), [])
  return (
    <group position={[0.9, 0, 0.6]} rotation-y={0.04}>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, 0]} receiveShadow material={clay('#ffffff', { map: tex, roughness: 1 })}>
        <planeGeometry args={[4.2, 3.1]} />
      </mesh>
      {/* fringe */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 2.17, 0.008, 0]} material={clay(palette.parchment)} receiveShadow>
          <boxGeometry args={[0.14, 0.012, 3.0]} />
        </mesh>
      ))}
    </group>
  )
}

export function Furniture() {
  return (
    <group>
      <WindowFrame />
      <Curtains />
      <Desk />
      <Chair />
      <Bed />
      <Door />
      <Plant position={[ROOM.minX + 0.6, 0, ROOM.minZ + 0.6]} />
      <Dresser />
      <WallShelves />
      <Rug />
    </group>
  )
}
