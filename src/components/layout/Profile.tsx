/**
 * Profile Layout
 *
 * Single entity detail view - works for ANY detailed display.
 * Config-driven sections that adapt to any data type.
 * Theme-aware with glass panel styling.
 *
 * Example: "Tell me about Marcus Johnson" → Profile with candidate details
 * Example: "Show product details" → Profile with product info
 */

import { ReactNode } from 'react'
import { Avatar, Badge, Button, ProgressBar, TagList } from '@/components/ui'

// Helper to get nested field values
function getField(data: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce((obj, key) => {
    if (obj && typeof obj === 'object' && key in obj) {
      return (obj as Record<string, unknown>)[key]
    }
    return undefined
  }, data as unknown)
}

// Format values based on type
function formatValue(value: unknown, format?: string): string {
  if (value === undefined || value === null) return '—'

  switch (format) {
    case 'date':
      const date = new Date(value as string)
      return isNaN(date.getTime()) ? String(value) : date.toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
      })
    case 'currency':
      return typeof value === 'number' ? `$${value.toLocaleString()}` : String(value)
    case 'number':
      return typeof value === 'number' ? value.toLocaleString() : String(value)
    case 'percent':
      return typeof value === 'number' ? `${value}%` : String(value)
    default:
      return String(value)
  }
}

export interface ProfileHeaderConfig {
  avatar?: { field: string; size?: 'lg' | 'xl' }
  title: { field: string }
  subtitle?: { field: string }
  badges?: { field: string }[]
  actions?: { label: string; variant?: 'primary' | 'secondary' | 'outline'; action?: string }[]
}

export type ProfileSection =
  | { type: 'info'; title?: string; fields: { label: string; field: string; format?: string }[] }
  | { type: 'tags'; title?: string; field: string; max?: number }
  | { type: 'metrics'; title?: string; metrics: { label: string; field: string; type: 'progress' | 'number'; max?: number }[] }
  | { type: 'text'; title?: string; field: string }
  | { type: 'list'; title?: string; field: string; render?: 'bullets' | 'numbered' | 'chips' }

export interface ProfileConfig {
  header: ProfileHeaderConfig
  sections: ProfileSection[]
}

export interface ProfileProps {
  config: ProfileConfig
  data: Record<string, unknown>
  onAction?: (action: string) => void
  className?: string
}

function SectionWrapper({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div
      className="py-4 last:border-b-0"
      style={{ borderBottom: '1px solid var(--color-surface-border)' }}
    >
      {title && (
        <h3
          className="text-sm font-semibold mb-3"
          style={{ color: 'var(--color-text-primary)' }}
        >
          {title}
        </h3>
      )}
      {children}
    </div>
  )
}

function InfoSection({ section, data }: { section: Extract<ProfileSection, { type: 'info' }>; data: Record<string, unknown> }) {
  return (
    <SectionWrapper title={section.title}>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        {section.fields.map((field, i) => (
          <div key={i}>
            <dt className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{field.label}</dt>
            <dd className="text-sm mt-0.5" style={{ color: 'var(--color-text-primary)' }}>
              {formatValue(getField(data, field.field), field.format)}
            </dd>
          </div>
        ))}
      </dl>
    </SectionWrapper>
  )
}

function TagsSection({ section, data }: { section: Extract<ProfileSection, { type: 'tags' }>; data: Record<string, unknown> }) {
  const tags = getField(data, section.field) as string[] | undefined
  if (!tags || !Array.isArray(tags)) return null

  return (
    <SectionWrapper title={section.title}>
      <TagList tags={tags} max={section.max} />
    </SectionWrapper>
  )
}

function MetricsSection({ section, data }: { section: Extract<ProfileSection, { type: 'metrics' }>; data: Record<string, unknown> }) {
  return (
    <SectionWrapper title={section.title}>
      <div className="space-y-3">
        {section.metrics.map((metric, i) => {
          const value = getField(data, metric.field)
          const numValue = typeof value === 'number' ? value : parseFloat(String(value)) || 0

          if (metric.type === 'progress') {
            return (
              <div key={i}>
                <div className="flex justify-between text-xs mb-1">
                  <span style={{ color: 'var(--color-text-secondary)' }}>{metric.label}</span>
                  <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>{numValue}%</span>
                </div>
                <ProgressBar value={numValue} max={metric.max || 100} colorScale size="sm" />
              </div>
            )
          }

          return (
            <div key={i} className="flex justify-between items-center">
              <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{metric.label}</span>
              <span className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>{numValue}</span>
            </div>
          )
        })}
      </div>
    </SectionWrapper>
  )
}

