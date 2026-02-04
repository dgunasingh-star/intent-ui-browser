/**
 * EmptyState Component
 * Placeholder when no content is available.
 * Theme-aware styling.
 */

export interface EmptyStateProps {
  /** Icon (React node) */
  icon?: React.ReactNode
  /** Title message */
  title?: string
  /** Description text */
  description?: string
  /** Action button text */
  actionLabel?: string
  /** Action callback */
  onAction?: () => void
  /** Size variant */
  size?: 'sm' | 'md' | 'lg'
  /** Additional className */
  className?: string
}

const sizeClasses = {
  sm: {
    wrapper: 'py-6',
    icon: 'w-10 h-10',
    iconInner: 'w-5 h-5',
    title: 'text-sm',
    description: 'text-xs',
  },
  md: {
    wrapper: 'py-12',
    icon: 'w-16 h-16',
    iconInner: 'w-8 h-8',
    title: 'text-base',
    description: 'text-sm',
  },
  lg: {
    wrapper: 'py-16',
    icon: 'w-20 h-20',
    iconInner: 'w-10 h-10',
    title: 'text-lg',
    description: 'text-base',
  },
}

function DefaultIcon({ className }: { className: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
    </svg>
  )
}

export function EmptyState({
  icon,
  title = 'No items found',
  description,
  actionLabel,
  onAction,
  size = 'md',
  className = '',
}: EmptyStateProps) {
  const sizes = sizeClasses[size]

  return (
    <div className={`flex flex-col items-center justify-center text-center ${sizes.wrapper} ${className}`}>
      <div
        className={`${sizes.icon} mb-4 rounded-2xl flex items-center justify-center`}
        style={{ backgroundColor: 'var(--color-surface-solid)' }}
      >
        {icon || (
          <div style={{ color: 'var(--color-text-muted)' }}>
            <DefaultIcon className={sizes.iconInner} />
          </div>
        )}
      </div>

      {title && (
        <p
          className={`${sizes.title} font-medium`}
          style={{ color: 'var(--color-text-muted)' }}
        >
          {title}
        </p>
      )}

      {description && (
        <p
          className={`${sizes.description} mt-1 max-w-sm`}
          style={{ color: 'var(--color-text-muted)' }}
        >
          {description}
        </p>
      )}

      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-4 px-4 py-2 text-sm font-medium transition-colors"
          style={{ color: 'var(--color-accent)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '0.8'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '1'
          }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}

export default EmptyState
