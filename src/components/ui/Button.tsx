/**
 * Button Component
 *
 * Action button with theme-aware styling.
 * Glass effect with glow on hover.
 */

import { ReactNode } from 'react'

export interface ButtonProps {
  /** Button content */
  children: ReactNode
  /** Button variant */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  /** Size */
  size?: 'sm' | 'md' | 'lg'
  /** Full width */
  fullWidth?: boolean
  /** Disabled state */
  disabled?: boolean
  /** Loading state */
  loading?: boolean
  /** Icon on left */
  leftIcon?: ReactNode
  /** Icon on right */
  rightIcon?: ReactNode
  /** Click handler */
  onClick?: () => void
  /** Button type */
  type?: 'button' | 'submit' | 'reset'
  /** Additional className */
  className?: string
}

const sizeClasses = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-base',
}

// Variant styles using CSS variables
const variantStyles: Record<string, {
  bg: string
  bgHover: string
  color: string
  border?: string
  glow?: string
}> = {
  primary: {
    bg: 'var(--color-accent)',
    bgHover: 'var(--color-accent-hover)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-accent-glow)',
  },
  secondary: {
    bg: 'var(--color-surface-glass)',
    bgHover: 'var(--color-surface-hover)',
    color: 'var(--color-text-primary)',
    border: 'var(--color-surface-border)',
  },
  outline: {
    bg: 'transparent',
    bgHover: 'var(--color-surface-hover)',
    color: 'var(--color-text-primary)',
    border: 'var(--color-surface-border)',
  },
  ghost: {
    bg: 'transparent',
    bgHover: 'var(--color-surface-hover)',
    color: 'var(--color-text-secondary)',
  },
  danger: {
    bg: 'var(--color-danger)',
    bgHover: 'var(--color-danger)',
    color: 'var(--color-text-inverse)',
    glow: 'var(--color-danger-glow)',
  },
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  onClick,
  type = 'button',
  className = '',
}: ButtonProps) {
  const styles = variantStyles[variant]

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-2
        font-medium rounded-lg
        transition-normal
        disabled:cursor-not-allowed disabled:opacity-50
        ${sizeClasses[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      style={{
        backgroundColor: styles.bg,
        color: styles.color,
        border: styles.border ? `1px solid ${styles.border}` : 'none',
        backdropFilter: variant === 'secondary' ? 'var(--effect-blur)' : undefined,
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.backgroundColor = styles.bgHover
          if (styles.glow) {
            e.currentTarget.style.boxShadow = `0 0 20px ${styles.glow}`
          }
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = styles.bg
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      {loading ? (
        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  )
}

export default Button
