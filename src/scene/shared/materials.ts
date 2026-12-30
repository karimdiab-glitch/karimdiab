import * as THREE from 'three'

const cache = new Map<string, THREE.MeshStandardMaterial>()

interface ClayOpts {
  roughness?: number
  metalness?: number
  emissive?: string
  emissiveIntensity?: number
  map?: THREE.Texture
  flat?: boolean
  side?: THREE.Side
}

/**
 * Soft, matte "clay" material. Cached by colour + options so the whole room
 * shares a handful of materials (fewer program switches, fewer uniforms uploads).
 */
export function clay(color: string, opts: ClayOpts = {}): THREE.MeshStandardMaterial {
  const key = `${color}|${opts.roughness ?? ''}|${opts.metalness ?? ''}|${opts.emissive ?? ''}|${opts.emissiveIntensity ?? ''}|${opts.map?.uuid ?? ''}|${opts.flat ?? ''}|${opts.side ?? ''}`
  let m = cache.get(key)
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.86,
      metalness: opts.metalness ?? 0,
      emissive: opts.emissive ?? '#000000',
      emissiveIntensity: opts.emissiveIntensity ?? 1,
      map: opts.map ?? null,
      flatShading: opts.flat ?? false,
      side: opts.side ?? THREE.FrontSide,
    })
    cache.set(key, m)
  }
  return m
}
