/**
 * LineChart Component
 *
 * Generic line chart for trend visualization.
 * Pure SVG implementation - no external dependencies.
 * Theme-aware colors.
 *
 * Example: "Show application trends" → LineChart
 * Example: "How have hires changed over time?" → LineChart
 */

export interface LineChartData {
  x: string | number
  y: number
}

export interface LineChartProps {
  data: LineChartData[]
  xLabel?: string
  yLabel?: string
  showPoints?: boolean
  showArea?: boolean
  showGrid?: boolean
  height?: number
  lineColor?: string
  areaColor?: string
  className?: string
}

// Get computed CSS variable value
function getCSSVar(name: string, fallback: string): string {
  if (typeof window !== 'undefined') {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
  }
  return fallback
}

export function LineChart({
  data,
  xLabel,
  yLabel,
  showPoints = true,
  showArea = false,
  showGrid = true,
  height = 200,
  lineColor,
  areaColor,
  className = '',
}: LineChartProps) {
  // Use theme colors if not specified
  const themeLineColor = lineColor || 'var(--color-accent)'
  const themeAreaColor = areaColor || 'var(--color-accent-glow)'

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

  const padding = { top: 20, right: 20, bottom: 40, left: 50 }
  const width = 400
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom

  const maxY = Math.max(...data.map(d => d.y))
  const minY = Math.min(...data.map(d => d.y), 0)
  const yRange = maxY - minY || 1

  // Calculate points
  const points = data.map((d, i) => ({
    x: padding.left + (i / (data.length - 1 || 1)) * chartWidth,
    y: padding.top + chartHeight - ((d.y - minY) / yRange) * chartHeight,
    data: d,
  }))

  // Create line path
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')

  // Create area path
  const areaPath = showArea
    ? `${linePath} L ${points[points.length - 1].x} ${padding.top + chartHeight} L ${points[0].x} ${padding.top + chartHeight} Z`
    : ''

  // Y-axis labels (5 ticks)
  const yTicks = Array.from({ length: 5 }, (_, i) => {
    const value = minY + (yRange * (4 - i)) / 4
    return {
      value: Math.round(value),
      y: padding.top + (chartHeight * i) / 4,
    }
  })

  return (
    <div className={className}>
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
        {/* Grid lines */}
        {showGrid && (
          <g>
            {yTicks.map((tick, i) => (
              <line
                key={i}
                x1={padding.left}
                y1={tick.y}
                x2={width - padding.right}
                y2={tick.y}
                stroke="var(--color-surface-border)"
                strokeDasharray="4 4"
              />
            ))}
          </g>
        )}

        {/* Y-axis */}
        <line
          x1={padding.left}
          y1={padding.top}
          x2={padding.left}
          y2={padding.top + chartHeight}
          stroke="var(--color-surface-border)"
          strokeWidth={1}
        />

        {/* X-axis */}
        <line
          x1={padding.left}
          y1={padding.top + chartHeight}
          x2={width - padding.right}
          y2={padding.top + chartHeight}
          stroke="var(--color-surface-border)"
          strokeWidth={1}
        />

        {/* Y-axis labels */}
        {yTicks.map((tick, i) => (
          <text
            key={i}
            x={padding.left - 8}
            y={tick.y}
            textAnchor="end"
            dominantBaseline="middle"
            className="text-xs"
            style={{ fill: 'var(--color-text-muted)' }}
          >
            {tick.value}
          </text>
        ))}

        {/* X-axis labels */}
        {points.filter((_, i) => i % Math.ceil(points.length / 6) === 0 || i === points.length - 1).map((point, i) => (
          <text
            key={i}
            x={point.x}
            y={padding.top + chartHeight + 20}
            textAnchor="middle"
            className="text-xs"
            style={{ fill: 'var(--color-text-muted)' }}
          >
            {String(point.data.x).length > 6 ? String(point.data.x).slice(0, 6) : point.data.x}
          </text>
        ))}

        {/* Area fill */}
        {showArea && (
          <path
            d={areaPath}
            fill={themeAreaColor}
            className="transition-all duration-300"
          />
        )}

        {/* Line */}
        <path
          d={linePath}
          fill="none"
          stroke={themeLineColor}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-300"
        />

        {/* Points */}
        {showPoints && points.map((point, i) => (
          <g key={i}>
            <circle
              cx={point.x}
              cy={point.y}
              r={4}
              fill="var(--color-surface-solid)"
              stroke={themeLineColor}
              strokeWidth={2}
              className="transition-all duration-300"
            />
          </g>
        ))}

        {/* Axis labels */}
        {xLabel && (
          <text
            x={width / 2}
            y={height - 5}
            textAnchor="middle"
            className="text-xs"
            style={{ fill: 'var(--color-text-secondary)' }}
          >
            {xLabel}
          </text>
        )}
        {yLabel && (
          <text
            x={15}
            y={height / 2}
            textAnchor="middle"
            transform={`rotate(-90, 15, ${height / 2})`}
            className="text-xs"
            style={{ fill: 'var(--color-text-secondary)' }}
          >
            {yLabel}
          </text>
        )}
      </svg>
    </div>
  )
}

export default LineChart
