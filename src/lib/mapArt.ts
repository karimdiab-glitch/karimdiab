/** Shared artwork for the treasure map: used by the 3D wall texture and the fullscreen SVG. Coordinates are 0..1. */
export const LAND: [number, number][][] = [
  // north america
  [[0.02, 0.12], [0.22, 0.08], [0.3, 0.2], [0.26, 0.33], [0.22, 0.42], [0.18, 0.5], [0.13, 0.62], [0.1, 0.78], [0.04, 0.7], [0.02, 0.5]],
  // europe
  [[0.5, 0.1], [0.62, 0.06], [0.75, 0.1], [0.84, 0.16], [0.8, 0.3], [0.72, 0.38], [0.66, 0.44], [0.58, 0.42], [0.52, 0.47], [0.48, 0.36], [0.53, 0.26]],
  // africa
  [[0.48, 0.56], [0.6, 0.53], [0.7, 0.56], [0.84, 0.6], [0.88, 0.7], [0.82, 0.86], [0.7, 0.98], [0.58, 0.96], [0.5, 0.8], [0.46, 0.66]],
]

/** The Nile, more or less. */
export const NILE = { from: [0.79, 0.62], c1: [0.8, 0.75], c2: [0.76, 0.82], to: [0.78, 0.97] } as const

type P = readonly [number, number]

/** Route through the stops in order (Cairo → Berlin → Boston) as an SVG path in a W×H box. */
export function routePath(stops: P[], W: number, H: number) {
  const [c, b, bo] = stops.map(([x, y]) => [x * W, y * H] as const)
  const k = W / 1024
  return `M ${c[0]} ${c[1]} C ${c[0] + 40 * k} ${c[1] - 150 * k}, ${b[0] + 120 * k} ${b[1] + 80 * k}, ${b[0]} ${b[1]} C ${b[0] - 120 * k} ${b[1] - 120 * k}, ${bo[0] + 220 * k} ${bo[1] - 160 * k}, ${bo[0]} ${bo[1]}`
}

/** Deterministic jitter so the drawing looks hand-made but identical every visit. */
export function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** Torn-paper outline as a list of points in a W×H box. */
export function tornEdge(W: number, H: number, seed = 42, n = 90, depth = [8, 24]) {
  const r = seeded(seed)
  const pts: [number, number][] = []
  for (let i = 0; i < n; i++) {
    const t = i / n
    const side = Math.floor(t * 4)
    const u = (t * 4) % 1
    const j = depth[0] + r() * (depth[1] - depth[0])
    if (side === 0) pts.push([u * W, j])
    if (side === 1) pts.push([W - j, u * H])
    if (side === 2) pts.push([W - u * W, H - j])
    if (side === 3) pts.push([j, H - u * H])
  }
  return pts
}
