/**
 * ComparisonMatrix Layout
 *
 * Side-by-side comparison of entities against criteria.
 * Rows = criteria/requirements, Columns = entities being compared.
 * Theme-aware with glass styling and glowing highlights.
 *
 * Example: "Compare candidates 1, 3, 5 against job requirements" →
 * Rows: Python, System Design, Leadership
 * Columns: Candidate 1, Candidate 3, Candidate 5
 */

import { useMemo } from 'react'
import { Avatar, ProgressBar, Badge } from '@/components/ui'

export interface ComparisonColumn {
  /** Unique identifier for the column */
  id: string
  /** Display label */
  label: string
  /** Avatar/image URL */
  avatar?: string
  /** Subtitle text */
  subtitle?: string
}

export interface ComparisonRow {
  /** Unique identifier for the row */
  id: string
  /** Criterion/requirement label */
  label: string
  /** Optional category grouping */
  category?: string
  /** Weight/importance (for highlighting) */
  weight?: number
}

export interface ComparisonCell {
  /** Row ID */
  rowId: string
  /** Column ID */
  columnId: string
  /** Numeric value (0-100 for progress bars) */
  value?: number
  /** Text value */
  text?: string
  /** Status value (for badges) */
  status?: string
}

export type HighlightColor = 'success' | 'accent' | 'info' | 'warning'

export interface ComparisonMatrixProps {
  /** Column definitions (entities being compared) */
  columns: ComparisonColumn[]
  /** Row definitions (criteria/requirements) */
  rows: ComparisonRow[]
  /** Cell data */
  cells: ComparisonCell[]
  /** Cell display type */
  cellType?: 'progressBar' | 'text' | 'badge' | 'number'
  /** Highlight the best value in each row */
  highlightBest?: boolean
  /** Color for highlighting best values */
  highlightColor?: HighlightColor
  /** Show column header avatars */
  showAvatars?: boolean
  /** Row header width */
  rowHeaderWidth?: number
  /** Column width */
  columnWidth?: number
  /** Show row categories as group headers */
  groupByCategory?: boolean
  /** Additional className */
  className?: string
}

// Highlight colors using CSS variables
function getHighlightStyles(color: HighlightColor): { ring: string; text: string; glow: string } {
  switch (color) {
    case 'success':
      return {
        ring: 'var(--color-success)',
        text: 'var(--color-success)',
        glow: 'var(--color-success-glow)',
      }
    case 'accent':
      return {
        ring: 'var(--color-accent)',
        text: 'var(--color-accent)',
        glow: 'var(--color-accent-glow)',
      }
    case 'info':
      return {
        ring: 'var(--color-info)',
        text: 'var(--color-info)',
        glow: 'var(--color-info)',
      }
    case 'warning':
      return {
        ring: 'var(--color-warning)',
        text: 'var(--color-warning)',
        glow: 'var(--color-warning-glow)',
      }
    default:
      return {
        ring: 'var(--color-success)',
        text: 'var(--color-success)',
        glow: 'var(--color-success-glow)',
      }
  }
}

function getCellValue(
  cells: ComparisonCell[],
  rowId: string,
  columnId: string
): ComparisonCell | undefined {
  return cells.find(c => c.rowId === rowId && c.columnId === columnId)
}

function getBestColumnId(
  cells: ComparisonCell[],
  rowId: string,
  columns: ComparisonColumn[]
): string | undefined {
  let bestId: string | undefined
  let bestValue = -Infinity

  columns.forEach(col => {
    const cell = getCellValue(cells, rowId, col.id)
    if (cell?.value !== undefined && cell.value > bestValue) {
      bestValue = cell.value
      bestId = col.id
    }
  })

  return bestId
}

