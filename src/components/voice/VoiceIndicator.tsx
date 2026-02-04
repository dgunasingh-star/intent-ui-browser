/**
 * VoiceIndicator Component
 *
 * Visual feedback for voice input states.
 * Theme-aware with animated glow rings when listening.
 */

export type VoiceState = 'idle' | 'listening' | 'processing'

export interface VoiceIndicatorProps {
  state: VoiceState
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeClasses = {
  sm: {
    outer: 'w-10 h-10',
    inner: 'w-6 h-6',
    icon: 'w-3 h-3',
    ring: 'w-12 h-12',
  },
  md: {
    outer: 'w-14 h-14',
    inner: 'w-8 h-8',
    icon: 'w-4 h-4',
    ring: 'w-16 h-16',
  },
  lg: {
    outer: 'w-20 h-20',
    inner: 'w-12 h-12',
    icon: 'w-6 h-6',
    ring: 'w-24 h-24',
  },
}

export function VoiceIndicator({
  state,
  size = 'md',
  className = '',
}: VoiceIndicatorProps) {
  const sizes = sizeClasses[size]
  const isListening = state === 'listening'
  const isProcessing = state === 'processing'

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Animated glow rings (only when listening) */}
      {isListening && (
        <>
          <div
            className={`absolute ${sizes.ring} rounded-full animate-ping`}
            style={{
              backgroundColor: 'var(--color-accent)',
              opacity: 0.2,
              animationDuration: '1.5s',
            }}
          />
          <div
            className={`absolute ${sizes.ring} rounded-full animate-ping`}
            style={{
              backgroundColor: 'var(--color-accent)',
              opacity: 0.1,
              animationDuration: '2s',
              animationDelay: '0.5s',
            }}
          />
        </>
      )}

      {/* Outer ring */}
      <div
        className={`
          ${sizes.outer} rounded-full flex items-center justify-center
          transition-all duration-300
          ${isListening ? 'animate-glow-pulse' : ''}
        `}
        style={{
          backgroundColor: isListening
            ? 'var(--color-accent)'
            : 'var(--color-surface-glass)',
          border: `2px solid ${isListening ? 'var(--color-accent)' : 'var(--color-surface-border)'}`,
          boxShadow: isListening
            ? '0 0 30px var(--color-accent-glow)'
            : 'var(--shadow-sm)',
        }}
      >
        {/* Inner circle / icon */}
        <div
          className={`
            ${sizes.inner} rounded-full flex items-center justify-center
            transition-all duration-300
          `}
          style={{
            backgroundColor: isListening
              ? 'var(--color-text-inverse)'
              : 'var(--color-surface-solid)',
          }}
        >
          {isProcessing ? (
            <svg
              className={`${sizes.icon} animate-spin`}
              style={{ color: 'var(--color-accent)' }}
              fill="none"
              viewBox="0 0 24 24"
            >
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
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          ) : (
            <svg
              className={sizes.icon}
              style={{
                color: isListening
                  ? 'var(--color-accent)'
                  : 'var(--color-text-muted)',
              }}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
              />
            </svg>
          )}
        </div>
      </div>
    </div>
  )
}

export default VoiceIndicator
