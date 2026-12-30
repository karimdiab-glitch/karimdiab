import * as THREE from 'three'
import { places } from '@/content'
import { rng } from '../shared/textures'
import { LAND, NILE, routePath } from '@/lib/mapArt'
import ui from '@content/ui.json'

const W = 1024
const H = 704
const INK = '#5A3B22'
const RED = '#A8322A'

function blob(ctx: CanvasRenderingContext2D, pts: [number, number][], r: () => number, jitter = 10) {
  ctx.beginPath()
  pts.forEach(([x, y], i) => {
    const jx = x * W + (r() - 0.5) * jitter
    const jy = y * H + (r() - 0.5) * jitter
    if (i === 0) ctx.moveTo(jx, jy)
    else ctx.lineTo(jx, jy)
  })
  ctx.closePath()
}

function draw(ctx: CanvasRenderingContext2D) {
  const r = rng(42)
  ctx.clearRect(0, 0, W, H)

  // torn, burnt silhouette: everything is drawn inside this clip
  ctx.save()
  ctx.beginPath()
  const edge: [number, number][] = []
  const n = 90
  for (let i = 0; i < n; i++) {
    const t = i / n
    const side = Math.floor(t * 4)
    const u = (t * 4) % 1
    const j = () => 8 + r() * 16
    if (side === 0) edge.push([u * W, j()])
    if (side === 1) edge.push([W - j(), u * H])
    if (side === 2) edge.push([W - u * W, H - j()])
    if (side === 3) edge.push([j(), H - u * H])
  }
  edge.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  ctx.clip()

  // parchment
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, W * 0.62)
  g.addColorStop(0, '#F6EBD3')
  g.addColorStop(0.7, '#EBD5AA')
  g.addColorStop(1, '#B8884F')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = `rgba(150, 100, 50, ${0.03 + r() * 0.05})`
    ctx.beginPath()
    ctx.arc(r() * W, r() * H, 10 + r() * 60, 0, Math.PI * 2)
    ctx.fill()
  }

  // land
  ctx.lineWidth = 3
  ctx.strokeStyle = INK
  ctx.fillStyle = 'rgba(214, 178, 120, 0.55)'
  for (const shape of LAND) {
    blob(ctx, shape, r)
    ctx.fill()
    ctx.stroke()
  }
  ctx.strokeStyle = '#3E6E78'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(NILE.from[0] * W, NILE.from[1] * H)
  ctx.bezierCurveTo(NILE.c1[0] * W, NILE.c1[1] * H, NILE.c2[0] * W, NILE.c2[1] * H, NILE.to[0] * W, NILE.to[1] * H)
  ctx.stroke()

  // waves
  ctx.strokeStyle = 'rgba(90, 59, 34, 0.45)'
  ctx.lineWidth = 2
  for (let i = 0; i < 16; i++) {
    const x = (0.3 + r() * 0.14) * W
    const y = (0.12 + r() * 0.78) * H
    ctx.beginPath()
    ctx.arc(x, y, 7, Math.PI * 1.1, Math.PI * 1.9)
    ctx.arc(x + 13, y, 7, Math.PI * 1.1, Math.PI * 1.9)
    ctx.stroke()
  }

  // sea serpent
  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.fillStyle = '#6E8F6A'
  const sx = 0.33 * W
  const sy = 0.74 * H
  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    ctx.arc(sx + i * 34, sy, 15 - i * 2, Math.PI, 0)
    ctx.fill()
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.ellipse(sx - 22, sy - 14, 15, 10, -0.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.arc(sx - 26, sy - 17, 2.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(sx + 125, sy)
  ctx.quadraticCurveTo(sx + 142, sy - 10, sx + 150, sy - 2)
  ctx.stroke()

  // compass rose
  const cx = 0.17 * W
  const cy = 0.82 * H
  ctx.save()
  ctx.translate(cx, cy)
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(0, 0, 46, 0, Math.PI * 2)
  ctx.stroke()
  for (let i = 0; i < 8; i++) {
    const L = i % 2 ? 34 : 62
    ctx.rotate(Math.PI / 4)
    ctx.fillStyle = i % 2 ? '#C9A46C' : i === 7 ? RED : INK
    ctx.beginPath()
    ctx.moveTo(0, -L)
    ctx.lineTo(8, 0)
    ctx.lineTo(0, 8)
    ctx.lineTo(-8, 0)
    ctx.closePath()
    ctx.fill()
  }
  ctx.fillStyle = INK
  ctx.font = '600 30px Caveat, cursive'
  ctx.textAlign = 'center'
  ctx.fillText(ui.map.north, 0, -70)
  ctx.restore()

  // the route: Cairo → Berlin → Boston
  ctx.strokeStyle = RED
  ctx.lineWidth = 4
  ctx.setLineDash([14, 11])
  ctx.lineCap = 'round'
  ctx.stroke(new Path2D(routePath(places.map((p) => [p.map.x, p.map.y] as const), W, H)))
  ctx.setLineDash([])

  // X marks + handwritten labels
  for (const p of places) {
    const x = p.map.x * W
    const y = p.map.y * H
    ctx.strokeStyle = RED
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(x - 13, y - 13)
    ctx.lineTo(x + 13, y + 13)
    ctx.moveTo(x + 13, y - 13)
    ctx.lineTo(x - 13, y + 13)
    ctx.stroke()
    ctx.fillStyle = INK
    ctx.font = '600 44px Caveat, cursive'
    ctx.textAlign = 'left'
    ctx.fillText(p.name, x + 20, y - 12)
    ctx.font = '500 28px Caveat, cursive'
    ctx.fillText(p.years, x + 22, y + 18)
  }

  // burnt rim
  ctx.restore()
  ctx.save()
  ctx.globalCompositeOperation = 'source-atop'
  ctx.lineJoin = 'round'
  for (const [w, a] of [
    [44, 0.12],
    [26, 0.25],
    [12, 0.55],
    [5, 0.8],
  ] as const) {
    ctx.strokeStyle = `rgba(70, 35, 12, ${a})`
    ctx.lineWidth = w
    ctx.beginPath()
    edge.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.closePath()
    ctx.stroke()
  }
  ctx.restore()
}

let tex: THREE.CanvasTexture | null = null

/** The pinned treasure map. Redrawn once the handwritten font has loaded. */
export function mapTexture() {
  if (tex) return tex
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  draw(ctx)
  tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const t = tex
  document.fonts?.load('600 44px Caveat').then(() => {
    draw(ctx)
    t.needsUpdate = true
  })
  return tex
}