export function ComparisonMatrix({
  columns,
  rows,
  cells,
  cellType = 'progressBar',
  highlightBest = true,
  highlightColor = 'success',
  showAvatars = true,
  rowHeaderWidth = 180,
  columnWidth = 150,
  groupByCategory = false,
  className = '',
}: ComparisonMatrixProps) {
  const highlightStyles = getHighlightStyles(highlightColor)
  // Group rows by category if enabled
  const groupedRows = useMemo(() => {
    if (!groupByCategory) {
      return [{ category: null, rows }]
    }

    const groups: Record<string, ComparisonRow[]> = {}
    rows.forEach(row => {
      const cat = row.category || 'Other'
      if (!groups[cat]) groups[cat] = []
      groups[cat].push(row)
    })

    return Object.entries(groups).map(([category, rows]) => ({
      category,
      rows,
    }))
  }, [rows, groupByCategory])

  // Calculate best values for each row
  const bestByRow = useMemo(() => {
    if (!highlightBest) return {}
    const result: Record<string, string> = {}
    rows.forEach(row => {
      const bestCol = getBestColumnId(cells, row.id, columns)
      if (bestCol) result[row.id] = bestCol
    })
    return result
  }, [rows, columns, cells, highlightBest])

  const renderCell = (cell: ComparisonCell | undefined, isBest: boolean) => {
    if (!cell) {
      return (
        <span style={{ color: 'var(--color-text-muted)' }}>—</span>
      )
    }

    const baseStyle = isBest ? {
      boxShadow: `0 0 0 2px ${highlightStyles.ring}, 0 0 12px ${highlightStyles.glow}`,
      borderRadius: '8px',
      padding: '4px',
      margin: '-4px',
    } : {}

    switch (cellType) {
      case 'progressBar':
        return (
          <div style={baseStyle}>
            <ProgressBar
              value={cell.value || 0}
              max={100}
              colorScale
              size="sm"
            />
            <span
              className="text-xs mt-0.5 block"
              style={{ color: isBest ? highlightStyles.text : 'var(--color-text-secondary)' }}
            >
              {cell.value}%
            </span>
          </div>
        )

      case 'badge':
        return (
          <div style={baseStyle}>
            <Badge value={cell.status || cell.text || ''} glow={isBest} />
          </div>
        )

      case 'number':
        return (
          <div
            className="text-sm font-semibold"
            style={{
              ...baseStyle,
              color: isBest ? highlightStyles.text : 'var(--color-text-primary)',
            }}
          >
            {cell.value ?? cell.text ?? '—'}
          </div>
        )

      case 'text':
      default:
        return (
          <div
            className={`text-sm ${isBest ? 'font-medium' : ''}`}
            style={{
              ...baseStyle,
              color: isBest ? highlightStyles.text : 'var(--color-text-primary)',
            }}
          >
            {cell.text ?? cell.value ?? '—'}
          </div>
        )
    }
  }

  return (
    <div
      className={`w-full overflow-x-auto rounded-xl animate-materialize ${className}`}
      style={{
        backgroundColor: 'var(--color-surface-glass)',
        border: '1px solid var(--color-surface-border)',
      }}
    >
      <table className="w-full border-collapse">
        {/* Column Headers */}
        <thead>
          <tr>
            {/* Empty cell for row header column */}
            <th
              className="sticky left-0 z-10"
              style={{
                width: rowHeaderWidth,
                backgroundColor: 'var(--color-surface-glass)',
                borderBottom: '1px solid var(--color-surface-border)',
              }}
            />

            {columns.map(col => (
              <th
                key={col.id}
                className="px-4 py-3 text-center"
                style={{
                  width: columnWidth,
                  minWidth: columnWidth,
                  borderBottom: '1px solid var(--color-surface-border)',
                }}
              >
                <div className="flex flex-col items-center gap-2">
                  {showAvatars && col.avatar && (
                    <Avatar src={col.avatar} name={col.label} size="md" />
                  )}
                  <div>
                    <div
                      className="text-sm font-semibold truncate max-w-[140px]"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      {col.label}
                    </div>
                    {col.subtitle && (
                      <div
                        className="text-xs truncate max-w-[140px]"
                        style={{ color: 'var(--color-text-muted)' }}
                      >
                        {col.subtitle}
                      </div>
                    )}
                  </div>
                </div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {groupedRows.map(group => (
            <>
              {/* Category Header */}
              {group.category && groupByCategory && (
                <tr key={`cat-${group.category}`}>
                  <td
                    colSpan={columns.length + 1}
                    className="px-4 py-2 text-xs font-semibold uppercase tracking-wider"
                    style={{
                      backgroundColor: 'var(--color-surface-solid)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    {group.category}
                  </td>
                </tr>
              )}

              {/* Rows */}
              {group.rows.map((row, rowIndex) => (
                <tr
                  key={row.id}
                  style={{
                    backgroundColor: rowIndex % 2 === 0
                      ? 'transparent'
                      : 'var(--color-surface-hover)',
                  }}
                >
                  {/* Row Header */}
                  <td
                    className="sticky left-0 px-4 py-3 text-sm font-medium"
                    style={{
                      width: rowHeaderWidth,
                      color: 'var(--color-text-primary)',
                      borderRight: '1px solid var(--color-surface-border)',
                      backgroundColor: rowIndex % 2 === 0
                        ? 'var(--color-surface-glass)'
                        : 'var(--color-surface-solid)',
                    }}
                  >
                    <div className="flex items-center gap-2">
                      {row.weight && row.weight > 1 && (
                        <span
                          className="text-xs px-1.5 py-0.5 rounded"
                          style={{
                            color: 'var(--color-accent)',
                            backgroundColor: 'var(--color-accent-glow)',
                          }}
                        >
                          {row.weight}x
                        </span>
                      )}
                      {row.label}
                    </div>
                  </td>

                  {/* Cells */}
                  {columns.map(col => {
                    const cell = getCellValue(cells, row.id, col.id)
                    const isBest = highlightBest && bestByRow[row.id] === col.id

                    return (
                      <td
                        key={`${row.id}-${col.id}`}
                        className="px-4 py-3 text-center"
                        style={{ width: columnWidth }}
                      >
                        {renderCell(cell, isBest)}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </>
          ))}
        </tbody>
      </table>

      {/* Legend for best highlighting */}
      {highlightBest && (
        <div className="p-4 flex items-center gap-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
          <div
            className="w-3 h-3 rounded"
            style={{
              backgroundColor: 'var(--color-surface-solid)',
              boxShadow: `0 0 0 2px ${highlightStyles.ring}, 0 0 8px ${highlightStyles.glow}`,
            }}
          />
          <span>Best in category</span>
        </div>
      )}
    </div>
  )
}

export default ComparisonMatrix
