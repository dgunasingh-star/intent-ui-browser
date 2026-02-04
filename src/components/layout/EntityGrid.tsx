/**
 * EntityGrid Layout
 *
 * Renders a grid of items using a configurable item component.
 * Works with any data type - candidates, products, tickets, etc.
 * Theme-aware with stagger animations.
 */

import { useState, useMemo, ReactNode } from 'react'
import { Card, CardConfig } from '@/components/ui'
import { EmptyState } from '@/components/ui'

export interface EntityGridProps {
  /** Array of data items to display */
  items: Record<string, unknown>[]
  /** Card configuration (how to map data fields to card elements) */
  cardConfig: CardConfig
  /** Unique identifier field for each item */
  idField?: string
  /** Number of columns (auto-fit by default) */
  columns?: number | 'auto'
  /** Gap between cards */
  gap?: 'sm' | 'md' | 'lg'
  /** Enable selection */
  selectable?: boolean
  /** Initially selected IDs */
  selectedIds?: string[]
  /** Callback when selection changes */
  onSelectionChange?: (ids: string[]) => void
  /** Callback when an item is clicked */
  onItemClick?: (item: Record<string, unknown>) => void
  /** Show header with count */
  showHeader?: boolean
  /** Header title */
  title?: string
  /** Subtitle/description */
  subtitle?: string
  /** Empty state message */
  emptyMessage?: string
  /** Empty state description */
  emptyDescription?: string
  /** Custom empty state component */
  emptyState?: ReactNode
  /** Enable stagger animation */
  animate?: boolean
  /** Additional className */
  className?: string
}

const gapClasses = {
  sm: 'gap-3',
  md: 'gap-4',
  lg: 'gap-6',
}

export function EntityGrid({
  items,
  cardConfig,
  idField = 'id',
  columns = 'auto',
  gap = 'md',
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  onItemClick,
  showHeader = true,
  title,
  subtitle,
  emptyMessage = 'No items found',
  emptyDescription,
  emptyState,
  animate = true,
  className = '',
}: EntityGridProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set(selectedIds))

  const handleCardClick = (item: Record<string, unknown>) => {
    const itemId = String(item[idField] ?? '')

    if (selectable && itemId) {
      const newSelected = new Set(selected)
      if (newSelected.has(itemId)) {
        newSelected.delete(itemId)
      } else {
        newSelected.add(itemId)
      }
      setSelected(newSelected)
      onSelectionChange?.(Array.from(newSelected))
    }

    onItemClick?.(item)
  }

  const clearSelection = () => {
    setSelected(new Set())
    onSelectionChange?.([])
  }

  const gridStyle = useMemo(() => {
    if (columns === 'auto') {
      return { gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }
    }
    return { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }
  }, [columns])

  return (
    <div className={`w-full ${className}`}>
      {/* Header */}
      {showHeader && (
        <div className="flex items-center justify-between mb-4">
          <div>
            {title && (
              <h2
                className="text-lg font-semibold"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {title}
              </h2>
            )}
            <p
              className="text-sm"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {subtitle || `${items.length} item${items.length !== 1 ? 's' : ''}`}
              {selectable && selected.size > 0 && (
                <span
                  className="ml-2"
                  style={{ color: 'var(--color-accent)' }}
                >
                  ({selected.size} selected)
                </span>
              )}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {selectable && selected.size > 0 && (
              <button
                onClick={clearSelection}
                className="text-xs transition-colors"
                style={{ color: 'var(--color-text-muted)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--color-text-secondary)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--color-text-muted)'
                }}
              >
                Clear selection
              </button>
            )}
          </div>
        </div>
      )}

      {/* Grid */}
      {items.length > 0 ? (
        <div
          className={`grid ${gapClasses[gap]} ${animate ? 'stagger-children' : ''}`}
          style={gridStyle}
        >
          {items.map((item, index) => {
            const itemId = String(item[idField] ?? index)
            return (
              <Card
                key={itemId}
                config={cardConfig}
                data={item}
                selected={selected.has(itemId)}
                onClick={() => handleCardClick(item)}
              />
            )
          })}
        </div>
      ) : (
        emptyState || (
          <EmptyState
            title={emptyMessage}
            description={emptyDescription}
          />
        )
      )}
    </div>
  )
}

export default EntityGrid
