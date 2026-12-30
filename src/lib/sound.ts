import { useRoom } from '@/store/useRoom'

/**
 * Every sound is synthesised with WebAudio: zero bytes of audio assets.
 * Off by default; the HUD speaker toggles it (remembered in localStorage).
 */
let ctx: AudioContext | null = null
let master: GainNode
let noise: AudioBuffer
let ambient: { stop: () => void } | null = null

function audio() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.7
    master.connect(ctx.destination)
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
}

function burst(t: number, { type = 'highpass' as BiquadFilterType, freq = 2000, q = 0.7, peak = 0.5, attack = 0.002, decay = 0.05 } = {}) {
  const c = audio()
  const src = c.createBufferSource()
  src.buffer = noise
  const f = c.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  const g = c.createGain()
  env(g, t, peak, attack, decay)
  src.connect(f).connect(g).connect(master)
  src.start(t, Math.random())
  src.stop(t + attack + decay + 0.05)
  return f
}

function tone(t: number, from: number, to: number, dur: number, peak: number, type: OscillatorType = 'sine') {
  const c = audio()
  const o = c.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(from, t)
  o.frequency.exponentialRampToValueAtTime(to, t + dur)
  const g = c.createGain()
  env(g, t, peak, 0.004, dur)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + dur + 0.05)
}

export type Sfx = 'shutter' | 'page' | 'kick' | 'switch' | 'goal' | 'whoosh' | 'tap'

export function sfx(name: Sfx) {
  if (!useRoom.getState().sound) return
  const c = audio()
  const t = c.currentTime + 0.01
  switch (name) {
    case 'shutter':
      burst(t, { freq: 3000, peak: 0.6, decay: 0.03 })
      tone(t, 180, 90, 0.06, 0.25)
      burst(t + 0.085, { freq: 2400, peak: 0.45, decay: 0.04 })
      break
    case 'page': {
      const f = burst(t, { type: 'bandpass', freq: 700, q: 0.8, peak: 0.35, attack: 0.09, decay: 0.28 })
      f.frequency.exponentialRampToValueAtTime(2600, t + 0.3)
      break
    }
    case 'kick':
      tone(t, 160, 48, 0.14, 0.7)
      burst(t, { freq: 1500, peak: 0.25, decay: 0.02 })
      break
    case 'switch':
      burst(t, { freq: 4000, peak: 0.35, decay: 0.012 })
      tone(t, 2200, 1800, 0.02, 0.08, 'square')
      break
    case 'tap':
      tone(t, 900, 700, 0.04, 0.08, 'triangle')
      break
    case 'whoosh': {
      const f = burst(t, { type: 'lowpass', freq: 300, q: 0.5, peak: 0.12, attack: 0.35, decay: 0.6 })
      f.frequency.exponentialRampToValueAtTime(1400, t + 0.5)
      break
    }
    case 'goal': {
      const f = burst(t, { type: 'bandpass', freq: 800, q: 0.6, peak: 0.5, attack: 0.5, decay: 1.6 })
      f.frequency.linearRampToValueAtTime(1100, t + 1)
      ;[0, 0.18, 0.36].forEach((d) => tone(t + d, 2900, 2600, 0.14, 0.06, 'square'))
      break
    }
  }
}

/** Soft desert wind + a low warm pad. */
function startAmbient() {
  const c = audio()
  const t = c.currentTime
  const out = c.createGain()
  out.gain.setValueAtTime(0.0001, t)
  out.gain.exponentialRampToValueAtTime(1, t + 2.5)
  out.connect(master)

  const wind = c.createBufferSource()
  wind.buffer = noise
  wind.loop = true
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 380
  const wg = c.createGain()
  wg.gain.value = 0.05
  const lfo = c.createOscillator()
  lfo.frequency.value = 0.07
  const lfoAmt = c.createGain()
  lfoAmt.gain.value = 0.03
  lfo.connect(lfoAmt).connect(wg.gain)
  const lfo2 = c.createOscillator()
  lfo2.frequency.value = 0.05
  const lfo2Amt = c.createGain()
  lfo2Amt.gain.value = 180
  lfo2.connect(lfo2Amt).connect(lp.frequency)
  wind.connect(lp).connect(wg).connect(out)

  const pad = [110, 164.81, 220].map((f, i) => {
    const o = c.createOscillator()
    o.type = 'sine'
    o.frequency.value = f
    o.detune.value = (i - 1) * 4
    const g = c.createGain()
    g.gain.value = 0.012
    o.connect(g).connect(out)
    return o
  })
  ;[wind, lfo, lfo2, ...pad].forEach((n) => n.start())

  return {
    stop() {
      const n = c.currentTime
      out.gain.cancelScheduledValues(n)
      out.gain.setValueAtTime(out.gain.value, n)
      out.gain.exponentialRampToValueAtTime(0.0001, n + 0.8)
      ;[wind, lfo, lfo2, ...pad].forEach((s) => s.stop(n + 0.9))
    },
  }
}

/** Keep the ambient bed in sync with the sound toggle. Call once at startup. */
export function initSound() {
  const sync = (on: boolean) => {
    if (on && !ambient) ambient = startAmbient()
    if (!on && ambient) {
      ambient.stop()
      ambient = null
    }
  }
  useRoom.subscribe((s, prev) => {
    if (s.sound !== prev.sound) sync(s.sound)
  })
  // browsers need a gesture before audio can start
  if (useRoom.getState().sound) {
    const kick = () => {
      if (useRoom.getState().sound) sync(true)
      window.removeEventListener('pointerdown', kick)
      window.removeEventListener('keydown', kick)
    }
    window.addEventListener('pointerdown', kick)
    window.addEventListener('keydown', kick)
  }
}
