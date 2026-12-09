interface SparklineProps {
  values: number[]
  /** Dashed reference line (the 30 Sep value). */
  baseline: number
  color: string
  label: string
}

const WIDTH = 300
const HEIGHT = 60

export const Sparkline = ({
  values,
  baseline,
  color,
  label,
}: SparklineProps) => {
  const all = [...values, baseline]
  const low = Math.min(...all)
  const span = Math.max(...all) - low || 1
  const y = (v: number) => (55 - ((v - low) / span) * 50).toFixed(1)
  const step = WIDTH / Math.max(values.length - 1, 1)
  const points = values.map((v, i) => `${(i * step).toFixed(1)},${y(v)}`)

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
      className="mt-1 block h-10 w-full"
    >
      <line
        x1={0}
        x2={WIDTH}
        y1={y(baseline)}
        y2={y(baseline)}
        stroke="#8A8F98"
        strokeDasharray="4 4"
      />
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