function TextSection({ section, data }: { section: Extract<ProfileSection, { type: 'text' }>; data: Record<string, unknown> }) {
  const text = getField(data, section.field)
  if (!text) return null

  return (
    <SectionWrapper title={section.title}>
      <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
        {String(text)}
      </p>
    </SectionWrapper>
  )
}

function ListSection({ section, data }: { section: Extract<ProfileSection, { type: 'list' }>; data: Record<string, unknown> }) {
  const items = getField(data, section.field) as string[] | undefined
  if (!items || !Array.isArray(items)) return null

  return (
    <SectionWrapper title={section.title}>
      {section.render === 'chips' ? (
        <div className="flex flex-wrap gap-2">
          {items.map((item, i) => (
            <span
              key={i}
              className="px-2 py-1 text-xs rounded"
              style={{
                backgroundColor: 'var(--color-surface-solid)',
                color: 'var(--color-text-secondary)',
              }}
            >
              {item}
            </span>
          ))}
        </div>
      ) : (
        <ul className={section.render === 'numbered' ? 'list-decimal' : 'list-disc'} style={{ paddingLeft: '1.25rem' }}>
          {items.map((item, i) => (
            <li key={i} className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{item}</li>
          ))}
        </ul>
      )}
    </SectionWrapper>
  )
}

export function Profile({ config, data, onAction, className = '' }: ProfileProps) {
  const { header, sections } = config

  const avatarValue = header.avatar ? getField(data, header.avatar.field) : undefined
  const titleValue = getField(data, header.title.field)
  const subtitleValue = header.subtitle ? getField(data, header.subtitle.field) : undefined

  return (
    <div
      className={`glass-panel overflow-hidden animate-materialize ${className}`}
    >
      {/* Header */}
      <div
        className="p-6"
        style={{
          background: 'linear-gradient(135deg, var(--color-surface-solid) 0%, var(--color-surface-glass) 100%)',
          borderBottom: '1px solid var(--color-surface-border)',
        }}
      >
        <div className="flex items-start gap-4">
          {header.avatar && (
            <Avatar
              src={avatarValue as string}
              name={titleValue as string}
              size={header.avatar.size || 'xl'}
              glow
            />
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1
                  className="text-xl font-bold truncate"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {String(titleValue || '')}
                </h1>
                {subtitleValue && (
                  <p
                    className="text-sm mt-0.5"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {String(subtitleValue)}
                  </p>
                )}

                {header.badges && header.badges.length > 0 && (
                  <div className="flex gap-2 mt-2">
                    {header.badges.map((badge, i) => {
                      const badgeValue = getField(data, badge.field)
                      return badgeValue ? (
                        <Badge key={i} value={String(badgeValue)} glow />
                      ) : null
                    })}
                  </div>
                )}
              </div>

              {header.actions && header.actions.length > 0 && (
                <div className="flex gap-2">
                  {header.actions.map((action, i) => (
                    <Button
                      key={i}
                      variant={action.variant || 'outline'}
                      size="sm"
                      onClick={() => onAction?.(action.action || action.label)}
                    >
                      {action.label}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sections */}
      <div className="p-6">
        {sections.map((section, i) => {
          switch (section.type) {
            case 'info':
              return <InfoSection key={i} section={section} data={data} />
            case 'tags':
              return <TagsSection key={i} section={section} data={data} />
            case 'metrics':
              return <MetricsSection key={i} section={section} data={data} />
            case 'text':
              return <TextSection key={i} section={section} data={data} />
            case 'list':
              return <ListSection key={i} section={section} data={data} />
            default:
              return null
          }
        })}
      </div>
    </div>
  )
}

export default Profile
