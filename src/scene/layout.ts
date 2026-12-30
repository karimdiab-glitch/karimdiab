import * as THREE from 'three'

/** Room dimensions (metres-ish). Floor top is y = 0. Back wall faces +z, left wall faces +x. */
export const ROOM = {
  minX: -4.5,
  maxX: 4.5,
  minZ: -4.5,
  maxZ: 4.5,
  height: 4.6,
  wallT: 0.3,
  slabT: 0.35,
}

/** Window opening cut into the back wall. */
export const WINDOW = {
  cx: 0.6,
  width: 3.4,
  bottom: 1.25,
  top: 3.85,
  /** where the horizon sits inside the pane, 0 = sill, 1 = lintel */
  horizonAt: 0.36,
  get height() {
    return this.top - this.bottom
  },
  get left() {
    return this.cx - this.width / 2
  },
  get right() {
    return this.cx + this.width / 2
  },
  get cy() {
    return (this.top + this.bottom) / 2
  },
  /** z of the glass plane (middle of the wall) */
  get z() {
    return ROOM.minZ - ROOM.wallT / 2
  },
}

/** Overview camera pose. Everything outside the window is placed relative to this eye. */
export const OVERVIEW = {
  position: new THREE.Vector3(10.4, 6.3, 12.3),
  target: new THREE.Vector3(0.2, 1.05, -0.35),
  fov: 30,
}

/** Horizontal basis looking from the overview eye through the window centre. */
const toWindow = new THREE.Vector3(WINDOW.cx, WINDOW.cy, WINDOW.z).sub(OVERVIEW.position)
toWindow.y = 0
export const VIEW_FWD = toWindow.normalize().clone()
export const VIEW_RIGHT = new THREE.Vector3().crossVectors(VIEW_FWD, new THREE.Vector3(0, 1, 0)).normalize()

/** Exterior ground sits this far below the eye, so the desert reads as a low horizon. */
export const EXTERIOR_GROUND = OVERVIEW.position.y - 2.4

/**
 * Place something in the desert: `dist` along the view, `lateral` to the right, `y` relative to ground.
 * Keeps the composition framed in the window even if the overview pose changes.
 */
export function desert(dist: number, lateral: number, y = 0): [number, number, number] {
  const p = OVERVIEW.position
  return [p.x + VIEW_FWD.x * dist + VIEW_RIGHT.x * lateral, EXTERIOR_GROUND + y, p.z + VIEW_FWD.z * dist + VIEW_RIGHT.z * lateral]
}

/** Yaw (around Y) that makes a flat object face back toward the eye. */
export const FACE_EYE = Math.atan2(-VIEW_FWD.x, -VIEW_FWD.z)
