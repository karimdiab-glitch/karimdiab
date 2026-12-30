import type { SVGProps } from 'react'
import type { ObjectId } from '@/store/useRoom'

const base = (p: SVGProps<SVGSVGElement>) => ({ width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, ...p })

export const Icon = {
  map: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" />
      <path d="M9 4v14M15 6v14" />
      <path d="M11 10l2 2m0-2l-2 2" stroke="#C8643B" />
    </svg>
  ),
  ball: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8.5l3 2.2-1.2 3.6h-3.6L9 10.7z" fill="currentColor" />
      <path d="M12 3v5.5M15 10.7l5.5-1.8M13.8 14.3l3.4 4.6M10.2 14.3l-3.4 4.6M9 10.7L3.5 8.9" />
    </svg>
  ),
  globe: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <circle cx="12" cy="10" r="6.5" />
      <path d="M5.5 10h13M12 3.5c2 2 2 11 0 13M12 3.5c-2 2-2 11 0 13" />
      <path d="M6 16.5a8 8 0 0012 0M12 18.5V21M8.5 21h7" />
    </svg>
  ),
  boots: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M7 3h6v9l5 2a2.5 2.5 0 012 2.5V19H5V5a2 2 0 012-2z" />
      <path d="M5 19v2h15v-2M9 7h4M9 10h4" />
    </svg>
  ),
  pennant: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M4 3v18" />
      <path d="M4 5l16 5-16 5z" />
      <path d="M8 8.5v3" />
    </svg>
  ),
  diary: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M5 4a1 1 0 011-1h12v18H6a1 1 0 01-1-1z" />
      <path d="M9 3v18M16 3v18" />
      <path d="M11.5 8h3" />
    </svg>
  ),
  laptop: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <rect x="4" y="5" width="16" height="11" rx="1.5" />
      <path d="M2 19h20M8 9l3 2 5-3" />
    </svg>
  ),
  lamp: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M8 3h8l3 7H5z" />
      <path d="M12 10v8M8 21h8M12 18v3" />
    </svg>
  ),
  sun: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  ),
  moon: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M20 14.5A8 8 0 119.5 4a6.5 6.5 0 0010.5 10.5z" />
    </svg>
  ),
  soundOn: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" />
    </svg>
  ),
  soundOff: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      <path d="M17 9.5l5 5m0-5l-5 5" />
    </svg>
  ),
} satisfies Record<string, (p: SVGProps<SVGSVGElement>) => React.ReactElement>

export const OBJECT_ICON: Record<Exclude<ObjectId, 'lamp'>, keyof typeof Icon> = {
  map: 'map',
  ball: 'ball',
  globe: 'globe',
  boots: 'boots',
  pennant: 'pennant',
  diary: 'diary',
  laptop: 'laptop',
}
