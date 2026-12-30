import { useMemo, useRef, type ReactNode } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { Select } from '@react-three/postprocessing'
import * as THREE from 'three'
import { useRoom, type ObjectId } from '@/store/useRoom'
import { objects } from '@/content'
import { OBJECTS, liftVec } from './registry'
import { preloadPanel } from '@/ui/panels'
import { sfx } from '@/lib/sound'

const damp = THREE.MathUtils.damp

/**
 * Wraps a room object: hover lift + outline glow + pointer cursor + tooltip,
 * click to open. The object's own idle animation lives inside `children`.
 */
export function Interactive({ id, children, liftAmount = 0.06, onActivate }: { id: ObjectId; children: ReactNode; liftAmount?: number; onActivate?: () => void }) {
  const hovered = useRoom((s) => s.hovered === id)
  const focused = useRoom((s) => s.focus === id)
  const anyFocus = useRoom((s) => s.focus !== null)
  const setHovered = useRoom((s) => s.setHovered)
  const open = useRoom((s) => s.open)
  const reduced = useRoom((s) => s.reducedMotion)
  const inner = useRef<THREE.Group>(null!)
  const k = useRef(0)
  const dir = useMemo(() => liftVec(id), [id])
  const def = OBJECTS[id]

  useFrame((_, dt) => {
    k.current = damp(k.current, hovered && !focused ? 1 : 0, 10, dt)
    const a = reduced ? 0 : k.current * liftAmount
    inner.current.position.copy(dir).multiplyScalar(a)
  })

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (useRoom.getState().hovered !== id) preloadPanel(id)
    setHovered(id)
    document.body.style.cursor = 'pointer'
  }
  const out = () => {
    if (useRoom.getState().hovered === id) setHovered(null)
    document.body.style.cursor = ''
  }
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    document.body.style.cursor = ''
    onActivate?.()
    if (id === 'lamp') sfx('switch')
    else if (!focused) sfx('whoosh')
    open(id)
  }

  const label = objects[id].label

  return (
    <group onPointerOver={over} onPointerOut={out} onClick={click}>
      <group ref={inner}>
        <Select enabled={hovered && !focused}>{children}</Select>
      </group>
      {hovered && !anyFocus && (
        <Html position={def.anchor} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="tooltip">{label}</div>
        </Html>
      )}
    </group>
  )
}
