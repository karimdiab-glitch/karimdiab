import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { OVERVIEW } from './layout'
import { useRoom } from '@/store/useRoom'

/**
 * The camera's resting pose. Phase 2's fly-to tweens these two vectors with GSAP;
 * the rig layers a clamped pointer orbit and a tiny idle sway on top.
 */
export const cameraPose = {
  position: OVERVIEW.position.clone(),
  target: OVERVIEW.target.clone(),
  /** 1 = full pointer orbit (overview), 0 = locked (focused on an object) */
  freedom: 1,
  /** 0..1: slides the frame so the focused object sits beside the panel, not under it */
  shift: 0,
}

// Dev-only: ?cam=window frames the window for tuning the desert.
if (import.meta.env.DEV && new URLSearchParams(location.search).get('cam') === 'window') {
  cameraPose.position.set(3.6, 2.9, 2.6)
  cameraPose.target.set(0.6, 2.45, -4.6)
  cameraPose.freedom = 0.3
}

/** Below this aspect ratio the lens widens to keep the room's full width in frame. */
const REF_ASPECT = 1.5
const REF_HTAN = Math.tan(THREE.MathUtils.degToRad(OVERVIEW.fov / 2)) * REF_ASPECT * 0.96

const MAX_YAW = 0.11
const MAX_PITCH = 0.05
const damp = THREE.MathUtils.damp

export function CameraRig() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const reduced = useRoom((s) => s.reducedMotion)
  const pointer = useRef({ x: 0, y: 0 })
  const cur = useRef({ yaw: 0, pitch: 0 })
  const v = useRef({ off: new THREE.Vector3(), right: new THREE.Vector3(), q: new THREE.Quaternion() })

  useEffect(() => {
    if (import.meta.env.DEV) Object.assign(window, { __camera: camera, __THREE: THREE, __room: useRoom })
  }, [camera])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    const onLeave = () => (pointer.current = { x: 0, y: 0 })
    window.addEventListener('pointermove', onMove)
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const amt = reduced ? 0 : cameraPose.freedom
    const tyaw = (-pointer.current.x * MAX_YAW + Math.sin(t * 0.13) * 0.012) * amt
    const tpitch = (pointer.current.y * MAX_PITCH + Math.sin(t * 0.17) * 0.006) * amt
    cur.current.yaw = damp(cur.current.yaw, tyaw, 3, dt)
    cur.current.pitch = damp(cur.current.pitch, tpitch, 3, dt)

    // Narrow screens: widen the lens (rather than backing off) so the room fits and the
    // view through the window keeps the same composition. Focus shots get the same treatment.
    const aspect = size.width / size.height
    const pc = camera as THREE.PerspectiveCamera
    const fitFov = aspect < REF_ASPECT ? THREE.MathUtils.radToDeg(2 * Math.atan(REF_HTAN / aspect)) : OVERVIEW.fov
    const fov = Math.min(fitFov, 70)
    if (Math.abs(pc.fov - fov) > 0.01) {
      pc.fov = fov
      pc.updateProjectionMatrix()
    }

    const { off, right, q } = v.current
    off.copy(cameraPose.position).sub(cameraPose.target)
    q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, cur.current.yaw)
    off.applyQuaternion(q)
    right.crossVectors(off, THREE.Object3D.DEFAULT_UP).normalize()
    q.setFromAxisAngle(right, cur.current.pitch)
    off.applyQuaternion(q)

    camera.position.copy(cameraPose.target).add(off)
    camera.lookAt(cameraPose.target)

    // Panel open: desktop panel sits on the right, so push the subject left;
    // the mobile bottom sheet covers the lower half, so push it up.
    if (cameraPose.shift > 0.001) {
      const w = size.width
      const h = size.height
      const desktop = w >= 768
      pc.setViewOffset(w, h, desktop ? w * 0.21 * cameraPose.shift : 0, desktop ? 0 : h * 0.24 * cameraPose.shift, w, h)
    } else if (pc.view?.enabled) {
      pc.clearViewOffset()
    }
  })

  return null
}
