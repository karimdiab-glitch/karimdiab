import { useMemo, useRef } from 'react'
import { createPortal, useFrame } from '@react-three/fiber'
import { useFBO } from '@react-three/drei'
import * as THREE from 'three'
import { OVERVIEW, WINDOW } from '../layout'
import { tod } from '../timeOfDay'
import { quality } from '@/lib/device'
import { Exterior } from './Exterior'

const dayFog = new THREE.Color('#F1BE84')
const nightFog = new THREE.Color('#122A36')

/**
 * The glass shows a separately rendered desert scene, sampled in screen space so it
 * has true parallax as the camera moves. A screen-space heat haze ripples the band
 * around the horizon.
 */
export function WindowView() {
  const fbo = useFBO({ samples: quality === 'high' ? 4 : 0 })
  const scene = useMemo(() => {
    const s = new THREE.Scene()
    s.fog = new THREE.Fog(dayFog.clone(), 120, 520)
    return s
  }, [])
  const rootRef = useRef<THREE.Group>(null)

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: fbo.texture },
          uRes: { value: new THREE.Vector2(1, 1) },
          uTime: { value: 0 },
          uHaze: { value: 1 },
          uHorizon: { value: 0.5 },
          uBand: { value: 0.05 },
          uNight: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap;
          uniform vec2 uRes;
          uniform float uTime, uHaze, uHorizon, uBand, uNight;
          varying vec2 vUv;

          float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
          float vnoise(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
          }

          void main() {
            vec2 uv = gl_FragCoord.xy / uRes;
            // heat haze: strongest just above/at the horizon, fading into sky and foreground
            float dy = (uv.y - uHorizon) / uBand;
            float band = exp(-dy * dy) * smoothstep(-2.5, -0.2, dy);
            vec2 q = vec2(uv.x * 90.0, uv.y * 260.0 - uTime * 2.2);
            vec2 n = vec2(vnoise(q), vnoise(q * 1.3 + 17.0)) - 0.5;
            uv += n * vec2(0.0016, 0.0026) * band * uHaze;
            vec3 col = texture2D(uMap, uv).rgb;
            // faint mirage shimmer
            col *= 1.0 + (vnoise(q * 0.5 + 3.0) - 0.5) * 0.06 * band * uHaze;

            // glass: two soft diagonal sheen streaks + a hint of room reflection at night
            float s = vUv.x * 0.9 + vUv.y * 0.55;
            float sheen = smoothstep(0.42, 0.47, s) * smoothstep(0.58, 0.5, s) * 0.05
                        + smoothstep(0.66, 0.68, s) * smoothstep(0.74, 0.7, s) * 0.03;
            col += vec3(1.0, 0.95, 0.85) * sheen * (1.0 - uNight * 0.85);
            col += vec3(0.012, 0.007, 0.003) * uNight * (0.6 + 0.4 * vUv.y);

            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    [fbo],
  )

  const horizon = useMemo(() => new THREE.Vector3(WINDOW.cx, WINDOW.bottom + WINDOW.height * WINDOW.horizonAt, WINDOW.z), [])
  const tmp = useMemo(
    () => ({ d: new THREE.Vector3(), h: new THREE.Vector3(), q: new THREE.Quaternion(), m: new THREE.Matrix4(), t: new THREE.Matrix4(), p: new THREE.Vector3(), size: new THREE.Vector2() }),
    [],
  )

  useFrame(({ gl, camera }) => {
    const root = rootRef.current
    if (!root) return

    // 1. Lift the desert with the eye so we always stand the same height above the sand.
    // 2. Tilt it about the eye so its horizon lands at `horizonAt` in the pane, even though
    //    the camera looks down into the room. Horizontal movement still gives true parallax.
    tmp.d.copy(horizon).sub(camera.position).normalize()
    tmp.h.set(tmp.d.x, 0, tmp.d.z).normalize()
    tmp.q.setFromUnitVectors(tmp.h, tmp.d)
    tmp.m.makeTranslation(camera.position.x, camera.position.y, camera.position.z)
    tmp.m.multiply(tmp.t.makeRotationFromQuaternion(tmp.q))
    tmp.m.multiply(tmp.t.makeTranslation(-camera.position.x, -camera.position.y, -camera.position.z))
    tmp.m.multiply(tmp.t.makeTranslation(0, camera.position.y - OVERVIEW.position.y, 0))
    root.matrix.copy(tmp.m)
    root.matrixWorldNeedsUpdate = true

    // horizon line + haze band in screen space
    tmp.p.copy(horizon).project(camera)
    const hy = tmp.p.y * 0.5 + 0.5
    tmp.p.set(WINDOW.cx, WINDOW.top, WINDOW.z).project(camera)
    const top = tmp.p.y * 0.5 + 0.5
    tmp.p.set(WINDOW.cx, WINDOW.bottom, WINDOW.z).project(camera)
    const bottom = tmp.p.y * 0.5 + 0.5

    gl.getDrawingBufferSize(tmp.size)
    const u = material.uniforms
    u.uRes.value.copy(tmp.size)
    u.uTime.value = tod.time
    u.uHaze.value = tod.haze * (1 - tod.night * 0.85)
    u.uHorizon.value = hy
    u.uBand.value = Math.max(0.004, (top - bottom) * 0.09)
    u.uNight.value = tod.night
    ;(scene.fog as THREE.Fog).color.copy(dayFog).lerp(nightFog, tod.night)

    gl.setRenderTarget(fbo)
    gl.clear()
    gl.render(scene, camera)
    gl.setRenderTarget(null)
  })

  return (
    <>
      {createPortal(<Exterior rootRef={rootRef} />, scene)}
      <mesh position={[WINDOW.cx, WINDOW.cy, WINDOW.z]} material={material}>
        <planeGeometry args={[WINDOW.width, WINDOW.height]} />
      </mesh>
    </>
  )
}
