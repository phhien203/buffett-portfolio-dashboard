import type { ArcView, MarkerView } from './buildSunburstView'

interface SunburstLabelsProps {
  view: { groups: ArcView[]; leaves: ArcView[]; markers: MarkerView[] }
}

/** Text drawn over the arcs. Decorative: arcs carry the accessible names. */
export const SunburstLabels = ({ view }: SunburstLabelsProps) => (
  <g aria-hidden="true" className="pointer-events-none select-none">
    {view.groups.map(
      ({ id, label }) =>
        label && (
          <text
            key={id}
            x={label.x}
            y={label.y}
            transform={`rotate(${label.rotate} ${label.x} ${label.y})`}
            textAnchor="middle"
            dominantBaseline="middle"
            fill={label.color}
            fontSize={13}
            fontWeight={700}
          >
            {label.text}
          </text>
        ),
    )}
    {view.leaves.map(
      ({ id, label }) =>
        label && (
          <text
            key={id}
            x={label.x}
            y={label.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill={label.color}
            fontSize={11}
            fontWeight={600}
          >
            {label.text}
          </text>
        ),
    )}
    {view.markers.map((marker) => (
      <text
        key={marker.id}
        x={marker.x}
        y={marker.y}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={marker.color}
        fontSize={11}
        fontWeight={700}
      >
        {marker.symbol}
      </text>
    ))}
  </g>
)
