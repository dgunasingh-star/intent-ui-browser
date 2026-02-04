/**
 * PieChart Component
 *
 * Generic pie/donut chart for distribution visualization.
 * Pure SVG implementation - no external dependencies.
 * Theme-aware colors.
 *
 * Example: "Show distribution of candidates by status" → PieChart
 * Example: "What's the breakdown by source?" → PieChart
 */

export interface PieChartData {
  label: string
  value: number
  color?: string
}

export interface PieChartProps {
  data: PieChartData[]
  showLabels?: boolean
  showLegend?: boolean
  showValues?: boolean
  donut?: boolean
  size?: number
  className?: string
}

// Theme-aware default colors
const getDefaultColors = (): string[] => [
  'var(--color-accent)',
  'var(--color-info)',
  'var(--color-success)',
  'var(--color-warning)',
  'var(--color-danger)',
  'var(--color-status-screening)',
  'var(--color-status-interview)',
  'var(--color-status-offer)',
]

export function PieChart({
  data,
  showLabels = false,
  showLegend = true,
  showValues = true,
  donut = false,
  size = 200,
  className = '',
}: PieChartProps) {
  const defaultColors = getDefaultColors()

  if (data.length === 0) {
    return (
      <div
        className={`flex items-center justify-center ${className}`}
        style={{ height: size, color: 'var(--color-text-muted)' }}
      >
        No data available
      </div>
    )
  }

  const total = data.reduce((sum, d) => sum + d.value, 0)
  if (total === 0) {
    return (
      <div
        className={`flex items-center justify-center ${className}`}
        style={{ height: size, color: 'var(--color-text-muted)' }}
      >
        No data to display
      </div>
    )
  }

  const radius = size / 2 - 10
  const innerRadius = donut ? radius * 0.6 : 0
  const center = size / 2

  // Calculate slices
  let currentAngle = -90 // Start from top
  const slices = data.map((item, index) => {
    const percentage = item.value / total
    const angle = percentage * 360
    const startAngle = currentAngle
    const endAngle = currentAngle + angle
    currentAngle = endAngle

    const color = item.color || defaultColors[index % defaultColors.length]

    // Calculate path
    const startRad = (startAngle * Math.PI) / 180
    const endRad = (endAngle * Math.PI) / 180

    const x1 = center + radius * Math.cos(startRad)
    const y1 = center + radius * Math.sin(startRad)
    const x2 = center + radius * Math.cos(endRad)
    const y2 = center + radius * Math.sin(endRad)

    const x1Inner = center + innerRadius * Math.cos(startRad)
    const y1Inner = center + innerRadius * Math.sin(startRad)
    const x2Inner = center + innerRadius * Math.cos(endRad)
    const y2Inner = center + innerRadius * Math.sin(endRad)

    const largeArc = angle > 180 ? 1 : 0

    // Path for slice
    const path = donut
      ? `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} L ${x2Inner} ${y2Inner} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x1Inner} ${y1Inner} Z`
      : `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`

    // Label position (middle of arc, slightly outside)
    const midAngle = (startAngle + endAngle) / 2
    const midRad = (midAngle * Math.PI) / 180
    const labelRadius = radius * (donut ? 0.8 : 0.65)
    const labelX = center + labelRadius * Math.cos(midRad)
    const labelY = center + labelRadius * Math.sin(midRad)

    return {
      ...item,
      path,
      color,
      percentage,
      labelX,
      labelY,
    }
  })

  return (
    <div className={`flex items-center gap-6 ${className}`}>
      {/* Chart */}
      <svg width={size} height={size} className="flex-shrink-0">
        {slices.map((slice, i) => (
          <g key={i}>
            <path
              d={slice.path}
              fill={slice.color}
              stroke="var(--color-surface-glass)"
              strokeWidth={2}
              className="transition-all duration-300 hover:opacity-80"
            />

            {/* Label inside slice */}
            {showLabels && slice.percentage > 0.05 && (
              <text
                x={slice.labelX}
                y={slice.labelY}
                textAnchor="middle"
                dominantBaseline="middle"
                className="text-xs font-medium pointer-events-none"
                style={{
                  fill: 'var(--color-text-inverse)',
                  textShadow: '0 1px 2px rgba(0,0,0,0.5)',
                }}
              >
                {Math.round(slice.percentage * 100)}%
              </text>
            )}
          </g>
        ))}

        {/* Center label for donut */}
        {donut && (
          <text
            x={center}
            y={center}
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-2xl font-bold"
            style={{ fill: 'var(--color-text-primary)' }}
          >
            {total.toLocaleString()}
          </text>
        )}
      </svg>

      {/* Legend */}
      {showLegend && (
        <div className="flex flex-col gap-2">
          {slices.map((slice, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-sm flex-shrink-0"
                style={{ backgroundColor: slice.color }}
              />
              <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                {slice.label}
              </span>
              {showValues && (
                <span
                  className="text-sm ml-auto"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  {slice.value.toLocaleString()} ({Math.round(slice.percentage * 100)}%)
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default PieChart
