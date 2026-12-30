import * as THREE from 'three'
import { palette } from '@/lib/palette'

function canvasTex(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** Deterministic PRNG so the room looks identical on every visit. */
export function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

let floor: THREE.CanvasTexture | null = null
/** Warm wooden planks, drawn once. */
export function floorTexture() {
  if (floor) return floor
  const r = rng(7)
  floor = canvasTex(512, 512, (ctx) => {
    const rows = 8
    const h = 512 / rows
    for (let i = 0; i < rows; i++) {
      let x = -r() * 200
      while (x < 512) {
        const len = 180 + r() * 200
        const l = 52 + r() * 8
        ctx.fillStyle = `hsl(${26 + r() * 6}, ${38 + r() * 8}%, ${l}%)`
        ctx.fillRect(x, i * h, len, h)
        // grain
        ctx.globalAlpha = 0.08
        for (let g = 0; g < 6; g++) {
          ctx.fillStyle = r() > 0.5 ? '#5e3b27' : '#f3e9d2'
          ctx.fillRect(x, i * h + r() * h, len, 1 + r() * 1.5)
        }
        ctx.globalAlpha = 1
        // seam
        ctx.fillStyle = 'rgba(70,40,25,0.55)'
        ctx.fillRect(x, i * h, 2, h)
        x += len
      }
      ctx.fillStyle = 'rgba(70,40,25,0.5)'
      ctx.fillRect(0, i * h, 512, 2)
    }
  })
  floor.wrapS = floor.wrapT = THREE.RepeatWrapping
  floor.repeat.set(2, 2)
  return floor
}

let rug: THREE.CanvasTexture | null = null
/** A kilim-style rug: terracotta field, sand and teal diamonds. */
export function rugTexture() {
  if (rug) return rug
  rug = canvasTex(1024, 768, (ctx) => {
    const W = 1024
    const H = 768
    ctx.fillStyle = palette.terracotta
    ctx.fillRect(0, 0, W, H)
    // borders
    const band = (inset: number, w: number, color: string) => {
      ctx.strokeStyle = color
      ctx.lineWidth = w
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2)
    }
    band(18, 22, palette.parchment)
    band(44, 14, palette.nile)
    band(64, 6, palette.sand)
    // stepped triangles along border
    ctx.fillStyle = palette.nile
    for (let x = 90; x < W - 90; x += 48) {
      ctx.beginPath()
      ctx.moveTo(x, 80)
      ctx.lineTo(x + 24, 104)
      ctx.lineTo(x + 48, 80)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(x, H - 80)
      ctx.lineTo(x + 24, H - 104)
      ctx.lineTo(x + 48, H - 80)
      ctx.fill()
    }
    // central diamonds
    const diamond = (cx: number, cy: number, rx: number, ry: number, color: string) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(cx, cy - ry)
      ctx.lineTo(cx + rx, cy)
      ctx.lineTo(cx, cy + ry)
      ctx.lineTo(cx - rx, cy)
      ctx.closePath()
      ctx.fill()
    }
    for (const cx of [W * 0.3, W * 0.5, W * 0.7]) {
      diamond(cx, H / 2, 110, 190, palette.sand)
      diamond(cx, H / 2, 80, 140, palette.nile)
      diamond(cx, H / 2, 46, 80, palette.parchment)
      diamond(cx, H / 2, 18, 32, palette.terracotta)
    }
    // woven texture
    const r = rng(3)
    ctx.globalAlpha = 0.07
    for (let y = 0; y < H; y += 3) {
      ctx.fillStyle = r() > 0.5 ? '#000' : '#fff'
      ctx.fillRect(0, y, W, 1)
    }
    ctx.globalAlpha = 1
  })
  return rug
}

let plaster: THREE.CanvasTexture | null = null
/** Very subtle plaster mottling so walls aren't flat CG colour. */
export function plasterTexture() {
  if (plaster) return plaster
  const r = rng(11)
  plaster = canvasTex(256, 256, (ctx) => {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 900; i++) {
      const v = 238 + Math.floor(r() * 17)
      ctx.fillStyle = `rgba(${v},${v - 4},${v - 12},0.35)`
      const s = 4 + r() * 18
      ctx.beginPath()
      ctx.arc(r() * 256, r() * 256, s, 0, Math.PI * 2)
      ctx.fill()
    }
  })
  plaster.wrapS = plaster.wrapT = THREE.RepeatWrapping
  plaster.repeat.set(3, 2)
  return plaster
}
