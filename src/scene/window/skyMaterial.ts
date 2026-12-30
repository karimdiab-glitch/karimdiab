import * as THREE from 'three'

const c = (hex: string) => new THREE.Color(hex) // hex is sRGB, Color stores linear

/**
 * Sunset sky dome: golden horizon → terracotta → dusky Nile teal, a sun disc
 * with halo, and (at night) a moon plus a hashed star field. Rendered from inside.
 */
export function createSkyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(0, 0.05, -1) },
      uMoonDir: { value: new THREE.Vector3(0.1, 0.08, -1).normalize() },
      uNight: { value: 0 },
      uTime: { value: 0 },
      cHorizon: { value: c('#FFD08A') },
      cLow: { value: c('#F4A867') },
      cMid: { value: c('#E08A62') },
      cHigh: { value: c('#5F6E78') },
      cZenith: { value: c('#1F4E5A') },
      cSun: { value: c('#FFE2A8') },
      nHorizon: { value: c('#1F4E5A') },
      nMid: { value: c('#16303F') },
      nZenith: { value: c('#0A1220') },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir, uMoonDir;
      uniform float uNight, uTime;
      uniform vec3 cHorizon, cLow, cMid, cHigh, cZenith, cSun, nHorizon, nMid, nZenith;
      varying vec3 vDir;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

      void main() {
        vec3 d = normalize(vDir);
        float e = d.y;
        float t = clamp(e / 0.12, 0.0, 1.0);

        // --- golden hour
        vec3 day = mix(cHorizon, cLow, smoothstep(0.0, 0.22, t));
        day = mix(day, cMid, smoothstep(0.18, 0.6, t));
        day = mix(day, cHigh, smoothstep(0.55, 1.0, t));
        day = mix(day, cZenith, smoothstep(0.12, 0.55, e));
        float sd = max(dot(d, uSunDir), 0.0);
        day += cSun * (pow(sd, 24.0) * 0.55 + pow(sd, 260.0) * 1.1);
        day += cSun * smoothstep(0.99989, 0.99993, sd) * 7.0;

        // --- night
        vec3 night = mix(nHorizon * 0.55, nMid, smoothstep(0.0, 0.08, e));
        night = mix(night, nZenith, smoothstep(0.06, 0.45, e));
        vec2 sc = vec2(atan(d.z, d.x), asin(clamp(d.y, -1.0, 1.0))) * 170.0;
        vec2 id = floor(sc);
        vec2 fr = fract(sc) - 0.5;
        float h = hash(id);
        vec2 off = vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5;
        float star = smoothstep(0.17, 0.0, length(fr - off * 0.6)) * step(0.945, h);
        float tw = 0.55 + 0.45 * sin(uTime * (0.8 + h * 3.0) + h * 40.0);
        night += vec3(1.0, 0.94, 0.82) * star * tw * (1.2 + h * 2.0) * smoothstep(0.004, 0.04, e);
        float md = max(dot(d, uMoonDir), 0.0);
        night += vec3(0.92, 0.95, 1.0) * (smoothstep(0.99989, 0.99993, md) * 2.4 + pow(md, 300.0) * 0.12);

        vec3 col = mix(day, night, uNight);
        // under the horizon: haze colour (mostly hidden behind dunes)
        col = mix(col, mix(cHorizon, nHorizon * 0.55, uNight), smoothstep(0.0, -0.03, e));
        gl_FragColor = vec4(col, 1.0);
      }`,
  })
}
