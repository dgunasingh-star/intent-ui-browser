/**
 * StatCard Component
 *
 * Enhanced metric display with trend indicators.
 * Glass panel styling with glow effects.
 *
 * Example: "Show hiring metrics" → StatCards
 * Example: "Dashboard overview" → Grid of StatCards
 */

export interface StatCardProps {
  value: string | number
  label: string
  change?: {
    value: number
    period?: string
  }
  trend?: 'up' | 'down' | 'neutral'
  icon?: string
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'gray'
  size?: 'sm' | 'md' | 'lg'
  glow?: boolean
  className?: string
}

const sizeClasses = {
  sm: {
    padding: 'p-4',
    value: 'text-2xl',
    label: 'text-xs',
    icon: 'w-8 h-8 text-lg',
  },
  md: {
    padding: 'p-5',
    value: 'text-3xl',
    label: 'text-sm',
    icon: 'w-10 h-10 text-xl',
  },
  lg: {
    padding: 'p-6',
    value: 'text-4xl',
    label: 'text-base',
    icon: 'w-12 h-12 text-2xl',
  },
}

// Color styles using CSS variables
function getColorStyles(color: string): { bg: string; accent: string; glow?: string } {
  switch (color) {
    case 'primary':
      return {
        bg: 'var(--color-surface-active)',
        accent: 'var(--color-accent)',
        glow: 'var(--color-accent-glow)',
      }
    case 'success':
      return {
        bg: 'rgba(74, 222, 128, 0.15)',
        accent: 'var(--color-success)',
        glow: 'var(--color-success-glow)',
      }
    case 'warning':
      return {
        bg: 'rgba(251, 191, 36, 0.15)',
        accent: 'var(--color-warning)',
        glow: 'var(--color-warning-glow)',
      }
    case 'danger':
      return {
        bg: 'rgba(248, 113, 113, 0.15)',
        accent: 'var(--color-danger)',
        glow: 'var(--color-danger-glow)',
      }
    default:
      return {
        bg: 'var(--color-surface-glass)',
        accent: 'var(--color-text-muted)',
      }
  }
}

export function StatCard({
  value,
  label,
  change,
  trend,
  icon,
  color = 'primary',
  size = 'md',
  glow = false,
  className = '',
}: StatCardProps) {
  const colors = getColorStyles(color)
  const sizes = sizeClasses[size]

  // Auto-detect trend from change value if not specified
  const effectiveTrend = trend || (change ? (change.value > 0 ? 'up' : change.value < 0 ? 'down' : 'neutral') : undefined)

  const trendColor = effectiveTrend === 'up'
    ? 'var(--color-success)'
    : effectiveTrend === 'down'
    ? 'var(--color-danger)'
    : 'var(--color-text-muted)'

  const trendIcon = effectiveTrend === 'up' ? '↑' : effectiveTrend === 'down' ? '↓' : '→'

  return (
    <div
      className={`glass-panel ${sizes.padding} ${className}`}
      style={{
        boxShadow: glow && colors.glow ? `0 0 30px ${colors.glow}` : undefined,
      }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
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

          {change && (
            <div
              className="flex items-center gap-1 mt-2"
              style={{ color: trendColor }}
            >
              <span className="text-sm font-medium">
                {trendIcon} {change.value > 0 ? '+' : ''}{change.value}%
              </span>
              {change.period && (
                <span
                  className="text-xs"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  {change.period}
                </span>
              )}
            </div>
          )}
        </div>

        {icon && (
          <div
            className={`${sizes.icon} rounded-xl flex items-center justify-center flex-shrink-0`}
            style={{
              backgroundColor: colors.bg,
              color: colors.accent,
            }}
          >
            <span>{icon}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default StatCard
