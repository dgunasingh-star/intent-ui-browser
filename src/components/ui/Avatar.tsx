/**
 * Avatar Component
 *
 * Displays user image or initials fallback.
 * Theme-aware with subtle glow on hover.
 */

export interface AvatarProps {
  /** Image URL */
  src?: string
  /** Name for initials fallback */
  name?: string
  /** Size variant */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Shape */
  shape?: 'circle' | 'rounded'
  /** Show name below avatar */
  showName?: boolean
  /** Show glow ring */
  glow?: boolean
  /** Additional className */
  className?: string
}

const sizeClasses = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
}

const shapeClasses = {
  circle: 'rounded-full',
  rounded: 'rounded-xl',
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function Avatar({
  src,
  name,
  size = 'md',
  shape = 'rounded',
  showName = false,
  glow = false,
  className = '',
}: AvatarProps) {
  const sizeClass = sizeClasses[size]
  const shapeClass = shapeClasses[shape]
  const initials = name ? getInitials(name) : '?'

  const avatarElement = src ? (
    <img
      src={src}
      alt={name || ''}
      className={`
        ${sizeClass} ${shapeClass} object-cover
        transition-normal
        ${className}
      `}
      style={{
        boxShadow: glow
          ? '0 0 20px var(--color-accent-glow), 0 0 0 2px var(--color-accent)'
          : 'var(--shadow-sm)',
      }}
      onError={(e) => {
        // Hide broken image
        (e.target as HTMLImageElement).style.display = 'none'
      }}
    />
  ) : (
    <div
      className={`
        ${sizeClass} ${shapeClass}
        flex items-center justify-center font-semibold
        transition-normal
        ${className}
      `}
      style={{
        backgroundColor: 'var(--color-accent)',
        color: 'var(--color-text-inverse)',
        boxShadow: glow
          ? '0 0 20px var(--color-accent-glow), 0 0 0 2px var(--color-accent)'
          : 'var(--shadow-sm)',
      }}
    >
      {initials}
    </div>
  )

  if (showName && name) {
    return (
      <div className="flex flex-col items-center gap-1">
        {avatarElement}
        <span
          className="text-xs font-medium truncate max-w-[80px]"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {name}
        </span>
      </div>
    )
  }

  return avatarElement
}

export default Avatar
