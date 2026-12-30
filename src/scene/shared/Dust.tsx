import { useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { tod } from '../timeOfDay'
import { rng } from './textures'

interface DustProps {
  count: number
  min: [number, number, number]
  max: [number, number, number]
  color: string
  size: number
  opacity: number
  wind?: [number, number, number]
  /** how much the motes fade at night (1 = vanish) */
  nightFade?: number
  seed?: number
}

/** GPU-animated floating motes. Positions wrap inside the box, so nothing is updated on the CPU. */
export function Dust({ count, min, max, color, size, opacity, wind = [0.05, 0, 0], nightFade = 0.8, seed = 1 }: DustProps) {
  const dpr = useThree((s) => s.viewport.dpr)
  const [geometry, material] = useMemo(() => {
    const r = rng(seed)
    const pos = new Float32Array(count * 3)
    const seeds = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = min[0] + r() * (max[0] - min[0])
      pos[i * 3 + 1] = min[1] + r() * (max[1] - min[1])
      pos[i * 3 + 2] = min[2] + r() * (max[2] - min[2])
      seeds[i] = r()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: size },
        uDpr: { value: dpr },
        uOpacity: { value: opacity },
        uColor: { value: new THREE.Color(color) },
        uWind: { value: new THREE.Vector3(...wind) },
        uMin: { value: new THREE.Vector3(...min) },
        uMax: { value: new THREE.Vector3(...max) },
      },
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime, uSize, uDpr;
        uniform vec3 uWind, uMin, uMax;
        varying float vTw;
        void main() {
          vec3 p = position + uWind * uTime * (0.6 + aSeed * 0.8);
          p += vec3(sin(uTime * 0.31 + aSeed * 6.3) * 0.25, sin(uTime * 0.47 + aSeed * 9.1) * 0.18, cos(uTime * 0.39 + aSeed * 4.2) * 0.25);
          vec3 s = uMax - uMin;
          p = uMin + mod(p - uMin, s);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uSize * uDpr * (0.5 + aSeed) / -mv.z;
          vTw = 0.5 + 0.5 * sin(uTime * (1.0 + aSeed * 2.0) + aSeed * 30.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        uniform vec3 uColor;
        varying float vTw;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d) * uOpacity * (0.4 + 0.6 * vTw);
          gl_FragColor = vec4(uColor * a, a);
        }`,
    })
    return [g, m]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useFrame(() => {
    material.uniforms.uTime.value = tod.time
    material.uniforms.uDpr.value = dpr
    material.uniforms.uOpacity.value = opacity * (1 - tod.night * nightFade)
  })

  return <points geometry={geometry} material={material} frustumCulled={false} />
}
