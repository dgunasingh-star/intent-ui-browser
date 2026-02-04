/**
 * Modal Component
 *
 * Overlay dialog with glass panel styling.
 * Theme-aware with backdrop blur.
 */

import { ReactNode, useEffect, useCallback } from 'react'
import clsx from 'clsx'

type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'

export interface ModalProps {
  /** Whether the modal is open */
  open: boolean
  /** Callback when modal should close */
  onClose: () => void
  /** Modal size preset */
  size?: ModalSize
  /** Whether the modal can be closed */
  closable?: boolean
  /** Whether clicking backdrop closes the modal */
  backdrop?: boolean
  /** Additional CSS classes for the modal content */
  className?: string
  /** Modal content */
  children?: ReactNode
}

const sizeClasses: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-[90vw] max-h-[90vh]',
}

/**
 * Modal - Overlay dialog component with glass styling
 */
export function Modal({
  open,
  onClose,
  size = 'md',
  closable = true,
  backdrop = true,
  className,
  children,
}: ModalProps) {
  // Handle escape key
  const handleEscape = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape' && closable) {
        onClose()
      }
    },
    [closable, onClose]
  )

  useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [open, handleEscape])

  if (!open) return null

  const handleBackdropClick = () => {
    if (backdrop && closable) {
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className={clsx(
          'absolute inset-0 transition-opacity duration-300',
          open ? 'opacity-100' : 'opacity-0'
        )}
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'var(--effect-blur)',
          WebkitBackdropFilter: 'var(--effect-blur)',
        }}
        onClick={handleBackdropClick}
      />

      {/* Modal content */}
      <div
        className={clsx(
          'relative z-10 w-full glass-panel-xl overflow-hidden',
          'transform transition-all duration-300',
          open
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-95 translate-y-4',
          sizeClasses[size],
          className
        )}
        style={{
          boxShadow: 'var(--shadow-lg), 0 0 40px var(--color-accent-glow)',
        }}
        role="dialog"
        aria-modal="true"
      >
        {/* Close button */}
        {closable && (
          <button
            onClick={onClose}
            className={clsx(
              'absolute top-4 right-4 w-8 h-8',
              'flex items-center justify-center rounded-lg',
              'transition-all duration-fast'
            )}
            style={{
              color: 'var(--color-text-muted)',
              backgroundColor: 'transparent',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)'
              e.currentTarget.style.color = 'var(--color-text-primary)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent'
              e.currentTarget.style.color = 'var(--color-text-muted)'
            }}
            aria-label="Close modal"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}

        {children}
      </div>
    </div>
  )
}
