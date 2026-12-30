import * as THREE from 'three'
import type { ObjectId } from '@/store/useRoom'

type V3 = [number, number, number]

export interface ObjectDef {
  /** where the tooltip floats */
  anchor: V3
  /** direction the object moves on hover (default: straight up) */
  lift?: V3
  /** camera pose when focused (null = no fly-to, e.g. the lamp) */
  view: { position: V3; target: V3 } | null
}

/** Scene-side config for every clickable thing. Copy lives in content/objects.json. */
export const OBJECTS: Record<ObjectId, ObjectDef> = {
  map: { anchor: [-2.85, 3.62, -4.3], lift: [0, 0, 1], view: { position: [-1.2, 2.75, -0.55], target: [-2.85, 2.7, -4.45] } },
  ball: { anchor: [2.35, 0.72, 1.4], view: { position: [4.4, 2.35, 4.9], target: [2.3, 0.3, 1.35] } },
  globe: { anchor: [1.62, 1.82, -3.85], view: { position: [3.0, 2.15, -1.3], target: [1.55, 1.25, -3.9] } },
  boots: { anchor: [-3.75, 0.82, -1.5], view: { position: [-1.1, 1.65, 1.0], target: [-3.75, 0.3, -1.55] } },
  pennant: { anchor: [-4.3, 3.25, 2.2], lift: [1, 0, 0], view: { position: [-0.2, 2.95, 2.75], target: [-4.45, 2.75, 2.2] } },
  diary: { anchor: [-0.05, 1.35, -3.6], view: { position: [0.95, 2.35, -1.85], target: [-0.08, 1.05, -3.6] } },
  laptop: { anchor: [0.65, 1.62, -3.8], view: { position: [1.2, 1.95, -1.75], target: [0.62, 1.24, -3.82] } },
  lamp: { anchor: [-0.5, 1.95, -4.1], view: null },
}

export const OBJECT_IDS = Object.keys(OBJECTS) as ObjectId[]

export const liftVec = (id: ObjectId) => new THREE.Vector3(...(OBJECTS[id].lift ?? [0, 1, 0]))
