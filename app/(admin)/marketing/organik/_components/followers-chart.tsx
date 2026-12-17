import { formatNumber } from "@/lib/format"

/**
 * Minimal line chart (inline SVG, theme tokens only) for the followers history. No chart library:
 * the prototype only needs one series.
 */
export function FollowersChart({ points }: { points: { label: string; value: number }[] }) {
  const width = 640
  const height = 180
  const pad = { top: 12, right: 16, bottom: 24, left: 52 }
  const values = points.map((p) => p.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const x = (i: number) => pad.left + (i * (width - pad.left - pad.right)) / Math.max(1, points.length - 1)
  const y = (v: number) => pad.top + (1 - (v - min) / span) * (height - pad.top - pad.bottom)
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ")
  const ticks = [min, min + span / 2, max]

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Grafik followers dari ${formatNumber(values[0])} ke ${formatNumber(values[values.length - 1])}`}
      className="h-48 w-full"
    >
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeDasharray="3 3" />
          <text x={pad.left - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--muted-foreground)">
            {formatNumber(Math.round(t))}
          </text>
        </g>
      ))}
      <path d={path} fill="none" stroke="var(--chart-1)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <circle key={p.label} cx={x(i)} cy={y(p.value)} r="3.5" fill="var(--card)" stroke="var(--chart-1)" strokeWidth="2">
          <title>{`${p.label}: ${formatNumber(p.value)}`}</title>
        </circle>
      ))}
      <text x={pad.left} y={height - 6} fontSize="11" fill="var(--muted-foreground)">
        {points[0].label}
      </text>
      <text x={width - pad.right} y={height - 6} textAnchor="end" fontSize="11" fill="var(--muted-foreground)">
        {points[points.length - 1].label}
      </text>
    </svg>
  )
}
