/**
 * DataTable Layout
 *
 * Generic sortable/filterable table for ANY tabular data.
 * Config-driven columns that adapt to any data type.
 * Theme-aware with glass panel styling.
 *
 * Example: "Show all candidates in a table" → DataTable
 * Example: "List products with prices" → DataTable
 */

import { useState, useMemo } from 'react'
import { Avatar, Badge, TagList, ProgressBar } from '@/components/ui'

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
function formatDate(value: unknown): string {
  if (!value) return '—'
  const date = new Date(value as string)
  if (isNaN(date.getTime())) return String(value)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export interface DataTableColumn {
  field: string
  header: string
  sortable?: boolean
  width?: string
  render?: 'text' | 'badge' | 'avatar' | 'tags' | 'progress' | 'date' | 'number'
  align?: 'left' | 'center' | 'right'
}

export interface DataTableProps {
  items: Record<string, unknown>[]
  columns: DataTableColumn[]
  idField?: string
  sortable?: boolean
  selectable?: boolean
  selectedIds?: string[]
  onSelectionChange?: (ids: string[]) => void
  onRowClick?: (item: Record<string, unknown>) => void
  pageSize?: number
  showPagination?: boolean
  emptyMessage?: string
  className?: string
}

type SortDirection = 'asc' | 'desc' | null

export function DataTable({
  items,
  columns,
  idField = 'id',
  sortable = true,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  onRowClick,
  pageSize = 10,
  showPagination = true,
  emptyMessage = 'No data available',
  className = '',
}: DataTableProps) {
  const [sortField, setSortField] = useState<string | null>(null)
  const [sortDirection, setSortDirection] = useState<SortDirection>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [selected, setSelected] = useState<Set<string>>(new Set(selectedIds))

  // Sort items
  const sortedItems = useMemo(() => {
    if (!sortField || !sortDirection) return items

    return [...items].sort((a, b) => {
      const aVal = getField(a, sortField)
      const bVal = getField(b, sortField)

      if (aVal === bVal) return 0
      if (aVal === undefined || aVal === null) return 1
      if (bVal === undefined || bVal === null) return -1

      const comparison = aVal < bVal ? -1 : 1
      return sortDirection === 'asc' ? comparison : -comparison
    })
  }, [items, sortField, sortDirection])

  // Paginate
  const totalPages = Math.ceil(sortedItems.length / pageSize)
  const paginatedItems = showPagination
    ? sortedItems.slice(currentPage * pageSize, (currentPage + 1) * pageSize)
    : sortedItems

  const handleSort = (field: string) => {
    if (!sortable) return

    if (sortField === field) {
      if (sortDirection === 'asc') {
        setSortDirection('desc')
      } else if (sortDirection === 'desc') {
        setSortField(null)
        setSortDirection(null)
      }
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const handleSelectAll = () => {
    if (selected.size === items.length) {
      setSelected(new Set())
      onSelectionChange?.([])
    } else {
      const allIds = items.map(item => String(getField(item, idField) || ''))
      setSelected(new Set(allIds))
      onSelectionChange?.(allIds)
    }
  }

  const handleSelectRow = (id: string) => {
    const newSelected = new Set(selected)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelected(newSelected)
    onSelectionChange?.(Array.from(newSelected))
  }

  const renderCell = (item: Record<string, unknown>, column: DataTableColumn) => {
    const value = getField(item, column.field)

    switch (column.render) {
      case 'avatar':
        return (
          <Avatar
            src={value as string}
            name={getField(item, 'name') as string || '?'}
            size="sm"
          />
        )

      case 'badge':
        return value ? <Badge value={String(value)} /> : (
          <span style={{ color: 'var(--color-text-muted)' }}>—</span>
        )

      case 'tags':
        const tags = value as string[]
        return tags && Array.isArray(tags) ? (
          <TagList tags={tags} max={2} size="sm" />
        ) : <span style={{ color: 'var(--color-text-muted)' }}>—</span>

      case 'progress':
        const numVal = typeof value === 'number' ? value : parseFloat(String(value)) || 0
        return (
          <div className="w-24">
            <ProgressBar value={numVal} max={100} size="sm" colorScale />
          </div>
        )

      case 'date':
        return (
          <span style={{ color: 'var(--color-text-secondary)' }}>
            {formatDate(value)}
          </span>
        )

      case 'number':
        return (
          <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>
            {typeof value === 'number' ? value.toLocaleString() : value || '—'}
          </span>
        )

      default:
        return (
          <span style={{ color: 'var(--color-text-secondary)' }}>
            {value !== undefined && value !== null ? String(value) : '—'}
          </span>
        )
    }
  }

  const alignClass = (align?: string) => {
    switch (align) {
      case 'center': return 'text-center'
      case 'right': return 'text-right'
      default: return 'text-left'
    }
  }

  if (items.length === 0) {
    return (
      <div
        className={`glass-panel p-8 text-center animate-materialize ${className}`}
      >
        <p style={{ color: 'var(--color-text-muted)' }}>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div
      className={`glass-panel overflow-hidden animate-materialize ${className}`}
    >
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr
              style={{
                backgroundColor: 'var(--color-surface-solid)',
                borderBottom: '1px solid var(--color-surface-border)',
              }}
            >
              {selectable && (
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selected.size === items.length}
                    onChange={handleSelectAll}
                    className="rounded"
                    style={{
                      borderColor: 'var(--color-surface-border)',
                      accentColor: 'var(--color-accent)',
                    }}
                  />
                </th>
              )}
              {columns.map((column, i) => (
                <th
                  key={i}
                  className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider ${alignClass(column.align)} ${
                    column.sortable !== false && sortable ? 'cursor-pointer select-none' : ''
                  }`}
                  style={{
                    color: 'var(--color-text-secondary)',
                    width: column.width,
                  }}
                  onClick={() => column.sortable !== false && handleSort(column.field)}
                  onMouseEnter={(e) => {
                    if (column.sortable !== false && sortable) {
                      e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  <div className="flex items-center gap-1">
                    {column.header}
                    {sortable && column.sortable !== false && (
                      <span style={{ color: 'var(--color-text-muted)' }}>
                        {sortField === column.field ? (
                          sortDirection === 'asc' ? '↑' : '↓'
                        ) : '↕'}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedItems.map((item, rowIndex) => {
              const itemId = String(getField(item, idField) || rowIndex)
              const isSelected = selected.has(itemId)

              return (
                <tr
                  key={itemId}
                  className={`${onRowClick ? 'cursor-pointer' : ''} transition-colors`}
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--color-accent-glow)'
                      : 'transparent',
                    borderBottom: '1px solid var(--color-surface-border)',
                  }}
                  onClick={() => onRowClick?.(item)}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = isSelected
                      ? 'var(--color-accent-glow)'
                      : 'transparent'
                  }}
                >
                  {selectable && (
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectRow(itemId)}
                        className="rounded"
                        style={{
                          borderColor: 'var(--color-surface-border)',
                          accentColor: 'var(--color-accent)',
                        }}
                      />
                    </td>
                  )}
                  {columns.map((column, colIndex) => (
                    <td
                      key={colIndex}
                      className={`px-4 py-3 text-sm ${alignClass(column.align)}`}
                    >
                      {renderCell(item, column)}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {showPagination && totalPages > 1 && (
        <div
          className="px-4 py-3 flex items-center justify-between"
          style={{
            borderTop: '1px solid var(--color-surface-border)',
            backgroundColor: 'var(--color-surface-solid)',
          }}
        >
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Showing {currentPage * pageSize + 1} to {Math.min((currentPage + 1) * pageSize, items.length)} of {items.length}
          </p>
          <div className="flex gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
              disabled={currentPage === 0}
              className="px-3 py-1 text-sm rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                border: '1px solid var(--color-surface-border)',
                color: 'var(--color-text-secondary)',
                backgroundColor: 'var(--color-surface-glass)',
              }}
              onMouseEnter={(e) => {
                if (currentPage !== 0) {
                  e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)'
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-surface-glass)'
              }}
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={currentPage === totalPages - 1}
              className="px-3 py-1 text-sm rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                border: '1px solid var(--color-surface-border)',
                color: 'var(--color-text-secondary)',
                backgroundColor: 'var(--color-surface-glass)',
              }}
              onMouseEnter={(e) => {
                if (currentPage !== totalPages - 1) {
                  e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)'
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-surface-glass)'
              }}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataTable
