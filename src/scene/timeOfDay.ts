import * as THREE from 'three'

/**
 * Mutable, per-frame scene clock shared by shaders and lights.
 * Lives outside React so 60fps updates never trigger re-renders.
 */
export const tod = {
  /** 0 = golden hour, 1 = full night. Eased toward the store's `night` flag. */
  night: 0,
  /** Seconds since start, frozen when reduced motion is on. */
  time: 0,
  /** Sun direction in exterior space (unit vector, points toward the sun). */
  sunDir: new THREE.Vector3(),
  /** Heat-haze strength 0..1 */
  haze: 1,
}
