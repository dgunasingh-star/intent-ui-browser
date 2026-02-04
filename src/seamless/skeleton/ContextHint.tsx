/**
 * Seamless UX System - Context Hint
 *
 * Loading tips and hints displayed during skeleton phase.
 */

import clsx from 'clsx'

type HintVariant = 'loading' | 'tip' | 'info'

interface ContextHintProps {
  message: string
  variant?: HintVariant
  className?: string
}

const variantStyles: Record<HintVariant, { icon: JSX.Element; textColor: string }> = {
  loading: {
    icon: (
      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    ),
    textColor: 'var(--color-text-muted)',
  },
  tip: {
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18"
        />
      </svg>
    ),
    textColor: 'var(--color-warning)',
  },
  info: {
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
        />
      </svg>
    ),
    textColor: 'var(--color-info)',
  },
}

/**
 * Context hint component for loading states
 */
export function ContextHint({
  message,
  variant = 'loading',
  className,
}: ContextHintProps) {
  const { icon, textColor } = variantStyles[variant]

  return (
    <div
      className={clsx(
        'flex items-center gap-2 text-sm animate-fade-in',
        className
      )}
      style={{ color: textColor }}
    >
      {icon}
      <span>{message}</span>
    </div>
  )
}
