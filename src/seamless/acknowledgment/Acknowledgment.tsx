/**
 * Seamless UX System - Acknowledgment
 *
 * Brief visual confirmation shown immediately after intent submission.
 * Provides instant feedback that the system is processing.
 */

import clsx from 'clsx'

interface AcknowledgmentProps {
  /**
   * Whether to show the acknowledgment
   */
  show: boolean
  /**
   * Message to display (e.g., "Finding candidates...")
   */
  message?: string
  /**
   * Additional class name
   */
  className?: string
}

/**
 * Quick acknowledgment indicator with checkmark and spinner
 */
export function Acknowledgment({
  show,
  message = 'Processing...',
  className,
}: AcknowledgmentProps) {
  if (!show) return null

  return (
    <div
      className={clsx(
        'flex items-center justify-center gap-3 py-4',
        'animate-fade-in',
        className
      )}
    >
      {/* Checkmark with subtle glow */}
      <div
        className="w-6 h-6 rounded-full flex items-center justify-center"
        style={{
          backgroundColor: 'var(--color-surface-active)',
          boxShadow: '0 0 10px var(--color-accent-glow)',
        }}
      >
        <svg
          className="w-3.5 h-3.5"
          style={{ color: 'var(--color-accent)' }}
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      {/* Message */}
      <span
        className="text-sm font-medium"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        {message}
      </span>

      {/* Mini spinner */}
      <div
        className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
        style={{ borderColor: 'var(--color-accent)', borderTopColor: 'transparent' }}
      />
    </div>
  )
}
