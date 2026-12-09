import * as React from 'react'

import { interpolateLayout } from '@buffett/viz'
import type { SunburstLayout } from '@buffett/viz'

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2

const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Tweens every arc from the shown layout to `target` (instant if reduced motion). */
export const useAnimatedLayout = (target: SunburstLayout, durationMs = 450) => {
  const [layout, setLayout] = React.useState(target)
  const shown = React.useRef(target)

  React.useEffect(() => {
    const at = interpolateLayout(shown.current, target)
    const isInstant = prefersReducedMotion()
    const start = performance.now()
    let frame = 0
    const step = (now: number) => {
      const t = isInstant ? 1 : Math.min(1, (now - start) / durationMs)
      const next = at(easeInOutCubic(t))
      shown.current = next
      setLayout(next)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, durationMs])

  return layout
}
