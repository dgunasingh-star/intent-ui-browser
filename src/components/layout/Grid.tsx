import { ReactNode } from 'react'
import clsx from 'clsx'
import { getGapClass, getPaddingClass, type SpacingKey } from '@/utils/layoutUtils'

export interface GridProps {
  /** Number of columns (1-12, or 'auto' for auto-fit) */
  columns?: number | 'auto'
  /** Number of rows */
  rows?: number
  /** Gap between items */
  gap?: SpacingKey
  /** Padding around the grid */
  padding?: SpacingKey
  /** Additional CSS classes */
  className?: string
  /** Grid items */
  children?: ReactNode
}

/**
 * Grid - CSS Grid-based layout component
 *
 * @example
 * <Grid columns={3} gap="md">
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 *   <div>Item 3</div>
 * </Grid>
 */
export function Grid({
  columns = 1,
  rows,
  gap = 'md',
  padding,
  className,
  children,
}: GridProps) {
  const gridTemplateColumns =
    columns === 'auto'
      ? 'repeat(auto-fit, minmax(280px, 1fr))'
      : `repeat(${columns}, minmax(0, 1fr))`

  const gridTemplateRows = rows ? `repeat(${rows}, minmax(0, 1fr))` : undefined

  return (
    <div
      className={clsx(
        'grid',
        getGapClass(gap),
        getPaddingClass(padding),
        className
      )}
      style={{
        gridTemplateColumns,
        gridTemplateRows,
      }}
    >
      {children}
    </div>
  )
}
