import { useMemo } from 'react'
import * as THREE from 'three'
import { ROOM } from '../layout'
import { clay } from '../shared/materials'
import { mapTexture } from './mapTexture'
import { Interactive } from './Interactive'

/** Treasure map pinned to the back wall, slightly curled at the corners. */
export function WallMap() {
  const w = 1.95
  const h = 1.34
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h, 24, 16)
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) / (w / 2)
      const y = p.getY(i) / (h / 2)
      // corners lift off the wall, a soft wave across the middle
      const curl = Math.pow(Math.max(Math.abs(x), 0.0), 6) * Math.pow(Math.abs(y), 4) * 0.05
      p.setZ(i, curl + Math.sin(x * 2.2 + y) * 0.008)
    }
    g.computeVertexNormals()
    return g
  }, [])
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: mapTexture(), roughness: 0.95, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }),
    [],
  )
  const pin = clay('#B8322A', { roughness: 0.35 })
  const z = ROOM.minZ + 0.015
  return (
    <Interactive id="map" liftAmount={0.05}>
      <group position={[-2.85, 2.7, z]} rotation-z={-0.025}>
        <mesh geometry={geo} material={mat} castShadow receiveShadow />
        {[
          [-0.88, 0.6],
          [0.88, 0.6],
          [-0.86, -0.6],
          [0.87, -0.58],
        ].map(([x, y]) => (
          <mesh key={`${x}${y}`} position={[x, y, 0.03]} material={pin} castShadow>
            <sphereGeometry args={[0.03, 12, 8]} />
          </mesh>
        ))}
      </group>
    </Interactive>
  )
}
