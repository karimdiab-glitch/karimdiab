import * as THREE from 'three'
import { rng } from '../shared/textures'

/** Smooth 1D value noise with a few octaves. */
function noise1D(seed: number) {
  const r = rng(seed)
  const table = Array.from({ length: 256 }, () => r())
  const at = (x: number) => {
    const i = Math.floor(x)
    const f = x - i
    const a = table[((i % 256) + 256) % 256]
    const b = table[(((i + 1) % 256) + 256) % 256]
    const s = f * f * (3 - 2 * f)
    return a + (b - a) * s
  }
  return (x: number) => at(x) * 0.6 + at(x * 2.1 + 17) * 0.28 + at(x * 4.3 + 41) * 0.12
}

export interface DuneSpec {
  width: number
  depth: number
  crest: number
  crestVar: number
  freq: number
  seed: number
  segX?: number
  segZ?: number
}

/**
 * A strip of dunes. Local -z points away from the viewer; the far half rises to a
 * wavy crest so each strip reads as a silhouette in front of the next one.
 */
export function duneGeometry({ width, depth, crest, crestVar, freq, seed, segX = 90, segZ = 10 }: DuneSpec) {
  const g = new THREE.PlaneGeometry(width, depth, segX, segZ)
  g.rotateX(-Math.PI / 2)
  const n = noise1D(seed)
  const ripple = noise1D(seed + 99)
  const p = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const z = p.getZ(i)
    const t = (-z + depth / 2) / depth // 0 near edge → 1 far edge
    const c = crest + (n(x * freq + seed) - 0.5) * 2 * crestVar
    // asymmetric dune: long windward slope, short steep lee
    const crestAt = 0.62 + (n(x * freq * 0.7 + 50) - 0.5) * 0.2
    const prof = t < crestAt ? Math.pow(Math.sin((t / crestAt) * Math.PI * 0.5), 1.6) : Math.max(0, 1 - (t - crestAt) / (1 - crestAt)) ** 0.7
    const r = (ripple(x * 0.35 + z * 0.5) - 0.5) * 0.12 * crest
    p.setY(i, Math.max(0, c * prof + r * prof))
  }
  g.computeVertexNormals()
  return g
}

/** A square pyramid with the true Giza slope (≈51.8°). */
export function pyramidGeometry(height: number) {
  const g = new THREE.ConeGeometry(height * 1.11, height, 4, 1)
  g.rotateY(Math.PI / 4)
  g.translate(0, height / 2, 0)
  return g.toNonIndexed()
}
