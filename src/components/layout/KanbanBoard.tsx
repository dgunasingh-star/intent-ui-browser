/**
 * KanbanBoard Layout
 *
 * Columns grouped by a field value (e.g., status).
 * Items are displayed in their respective columns.
 * Theme-aware with glass panel columns.
 *
 * Example: "candidates grouped by status" →
 * Columns: Applied | Screening | Interview | Offer
 */

import { useMemo } from 'react'
import { Card, CardConfig } from '@/components/ui'

export interface KanbanColumn {
  /** Column key (matches groupByField value) */
  key: string
  /** Display label */
  label: string
  /** Column color/accent */
  color?: string
}

export interface KanbanBoardProps {
  /** Array of data items */
  items: Record<string, unknown>[]
  /** Field to group items by */
  groupByField: string
  /** Column definitions (order and labels) */
  columns: KanbanColumn[] | string[]
  /** Card configuration for items */
  cardConfig: CardConfig
  /** Unique identifier field */
  idField?: string
  /** Show item count in column headers */
  showCounts?: boolean
  /** Gap between cards */
  gap?: 'sm' | 'md' | 'lg'
  /** Callback when item is clicked */
  onItemClick?: (item: Record<string, unknown>) => void
  /** Empty column message */
  emptyColumnMessage?: string
  /** Additional className */
  className?: string
}

const gapClasses = {
  sm: 'gap-2',
  md: 'gap-3',
  lg: 'gap-4',
}

// Column colors using CSS variables
const columnColors: Record<string, string> = {
  applied: 'var(--color-status-applied)',
  screening: 'var(--color-status-screening)',
  interview: 'var(--color-status-interview)',
  offer: 'var(--color-status-offer)',
  hired: 'var(--color-status-hired)',
  rejected: 'var(--color-status-rejected)',
  // Generic
  todo: 'var(--color-text-muted)',
  'in progress': 'var(--color-info)',
  'in-progress': 'var(--color-info)',
  done: 'var(--color-success)',
  blocked: 'var(--color-danger)',
  // Priority
  high: 'var(--color-danger)',
  medium: 'var(--color-warning)',
  low: 'var(--color-success)',
}

function normalizeColumns(columns: KanbanColumn[] | string[]): KanbanColumn[] {
  return columns.map(col => {
    if (typeof col === 'string') {
      return {
        key: col.toLowerCase(),
        label: col.charAt(0).toUpperCase() + col.slice(1),
        color: columnColors[col.toLowerCase()] || 'var(--color-text-muted)',
      }
    }
    return {
      ...col,
      color: col.color || columnColors[col.key.toLowerCase()] || 'var(--color-text-muted)',
    }
  })
}

export function KanbanBoard({
  items,
  groupByField,
  columns,
  cardConfig,
  idField = 'id',
  showCounts = true,
  gap = 'md',
  onItemClick,
  emptyColumnMessage = 'No items',
  className = '',
}: KanbanBoardProps) {
  const normalizedColumns = useMemo(() => normalizeColumns(columns), [columns])

  // Group items by the groupByField
  const groupedItems = useMemo(() => {
    const groups: Record<string, Record<string, unknown>[]> = {}

    // Initialize all columns
    normalizedColumns.forEach(col => {
      groups[col.key] = []
    })

    // Assign items to groups
    items.forEach(item => {
      const groupValue = String(item[groupByField] || '').toLowerCase()
      if (groups[groupValue]) {
        groups[groupValue].push(item)
      }
    })

    return groups
  }, [items, groupByField, normalizedColumns])

  return (
    <div className={`w-full ${className}`}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {normalizedColumns.map((column, colIndex) => {
          const columnItems = groupedItems[column.key] || []

          return (
            <div
              key={column.key}
              className="flex-shrink-0 w-80 flex flex-col animate-materialize"
              style={{ animationDelay: `${colIndex * 0.05}s` }}
            >
              {/* Column Header */}
              <div className="flex items-center gap-2 mb-3 px-1">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: column.color,
                    boxShadow: `0 0 8px ${column.color}`,
                  }}
                />
                <h3
                  className="text-sm font-semibold"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {column.label}
                </h3>
                {showCounts && (
                  <span
                    className="text-xs px-1.5 py-0.5 rounded"
                    style={{
                      color: 'var(--color-text-muted)',
                      backgroundColor: 'var(--color-surface-glass)',
                    }}
                  >
                    {columnItems.length}
                  </span>
                )}
              </div>

              {/* Column Body */}
              <div
                className={`flex-1 flex flex-col ${gapClasses[gap]} p-3 rounded-xl min-h-[200px] stagger-children-fast`}
                style={{
                  backgroundColor: 'var(--color-surface-glass)',
                  border: '1px solid var(--color-surface-border)',
                }}
              >
                {columnItems.length > 0 ? (
                  columnItems.map((item, index) => {
                    const itemId = String(item[idField] ?? index)
                    return (
                      <Card
                        key={itemId}
                        config={cardConfig}
                        data={item}
                        onClick={onItemClick ? () => onItemClick(item) : undefined}
                      />
                    )
                  })
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <p
                      className="text-xs"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      {emptyColumnMessage}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default KanbanBoard
