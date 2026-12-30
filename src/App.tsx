import { lazy, Suspense, useEffect } from 'react'
import { about } from '@/content'
import { useRoom } from '@/store/useRoom'
import { Panel } from '@/ui/Panel'
import { Hud } from '@/ui/Hud'
import { Loader } from '@/ui/Loader'
import { FirstVisitHint } from '@/ui/FirstVisitHint'
import { Goal } from '@/ui/Goal'

// three.js and friends load in their own chunk so the loader paints instantly
const Experience = lazy(() => import('@/scene/Experience'))

export default function App() {
  const setReducedMotion = useRoom((s) => s.setReducedMotion)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReducedMotion(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [setReducedMotion])

  return (
    <main className="fixed inset-0">
      <h1 className="sr-only">{about.name}</h1>
      <Suspense fallback={null}>
        <Experience />
      </Suspense>
      <Hud />
      <FirstVisitHint />
      <Panel />
      <Goal />
      <Loader />
    </main>
  )
}
