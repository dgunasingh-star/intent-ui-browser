/**
 * ProgressBar Component
 *
 * Visual score/progress indicator.
 * Theme-aware with gradient fills.
 */

export interface ProgressBarProps {
  /** Current value */
  value: number
  /** Maximum value */
  max?: number
  /** Show value label */
  showValue?: boolean
  /** Value label position */
  labelPosition?: 'right' | 'inside' | 'top'
  /** Use color scale (red->yellow->green based on percentage) */
  colorScale?: boolean
  /** Fixed color */
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'gray'
  /** Size */
  size?: 'sm' | 'md' | 'lg'
  /** Label text */
  label?: string
  /** Show glow effect */
  glow?: boolean
  /** Additional className */
  className?: string
}

const sizeClasses = {
  sm: 'h-1',
  md: 'h-1.5',
  lg: 'h-2',
}

// Color styles using CSS variables
function getColorStyle(color: string): { bg: string; glow?: string } {
  switch (color) {
    case 'primary':
      return { bg: 'var(--color-accent)', glow: 'var(--color-accent-glow)' }
    case 'success':
      return { bg: 'var(--color-success)', glow: 'var(--color-success-glow)' }
    case 'warning':
      return { bg: 'var(--color-warning)', glow: 'var(--color-warning-glow)' }
    case 'danger':
      return { bg: 'var(--color-danger)', glow: 'var(--color-danger-glow)' }
    default:
      return { bg: 'var(--color-text-muted)' }
  }
}

function getScaleColorStyle(percentage: number): { bg: string; glow?: string } {
  if (percentage >= 90) return { bg: 'var(--color-success)', glow: 'var(--color-success-glow)' }
  if (percentage >= 80) return { bg: 'var(--color-info)' }
  if (percentage >= 70) return { bg: 'var(--color-warning)', glow: 'var(--color-warning-glow)' }
  if (percentage >= 50) return { bg: 'var(--color-accent)' }
  return { bg: 'var(--color-danger)', glow: 'var(--color-danger-glow)' }
}

export function ProgressBar({
  value,
  max = 100,
  showValue = false,
  labelPosition = 'right',
  colorScale = false,
  color = 'primary',
  size = 'md',
  label,
  glow = false,
  className = '',
}: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100))
  const colorStyle = colorScale ? getScaleColorStyle(percentage) : getColorStyle(color)
  const sizeClass = sizeClasses[size]
  const showGlow = glow && colorStyle.glow

  const bar = (
    <div
      className={`flex-1 ${sizeClass} rounded-full overflow-hidden`}
      style={{ backgroundColor: 'var(--color-surface-solid)' }}
    >
      <div
        className="h-full rounded-full transition-all duration-300"
        style={{
          width: `${percentage}%`,
          backgroundColor: colorStyle.bg,
          boxShadow: showGlow ? `0 0 8px ${colorStyle.glow}` : undefined,
        }}
      />
    </div>
  )

  if (label || (showValue && labelPosition === 'top')) {
    return (
      <div className={`w-full ${className}`}>
        <div className="flex justify-between items-center mb-1">
          {label && (
            <span
              className="text-xs"
              style={{ color: 'var(--color-text-muted)' }}
            >
              {label}
            </span>
          )}
          {showValue && labelPosition === 'top' && (
            <span
              className="text-xs font-medium"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {value}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {bar}
          {showValue && labelPosition === 'right' && (
            <span
              className="text-xs font-medium w-8"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {value}
            </span>
          )}
        </div>
      </div>
    )
  }

  if (showValue && labelPosition === 'right') {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        {bar}
        <span
          className="text-xs font-medium w-8"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {value}
        </span>
      </div>
    )
  }

  return <div className={className}>{bar}</div>
}

/**
 * ProgressBarLabeled - ProgressBar with label in a consistent layout
 */
export interface ProgressBarLabeledProps extends ProgressBarProps {
  label: string
  labelWidth?: string
}

export function ProgressBarLabeled({
  label,
  labelWidth = 'w-20',
  ...props
}: ProgressBarLabeledProps) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`text-xs ${labelWidth}`}
        style={{ color: 'var(--color-text-muted)' }}
      >
        {label}
      </span>
      <ProgressBar {...props} showValue labelPosition="right" />
    </div>
  )
}

export default ProgressBar
