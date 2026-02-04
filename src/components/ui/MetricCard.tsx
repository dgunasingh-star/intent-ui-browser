/**
 * MetricCard Component
 *
 * Single stat display with glass styling.
 * Theme-aware: value + label + optional trend.
 */

export interface MetricCardProps {
  /** Main value */
  value: string | number
  /** Label describing the metric */
  label: string
  /** Trend value (e.g., "+12.5%") */
  trend?: string
  /** Trend direction for coloring */
  trendDirection?: 'up' | 'down' | 'neutral'
  /** Icon (React node) */
  icon?: React.ReactNode
  /** Size variant */
  size?: 'sm' | 'md' | 'lg'
  /** Additional className */
  className?: string
}

const sizeClasses = {
  sm: {
    wrapper: 'p-3',
    value: 'text-xl',
    label: 'text-xs',
    trend: 'text-xs',
  },
  md: {
    wrapper: 'p-4',
    value: 'text-2xl',
    label: 'text-sm',
    trend: 'text-xs',
  },
  lg: {
    wrapper: 'p-5',
    value: 'text-3xl',
    label: 'text-sm',
    trend: 'text-sm',
  },
}

function getTrendColor(direction: string): string {
  switch (direction) {
    case 'up':
      return 'var(--color-success)'
    case 'down':
      return 'var(--color-danger)'
    default:
      return 'var(--color-text-muted)'
  }
}

export function MetricCard({
  value,
  label,
  trend,
  trendDirection = 'neutral',
  icon,
  size = 'md',
  className = '',
}: MetricCardProps) {
  const sizes = sizeClasses[size]

  // Auto-detect trend direction from value if not specified
  const autoDirection = trend
    ? trend.startsWith('+') ? 'up'
      : trend.startsWith('-') ? 'down'
      : 'neutral'
    : 'neutral'

  const finalDirection = trendDirection !== 'neutral' ? trendDirection : autoDirection
  const trendColor = getTrendColor(finalDirection)

  return (
    <div
      className={`glass-panel ${sizes.wrapper} ${className}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p
            className={`${sizes.label} mb-1`}
            style={{ color: 'var(--color-text-muted)' }}
          >
            {label}
          </p>
          <p
            className={`${sizes.value} font-bold`}
            style={{ color: 'var(--color-text-primary)' }}
          >
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          {trend && (
            <p
              className={`${sizes.trend} mt-1`}
              style={{ color: trendColor }}
            >
              {trend}
            </p>
          )}
        </div>
        {icon && (
          <div style={{ color: 'var(--color-text-muted)' }}>
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}

export default MetricCard
