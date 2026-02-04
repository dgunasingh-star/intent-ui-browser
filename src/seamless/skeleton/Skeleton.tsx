/**
 * Seamless UX System - Skeleton Primitives
 *
 * Base skeleton components with shimmer animation.
 * Uses CSS animations from index.css for performance.
 */

import { ReactNode } from 'react'
import clsx from 'clsx'

interface SkeletonProps {
  className?: string
  width?: string | number
  height?: string | number
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'full'
  animate?: boolean
  children?: ReactNode
}

const roundedClasses = {
  none: 'rounded-none',
  sm: 'rounded',
  md: 'rounded-lg',
  lg: 'rounded-xl',
  full: 'rounded-full',
}

/**
 * Base skeleton component with shimmer animation
 */
export function Skeleton({
  className,
  width,
  height,
  rounded = 'md',
  animate = true,
  children,
}: SkeletonProps) {
  const style: React.CSSProperties = {}
  if (width) style.width = typeof width === 'number' ? `${width}px` : width
  if (height) style.height = typeof height === 'number' ? `${height}px` : height

  return (
    <div
      className={clsx(
        'bg-[var(--color-surface-glass)]',
        roundedClasses[rounded],
        animate && 'animate-shimmer',
        className
      )}
      style={style}
    >
      {children}
    </div>
  )
}

interface SkeletonTextProps {
  lines?: number
  className?: string
  animate?: boolean
  lastLineWidth?: string
}

/**
 * Skeleton for text content with multiple lines
 */
export function SkeletonText({
  lines = 1,
  className,
  animate = true,
  lastLineWidth = '75%',
}: SkeletonTextProps) {
  return (
    <div className={clsx('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          height={14}
          width={i === lines - 1 && lines > 1 ? lastLineWidth : '100%'}
          rounded="sm"
          animate={animate}
        />
      ))}
    </div>
  )
}

interface SkeletonAvatarProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  animate?: boolean
}

const avatarSizes = {
  sm: 32,
  md: 40,
  lg: 48,
  xl: 64,
}

/**
 * Skeleton for avatar/profile images
 */
export function SkeletonAvatar({
  size = 'md',
  className,
  animate = true,
}: SkeletonAvatarProps) {
  const dimension = avatarSizes[size]
  return (
    <Skeleton
      width={dimension}
      height={dimension}
      rounded="full"
      animate={animate}
      className={className}
    />
  )
}

interface SkeletonButtonProps {
  width?: string | number
  className?: string
  animate?: boolean
}

/**
 * Skeleton for buttons
 */
export function SkeletonButton({
  width = 80,
  className,
  animate = true,
}: SkeletonButtonProps) {
  return (
    <Skeleton
      width={width}
      height={36}
      rounded="lg"
      animate={animate}
      className={className}
    />
  )
}

interface SkeletonBadgeProps {
  width?: string | number
  className?: string
  animate?: boolean
}

/**
 * Skeleton for badges/tags
 */
export function SkeletonBadge({
  width = 60,
  className,
  animate = true,
}: SkeletonBadgeProps) {
  return (
    <Skeleton
      width={width}
      height={24}
      rounded="full"
      animate={animate}
      className={className}
    />
  )
}
