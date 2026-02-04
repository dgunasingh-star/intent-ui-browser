/**
 * Badge Component
 *
 * Status pill with theme-aware styling.
 * Supports glass effect and glow on dark themes.
 */

export interface BadgeProps {
  /** Badge text/value */
  value: string
  /** Variant for predefined colors */
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
  /** Size */
  size?: 'sm' | 'md'
  /** Custom color map for dynamic values */
  colorMap?: Record<string, { bg: string; text: string }>
  /** Show glow effect */
  glow?: boolean
  /** Additional className */
  className?: string
}

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
}

// Status-based color styles using CSS variables
const statusStyles: Record<string, { bg: string; color: string; glow?: string }> = {
  applied: {
    bg: 'var(--color-status-applied)',
    color: 'var(--color-text-inverse)',
  },
  screening: {
    bg: 'var(--color-status-screening)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-status-screening)',
  },
  interview: {
    bg: 'var(--color-status-interview)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-status-interview)',
  },
  offer: {
    bg: 'var(--color-status-offer)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-status-offer)',
  },
  hired: {
    bg: 'var(--color-status-hired)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-status-hired)',
  },
  rejected: {
    bg: 'var(--color-status-rejected)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-status-rejected)',
  },
  // Generic states
  active: {
    bg: 'var(--color-success)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-success-glow)',
  },
  inactive: {
    bg: 'var(--color-surface-solid)',
    color: 'var(--color-text-secondary)',
  },
  pending: {
    bg: 'var(--color-warning)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-warning-glow)',
  },
  completed: {
    bg: 'var(--color-success)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-success-glow)',
  },
  high: {
    bg: 'var(--color-danger)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-danger-glow)',
  },
  medium: {
    bg: 'var(--color-warning)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-warning-glow)',
  },
  low: {
    bg: 'var(--color-success)',
    color: 'var(--color-text-inverse)',
  },
}

// Variant styles
const variantStyles: Record<string, { bg: string; color: string; glow?: string }> = {
  default: {
    bg: 'var(--color-surface-solid)',
    color: 'var(--color-text-secondary)',
  },
  primary: {
    bg: 'var(--color-accent)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-accent-glow)',
  },
  success: {
    bg: 'var(--color-success)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-success-glow)',
  },
  warning: {
    bg: 'var(--color-warning)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-warning-glow)',
  },
  danger: {
    bg: 'var(--color-danger)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-danger-glow)',
  },
  info: {
    bg: 'var(--color-info)',
    color: 'var(--color-text-inverse)',
  },
}

export function Badge({
  value,
  variant,
  size = 'sm',
  colorMap,
  glow = false,
  className = '',
}: BadgeProps) {
  const normalizedValue = value.toLowerCase()
  const displayValue = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()

  // Determine styles
  let styles: { bg: string; color: string; glow?: string }

  if (variant) {
    styles = variantStyles[variant] || variantStyles.default
  } else if (colorMap && colorMap[normalizedValue]) {
    const colors = colorMap[normalizedValue]
    styles = { bg: colors.bg, color: colors.text }
  } else {
    styles = statusStyles[normalizedValue] || variantStyles.default
  }

  const showGlow = glow && styles.glow

  return (
    <span
      className={`
        inline-flex items-center rounded-full font-medium
        ${sizeClasses[size]}
        ${className}
      `}
      style={{
        backgroundColor: styles.bg,
        color: styles.color,
        boxShadow: showGlow ? `0 0 12px ${styles.glow}` : undefined,
      }}
    >
      {displayValue}
    </span>
  )
}

export default Badge
