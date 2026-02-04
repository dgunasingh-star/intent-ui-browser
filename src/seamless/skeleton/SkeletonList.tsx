/**
 * Seamless UX System - Skeleton List
 *
 * Grid of skeleton cards with staggered animation.
 */

import clsx from 'clsx'
import { SkeletonCard } from './SkeletonCard'
import { ContextHint } from './ContextHint'
import type { SkeletonVariant } from '../types'

interface SkeletonListProps {
  /**
   * Whether to show the skeleton list
   */
  show: boolean
  /**
   * Number of skeleton cards to show
   */
  count?: number
  /**
   * Skeleton variant type
   */
  variant?: SkeletonVariant
  /**
   * Number of columns
   */
  columns?: 1 | 2 | 3 | 'auto'
  /**
   * Optional hint message
   */
  hint?: string
  /**
   * Additional class name
   */
  className?: string
}

const columnClasses = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  auto: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
}

/**
 * Grid of skeleton cards with staggered fade-in animation
 */
export function SkeletonList({
  show,
  count = 6,
  variant = 'candidate',
  columns = 3,
  hint,
  className,
}: SkeletonListProps) {
  if (!show) return null

  return (
    <div className={clsx('p-6', className)}>
      {hint && (
        <ContextHint message={hint} variant="loading" className="mb-4" />
      )}

      <div className={clsx('grid gap-4', columnClasses[columns])}>
        {Array.from({ length: count }).map((_, index) => (
          <SkeletonCard
            key={index}
            variant={variant}
            index={index}
          />
        ))}
      </div>
    </div>
  )
}
