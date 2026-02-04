/**
 * Tag Component
 *
 * Skill/category chip for displaying labels.
 * Theme-aware with glass styling.
 */

export interface TagProps {
  /** Tag text */
  label: string
  /** Variant style */
  variant?: 'default' | 'outline' | 'filled'
  /** Color */
  color?: 'gray' | 'primary' | 'success' | 'warning' | 'danger'
  /** Size */
  size?: 'sm' | 'md'
  /** Removable */
  removable?: boolean
  /** Remove callback */
  onRemove?: () => void
  /** Additional className */
  className?: string
}

const sizeClasses = {
  sm: 'px-1.5 py-0.5 text-xs',
  md: 'px-2 py-0.5 text-xs',
}

// Get color styles based on variant and color
function getColorStyles(variant: string, color: string): { bg: string; border?: string; text: string } {
  const baseColors: Record<string, { accent: string; accentLight: string }> = {
    gray: {
      accent: 'var(--color-text-muted)',
      accentLight: 'var(--color-surface-glass)',
    },
    primary: {
      accent: 'var(--color-accent)',
      accentLight: 'var(--color-surface-active)',
    },
    success: {
      accent: 'var(--color-success)',
      accentLight: 'rgba(74, 222, 128, 0.15)',
    },
    warning: {
      accent: 'var(--color-warning)',
      accentLight: 'rgba(251, 191, 36, 0.15)',
    },
    danger: {
      accent: 'var(--color-danger)',
      accentLight: 'rgba(248, 113, 113, 0.15)',
    },
  }

  const colors = baseColors[color] || baseColors.gray

  switch (variant) {
    case 'outline':
      return {
        bg: 'transparent',
        border: colors.accent,
        text: colors.accent,
      }
    case 'filled':
      return {
        bg: colors.accent,
        text: 'var(--color-text-inverse)',
      }
    default:
      return {
        bg: colors.accentLight,
        text: colors.accent,
      }
  }
}

export function Tag({
  label,
  variant = 'default',
  color = 'gray',
  size = 'sm',
  removable = false,
  onRemove,
  className = '',
}: TagProps) {
  const sizeClass = sizeClasses[size]
  const colorStyles = getColorStyles(variant, color)

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md font-medium ${sizeClass} ${className}`}
      style={{
        backgroundColor: colorStyles.bg,
        color: colorStyles.text,
        border: colorStyles.border ? `1px solid ${colorStyles.border}` : undefined,
      }}
    >
      {label}
      {removable && (
        <button
          onClick={onRemove}
          className="ml-0.5 hover:opacity-70 transition-opacity"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </span>
  )
}

/**
 * TagList - Renders multiple tags with optional max limit
 */
export interface TagListProps {
  tags: string[]
  max?: number
  variant?: TagProps['variant']
  color?: TagProps['color']
  size?: TagProps['size']
  className?: string
}

export function TagList({
  tags,
  max,
  variant = 'default',
  color = 'gray',
  size = 'sm',
  className = '',
}: TagListProps) {
  const displayTags = max ? tags.slice(0, max) : tags
  const remaining = max && tags.length > max ? tags.length - max : 0

  return (
    <div className={`flex flex-wrap gap-1 ${className}`}>
      {displayTags.map((tag, i) => (
        <Tag key={i} label={tag} variant={variant} color={color} size={size} />
      ))}
      {remaining > 0 && (
        <span
          className="text-xs px-1"
          style={{ color: 'var(--color-text-muted)' }}
        >
          +{remaining}
        </span>
      )}
    </div>
  )
}

export default Tag
