import type * as React from 'react'

import type { ArcView } from './buildSunburstView'

interface SunburstArcProps {
  arc: ArcView
  strokeWidth: number
  onActivate: (id: string) => void
  onHover: (id: string) => void
}

/** One ring segment: a keyboard-focusable button drawn as an SVG path. */
export const SunburstArc = ({
  arc,
  strokeWidth,
  onActivate,
  onHover,
}: SunburstArcProps) => {
  if (!arc.d) return null

  const handleKeyDown = (event: React.KeyboardEvent<SVGPathElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    onActivate(arc.id)
  }

  return (
    <path
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- an SVG arc can't be a <button>; tabIndex + Enter/Space make it one
      role="button"
      tabIndex={0}
      aria-label={arc.ariaLabel}
      d={arc.d}
      fill={arc.fill}
      opacity={arc.opacity}
      stroke="#FFFFFF"
      strokeWidth={strokeWidth}
      className="cursor-pointer transition-opacity duration-150 outline-none focus-visible:stroke-[#16181D] focus-visible:stroke-[3px]"
      onClick={() => onActivate(arc.id)}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => onHover(arc.id)}
      onFocus={() => onHover(arc.id)}
    />
  )
}
