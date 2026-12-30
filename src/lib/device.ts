/** Rough capability tiers, decided once at boot. Phase 4 refines the mobile path. */
const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
const small = typeof window !== 'undefined' && Math.min(window.innerWidth, window.innerHeight) < 700

export const isMobile = coarse && small
export const quality = isMobile ? 'low' : 'high'
export const maxDpr = isMobile ? 1.5 : 2
