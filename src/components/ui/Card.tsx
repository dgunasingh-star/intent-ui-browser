/**
 * Card Component
 *
 * Generic configurable card that uses UI sub-components.
 * Maps data fields to visual elements via config.
 * Theme-aware with glass panel styling.
 */

import { Avatar } from './Avatar'
import { Badge } from './Badge'
import { TagList } from './Tag'
import { ProgressBarLabeled } from './ProgressBar'

// Helper to get nested field values (e.g., "scores.technical")
function getField(data: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce((obj, key) => {
    if (obj && typeof obj === 'object' && key in obj) {
      return (obj as Record<string, unknown>)[key]
    }
    return undefined
  }, data as unknown)
}

// Helper to format date fields
function formatDate(value: unknown): string {
  if (!value) return ''
  const date = new Date(value as string)
  if (isNaN(date.getTime())) return String(value)

  const now = new Date()
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export interface AvatarConfig {
  field: string
  fallbackField?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
}

export interface FieldConfig {
  field: string
  format?: 'text' | 'date' | 'number' | 'currency'
  prefix?: string
  suffix?: string
}

export interface BadgeConfig {
  field: string
  colorMap?: Record<string, { bg: string; text: string }>
}

export interface TagsConfig {
  field: string
  max?: number
}

export interface MetricConfig {
  label: string
  field: string
  type: 'progressBar' | 'text' | 'number'
  max?: number
}

export interface CardConfig {
  layout?: 'horizontal' | 'vertical'
  avatar?: AvatarConfig
  title?: FieldConfig
  subtitle?: FieldConfig
  badge?: BadgeConfig
  description?: FieldConfig & { maxLines?: number }
  meta?: FieldConfig[]
  tags?: TagsConfig
  metrics?: MetricConfig[]
}

export interface CardProps {
  config: CardConfig
  data: Record<string, unknown>
  selected?: boolean
  onClick?: () => void
  className?: string
}

function formatFieldValue(value: unknown, config: FieldConfig): string {
  if (value === undefined || value === null) return ''

  let result = String(value)

  switch (config.format) {
    case 'date':
      result = formatDate(value)
      break
    case 'number':
      result = typeof value === 'number' ? value.toLocaleString() : result
      break
    case 'currency':
      result = typeof value === 'number' ? `$${value.toLocaleString()}` : result
      break
  }

  if (config.prefix) result = config.prefix + result
  if (config.suffix) result = result + config.suffix

  return result
}

/**
 * Card - Generic configurable card component
 */
export function Card({ config, data, selected = false, onClick, className = '' }: CardProps) {
  const isHorizontal = config.layout === 'horizontal'

  return (
    <div
      onClick={onClick}
      className={`
        glass-panel p-4 transition-normal
        ${onClick ? 'cursor-pointer hover-glow' : ''}
        ${selected ? 'border-glow' : ''}
        ${className}
      `}
      style={{
        borderColor: selected ? 'var(--color-accent)' : undefined,
      }}
    >
      <div className={`flex ${isHorizontal ? 'flex-row items-center' : 'flex-col'} gap-3`}>
        {/* Avatar + Main Info */}
        <div className={`flex ${isHorizontal ? 'items-center' : 'items-start'} gap-3`}>
          {config.avatar && (
            <Avatar
              src={getField(data, config.avatar.field) as string}
              name={config.avatar.fallbackField ? getField(data, config.avatar.fallbackField) as string : undefined}
              size={config.avatar.size || 'md'}
            />
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                {config.title && (
                  <h3
                    className="text-sm font-semibold truncate"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {formatFieldValue(getField(data, config.title.field), config.title)}
                  </h3>
                )}
                {config.subtitle && (
                  <p
                    className="text-xs truncate"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {formatFieldValue(getField(data, config.subtitle.field), config.subtitle)}
                  </p>
                )}
              </div>
              {config.badge && (
                <Badge value={String(getField(data, config.badge.field) || '')} colorMap={config.badge.colorMap} />
              )}
            </div>
          </div>
        </div>

        {/* Meta info */}
        {config.meta && config.meta.length > 0 && (
          <div
            className="flex items-center gap-2 text-xs flex-wrap"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {config.meta.map((metaConfig, i) => (
              <span key={i}>
                {i > 0 && <span className="opacity-40 mr-2">|</span>}
                {formatFieldValue(getField(data, metaConfig.field), metaConfig)}
              </span>
            ))}
          </div>
        )}

        {/* Description */}
        {config.description && (
          <p
            className={`text-sm ${config.description.maxLines ? `line-clamp-${config.description.maxLines}` : ''}`}
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {formatFieldValue(getField(data, config.description.field), config.description)}
          </p>
        )}

        {/* Tags */}
        {config.tags && (
          <TagList
            tags={(getField(data, config.tags.field) as string[]) || []}
            max={config.tags.max}
          />
        )}

        {/* Metrics */}
        {config.metrics && config.metrics.length > 0 && (
          <div
            className="space-y-2 pt-3 border-t"
            style={{ borderColor: 'var(--color-surface-border)' }}
          >
            {config.metrics.map((metric, i) => {
              const value = getField(data, metric.field)
              const numValue = typeof value === 'number' ? value : parseFloat(String(value)) || 0

              if (metric.type === 'progressBar') {
                return (
                  <ProgressBarLabeled
                    key={i}
                    label={metric.label}
                    value={numValue}
                    max={metric.max || 100}
                    colorScale
                  />
                )
              }
              return (
                <div key={i} className="flex items-center gap-2">
                  <span
                    className="text-xs w-20"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    {metric.label}
                  </span>
                  <span
                    className="text-xs font-medium"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {value}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default Card
