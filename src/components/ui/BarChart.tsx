/**
 * BarChart Component
 *
 * Generic bar chart for categorical data visualization.
 * Pure SVG implementation - no external dependencies.
 * Theme-aware colors.
 *
 * Example: "Show applications by source" → BarChart
 * Example: "Compare team performance" → BarChart
 */

export interface BarChartData {
  label: string
  value: number
  color?: string
}

export interface BarChartProps {
  data: BarChartData[]
  orientation?: 'vertical' | 'horizontal'
  showValues?: boolean
  showLabels?: boolean
  height?: number
  barColor?: string
  className?: string
}

// Theme-aware default colors - will use accent as primary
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

export function BarChart({
  data,
  orientation = 'vertical',
  showValues = true,
  showLabels = true,
  height = 200,
  barColor,
  className = '',
}: BarChartProps) {
  const defaultColors = getDefaultColors()

  if (data.length === 0) {
    return (
      <div
        className={`flex items-center justify-center ${className}`}
        style={{ height, color: 'var(--color-text-muted)' }}
      >
        No data available
      </div>
    )
  }

  const maxValue = Math.max(...data.map(d => d.value))
  const padding = 40
  const labelSpace = showLabels ? 60 : 10

  if (orientation === 'horizontal') {
    const barHeight = Math.min(40, (height - padding) / data.length - 8)
    const chartHeight = data.length * (barHeight + 8) + padding

    return (
      <div className={className}>
        <svg width="100%" height={chartHeight} className="overflow-visible">
          {data.map((item, index) => {
            const y = index * (barHeight + 8) + padding / 2
            const barWidth = maxValue > 0 ? (item.value / maxValue) * 70 : 0 // 70% max width
            const color = item.color || barColor || defaultColors[index % defaultColors.length]

            return (
              <g key={index}>
                {/* Label */}
                {showLabels && (
                  <text
                    x={labelSpace - 8}
                    y={y + barHeight / 2}
                    textAnchor="end"
                    dominantBaseline="middle"
                    className="text-xs"
                    style={{ fill: 'var(--color-text-secondary)' }}
                  >
                    {item.label.length > 10 ? item.label.slice(0, 10) + '...' : item.label}
                  </text>
                )}

                {/* Bar */}
                <rect
                  x={`${labelSpace}px`}
                  y={y}
                  width={`${barWidth}%`}
                  height={barHeight}
                  fill={color}
                  rx={4}
                  className="transition-all duration-300"
                />

                {/* Value */}
                {showValues && (
                  <text
                    x={`calc(${labelSpace}px + ${barWidth}% + 8px)`}
                    y={y + barHeight / 2}
                    dominantBaseline="middle"
                    className="text-xs font-medium"
                    style={{ fill: 'var(--color-text-primary)' }}
                  >
                    {item.value.toLocaleString()}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </div>
    )
  }

  // Vertical orientation
  const barWidthCalc = Math.min(60, (100 - padding) / data.length - 2)
  const chartWidth = data.length * (barWidthCalc + 8) + padding

  return (
    <div className={className}>
      <svg width="100%" height={height + labelSpace} viewBox={`0 0 ${chartWidth} ${height + labelSpace}`} className="overflow-visible">
        {/* Y-axis line */}
        <line
          x1={padding / 2}
          y1={10}
          x2={padding / 2}
          y2={height}
          stroke="var(--color-surface-border)"
          strokeWidth={1}
        />

        {/* X-axis line */}
        <line
          x1={padding / 2}
          y1={height}
          x2={chartWidth - padding / 2}
          y2={height}
          stroke="var(--color-surface-border)"
          strokeWidth={1}
        />

        {data.map((item, index) => {
          const x = padding / 2 + index * (barWidthCalc + 8) + 4
          const barH = maxValue > 0 ? (item.value / maxValue) * (height - 20) : 0
          const y = height - barH
          const color = item.color || barColor || defaultColors[index % defaultColors.length]

          return (
            <g key={index}>
              {/* Bar */}
              <rect
                x={x}
                y={y}
                width={barWidthCalc}
                height={barH}
                fill={color}
                rx={4}
                className="transition-all duration-300"
              />

              {/* Value on top */}
              {showValues && barH > 20 && (
                <text
                  x={x + barWidthCalc / 2}
                  y={y - 6}
                  textAnchor="middle"
                  className="text-xs font-medium"
                  style={{ fill: 'var(--color-text-primary)' }}
                >
                  {item.value.toLocaleString()}
                </text>
              )}

              {/* Label below */}
              {showLabels && (
                <text
                  x={x + barWidthCalc / 2}
                  y={height + 16}
                  textAnchor="middle"
                  className="text-xs"
                  style={{ fill: 'var(--color-text-secondary)' }}
                >
                  {item.label.length > 8 ? item.label.slice(0, 8) + '...' : item.label}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export default BarChart
