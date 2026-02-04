/**
 * Timeline Component
 *
 * Generic chronological event display for ANY event sequence.
 * Works with interviews, orders, activities, history, etc.
 * Theme-aware with glass panel styling.
 *
 * Example: "Show Marcus's interview history" → Timeline
 * Example: "Show order timeline" → Timeline
 */

import { Badge } from './Badge'

// Helper to get nested field values
function getField(data: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce((obj, key) => {
    if (obj && typeof obj === 'object' && key in obj) {
      return (obj as Record<string, unknown>)[key]
    }
    return undefined
  }, data as unknown)
}

// Format date for display
function formatDate(value: unknown, includeTime?: boolean): string {
  if (!value) return ''
  const date = new Date(value as string)
  if (isNaN(date.getTime())) return String(value)

  if (includeTime) {
    return date.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: 'numeric', minute: '2-digit'
    })
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// Default icons for common event types
const defaultIcons: Record<string, string> = {
  applied: '📝',
  screening: '🔍',
  interview: '💬',
  offer: '🎉',
  hired: '✅',
  rejected: '❌',
  pending: '⏳',
  completed: '✓',
  default: '•',
}

export interface TimelineEvent {
  [key: string]: unknown
}

export interface TimelineConfig {
  dateField: string
  titleField: string
  descriptionField?: string
  iconField?: string
  statusField?: string
  userField?: string
  showTime?: boolean
}

export interface TimelineProps {
  events: TimelineEvent[]
  config: TimelineConfig
  layout?: 'vertical' | 'horizontal'
  className?: string
}

export function Timeline({
  events,
  config,
  layout = 'vertical',
  className = '',
}: TimelineProps) {
  const {
    dateField,
    titleField,
    descriptionField,
    iconField,
    statusField,
    userField,
    showTime = false,
  } = config

  // Sort events by date (newest first for vertical, oldest first for horizontal)
  const sortedEvents = [...events].sort((a, b) => {
    const dateA = new Date(getField(a, dateField) as string).getTime()
    const dateB = new Date(getField(b, dateField) as string).getTime()
    return layout === 'vertical' ? dateB - dateA : dateA - dateB
  })

  if (events.length === 0) {
    return (
      <div
        className={`text-center py-8 ${className}`}
        style={{ color: 'var(--color-text-muted)' }}
      >
        No events to display
      </div>
    )
  }

  if (layout === 'horizontal') {
    return (
      <div className={`overflow-x-auto ${className}`}>
        <div className="flex items-start gap-4 min-w-max pb-4">
          {sortedEvents.map((event, index) => {
            const date = getField(event, dateField)
            const title = getField(event, titleField)
            const description = descriptionField ? getField(event, descriptionField) : undefined
            const icon = iconField ? getField(event, iconField) : undefined
            const status = statusField ? getField(event, statusField) : undefined

            const iconDisplay = icon || (status ? defaultIcons[String(status).toLowerCase()] : undefined) || defaultIcons.default

            return (
              <div key={index} className="flex flex-col items-center animate-materialize" style={{ animationDelay: `${index * 0.05}s` }}>
                {/* Connector line */}
                <div className="flex items-center w-full">
                  {index > 0 && (
                    <div
                      className="flex-1 h-0.5"
                      style={{ backgroundColor: 'var(--color-surface-border)' }}
                    />
                  )}
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
                    style={{
                      backgroundColor: 'var(--color-accent-glow)',
                      boxShadow: '0 0 12px var(--color-accent-glow)',
                    }}
                  >
                    {iconDisplay}
                  </div>
                  {index < sortedEvents.length - 1 && (
                    <div
                      className="flex-1 h-0.5"
                      style={{ backgroundColor: 'var(--color-surface-border)' }}
                    />
                  )}
                </div>

                {/* Content */}
                <div className="mt-3 text-center max-w-[150px]">
                  <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                    {formatDate(date, showTime)}
                  </p>
                  <p
                    className="text-sm font-medium mt-1"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {String(title || '')}
                  </p>
                  {description && (
                    <p
                      className="text-xs mt-1 line-clamp-2"
                      style={{ color: 'var(--color-text-secondary)' }}
                    >
                      {String(description)}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // Vertical layout (default)
  return (
    <div className={`relative ${className}`}>
      {/* Vertical line */}
      <div
        className="absolute left-4 top-0 bottom-0 w-0.5"
        style={{ backgroundColor: 'var(--color-surface-border)' }}
      />

      <div className="space-y-6 stagger-children-fast">
        {sortedEvents.map((event, index) => {
          const date = getField(event, dateField)
          const title = getField(event, titleField)
          const description = descriptionField ? getField(event, descriptionField) : undefined
          const icon = iconField ? getField(event, iconField) : undefined
          const status = statusField ? getField(event, statusField) : undefined
          const user = userField ? getField(event, userField) : undefined

          const iconDisplay = icon || (status ? defaultIcons[String(status).toLowerCase()] : undefined) || defaultIcons.default

          return (
            <div key={index} className="relative flex gap-4">
              {/* Icon dot */}
              <div
                className="relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                style={{
                  backgroundColor: 'var(--color-surface-solid)',
                  border: '2px solid var(--color-surface-border)',
                }}
              >
                {iconDisplay}
              </div>

              {/* Content */}
              <div className="flex-1 pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p
                      className="text-sm font-medium"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      {String(title || '')}
                    </p>
                    {user && (
                      <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                        by {String(user)}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {status && <Badge value={String(status)} />}
                    <span
                      className="text-xs whitespace-nowrap"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      {formatDate(date, showTime)}
                    </span>
                  </div>
                </div>

                {description && (
                  <p
                    className="text-sm mt-1"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {String(description)}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Timeline
