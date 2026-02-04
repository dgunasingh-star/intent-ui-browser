/**
 * Seamless UX System - Skeleton Card
 *
 * Pre-styled skeleton cards for different entity types.
 */

import clsx from 'clsx'
import { Skeleton, SkeletonAvatar, SkeletonText, SkeletonBadge } from './Skeleton'
import type { SkeletonVariant } from '../types'
import { getStaggerStyle } from '../utils/timing'

interface SkeletonCardProps {
  variant?: SkeletonVariant
  index?: number
  className?: string
  animate?: boolean
}

/**
 * Candidate skeleton card - matches CandidateCard layout
 */
function CandidateSkeletonCard({ animate, className }: { animate: boolean; className?: string }) {
  return (
    <div
      className={clsx(
        'p-4 rounded-xl',
        'bg-[var(--color-surface-glass)]',
        'border border-[var(--color-surface-border)]',
        className
      )}
    >
      {/* Header: Avatar + Name/Role + Badge */}
      <div className="flex items-start gap-3 mb-3">
        <SkeletonAvatar size="lg" animate={animate} />
        <div className="flex-1 min-w-0">
          <Skeleton width="70%" height={18} rounded="sm" animate={animate} className="mb-2" />
          <Skeleton width="50%" height={14} rounded="sm" animate={animate} />
        </div>
        <SkeletonBadge width={70} animate={animate} />
      </div>

      {/* Meta info row */}
      <div className="flex items-center gap-3 mb-3">
        <Skeleton width={80} height={12} rounded="sm" animate={animate} />
        <Skeleton width={60} height={12} rounded="sm" animate={animate} />
        <Skeleton width={70} height={12} rounded="sm" animate={animate} />
      </div>

      {/* Skills tags */}
      <div className="flex gap-2">
        <SkeletonBadge width={50} animate={animate} />
        <SkeletonBadge width={65} animate={animate} />
        <SkeletonBadge width={45} animate={animate} />
      </div>
    </div>
  )
}

/**
 * Job skeleton card
 */
function JobSkeletonCard({ animate, className }: { animate: boolean; className?: string }) {
  return (
    <div
      className={clsx(
        'p-4 rounded-xl',
        'bg-[var(--color-surface-glass)]',
        'border border-[var(--color-surface-border)]',
        className
      )}
    >
      {/* Header: Title + Status */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <Skeleton width="80%" height={20} rounded="sm" animate={animate} className="mb-2" />
          <Skeleton width="40%" height={14} rounded="sm" animate={animate} />
        </div>
        <SkeletonBadge width={80} animate={animate} />
      </div>

      {/* Description */}
      <SkeletonText lines={2} animate={animate} className="mb-3" />

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Skeleton width={100} height={12} rounded="sm" animate={animate} />
          <Skeleton width={80} height={12} rounded="sm" animate={animate} />
        </div>
        <Skeleton width={40} height={24} rounded="full" animate={animate} />
      </div>
    </div>
  )
}

/**
 * Metric skeleton card
 */
function MetricSkeletonCard({ animate, className }: { animate: boolean; className?: string }) {
  return (
    <div
      className={clsx(
        'p-4 rounded-xl',
        'bg-[var(--color-surface-glass)]',
        'border border-[var(--color-surface-border)]',
        className
      )}
    >
      {/* Icon placeholder */}
      <Skeleton width={40} height={40} rounded="lg" animate={animate} className="mb-3" />

      {/* Value */}
      <Skeleton width="60%" height={32} rounded="sm" animate={animate} className="mb-2" />

      {/* Label */}
      <Skeleton width="80%" height={14} rounded="sm" animate={animate} />
    </div>
  )
}

/**
 * Generic skeleton card
 */
function GenericSkeletonCard({ animate, className }: { animate: boolean; className?: string }) {
  return (
    <div
      className={clsx(
        'p-4 rounded-xl',
        'bg-[var(--color-surface-glass)]',
        'border border-[var(--color-surface-border)]',
        className
      )}
    >
      <Skeleton width="75%" height={18} rounded="sm" animate={animate} className="mb-3" />
      <SkeletonText lines={3} animate={animate} />
    </div>
  )
}

/**
 * Skeleton card component with variant support
 */
export function SkeletonCard({
  variant = 'generic',
  index = 0,
  className,
  animate = true,
}: SkeletonCardProps) {
  const staggerStyle = getStaggerStyle(index)
  const cardClassName = clsx('opacity-0 animate-fade-in', className)

  const cardProps = { animate, className: cardClassName }

  const card = (() => {
    switch (variant) {
      case 'candidate':
        return <CandidateSkeletonCard {...cardProps} />
      case 'job':
        return <JobSkeletonCard {...cardProps} />
      case 'metric':
        return <MetricSkeletonCard {...cardProps} />
      default:
        return <GenericSkeletonCard {...cardProps} />
    }
  })()

  return (
    <div style={staggerStyle}>
      {card}
    </div>
  )
}
