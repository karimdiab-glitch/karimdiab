import { useMemo } from 'react'
import * as THREE from 'three'
import { ROOM, WINDOW } from '../layout'
import { clay } from '../shared/materials'
import { floorTexture, plasterTexture } from '../shared/textures'
import { tones, palette } from '@/lib/palette'

type V3 = [number, number, number]

/** Axis-aligned box from min/max corners: easier to reason about than centre+size for walls. */
function Slab({ min, max, material, cast = true }: { min: V3; max: V3; material: THREE.Material; cast?: boolean }) {
  const size: V3 = [max[0] - min[0], max[1] - min[1], max[2] - min[2]]
  const pos: V3 = [(max[0] + min[0]) / 2, (max[1] + min[1]) / 2, (max[2] + min[2]) / 2]
  return (
    <mesh position={pos} material={material} castShadow={cast} receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  )
}

export function RoomShell() {
  const { minX, maxX, minZ, maxZ, height: H, wallT: T, slabT } = ROOM
  const wallMat = useMemo(() => clay(tones.wall, { map: plasterTexture(), roughness: 0.95 }), [])
  const capMat = clay(palette.parchment, { roughness: 0.9 })
  const slabMat = clay(tones.woodDark, { roughness: 0.8 })
  const trimMat = clay(tones.trim, { roughness: 0.7 })
  const floorMat = useMemo(() => clay('#ffffff', { map: floorTexture(), roughness: 0.75 }), [])

  const bz = minZ - T // back of the back wall
  const lx = minX - T // back of the left wall

  return (
    <group>
      {/* floor slab: the room floats like a diorama */}
      <Slab min={[lx, -slabT, bz]} max={[maxX, 0, maxZ]} material={slabMat} cast={false} />
      <mesh rotation-x={-Math.PI / 2} position={[(minX + maxX) / 2, 0.002, (minZ + maxZ) / 2]} material={floorMat} receiveShadow>
        <planeGeometry args={[maxX - minX, maxZ - minZ]} />
      </mesh>

      {/* back wall, built around the window opening */}
      <Slab min={[lx, 0, bz]} max={[WINDOW.left, H, minZ]} material={wallMat} />
      <Slab min={[WINDOW.right, 0, bz]} max={[maxX, H, minZ]} material={wallMat} />
      <Slab min={[WINDOW.left, 0, bz]} max={[WINDOW.right, WINDOW.bottom, minZ]} material={wallMat} />
      <Slab min={[WINDOW.left, WINDOW.top, bz]} max={[WINDOW.right, H, minZ]} material={wallMat} />

      {/* left wall */}
      <Slab min={[lx, 0, minZ]} max={[minX, H, maxZ]} material={wallMat} />

      {/* wall caps: the cut-away edge reads as a clean parchment line */}
      <Slab min={[lx - 0.02, H, bz - 0.02]} max={[maxX + 0.02, H + 0.05, minZ + 0.02]} material={capMat} cast={false} />
      <Slab min={[lx - 0.02, H, minZ]} max={[minX + 0.02, H + 0.05, maxZ + 0.02]} material={capMat} cast={false} />
      <Slab min={[maxX, 0, bz]} max={[maxX + 0.02, H, minZ]} material={capMat} cast={false} />
      <Slab min={[lx, 0, maxZ]} max={[minX, H, maxZ + 0.02]} material={capMat} cast={false} />

      {/* skirting boards */}
      <Slab min={[minX, 0, minZ]} max={[maxX, 0.14, minZ + 0.04]} material={trimMat} cast={false} />
      <Slab min={[minX, 0, minZ]} max={[minX + 0.04, 0.14, -3.2]} material={trimMat} cast={false} />
      <Slab min={[minX, 0, -2.0]} max={[minX + 0.04, 0.14, maxZ]} material={trimMat} cast={false} />
    </group>
  )
}
