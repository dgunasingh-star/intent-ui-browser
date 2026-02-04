import { ReactNode } from 'react'
import clsx from 'clsx'
import {
  getGapClass,
  getPaddingClass,
  alignClasses,
  justifyClasses,
  directionClasses,
  type SpacingKey,
} from '@/utils/layoutUtils'

type Direction = 'row' | 'row-reverse' | 'column' | 'column-reverse'
type Align = 'start' | 'center' | 'end' | 'stretch' | 'baseline'
type Justify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'

export interface FlexProps {
  /** Flex direction */
  direction?: Direction
  /** Align items (cross axis) */
  align?: Align
  /** Justify content (main axis) */
  justify?: Justify
  /** Enable flex wrap */
  wrap?: boolean
  /** Gap between items */
  gap?: SpacingKey
  /** Padding around the container */
  padding?: SpacingKey
  /** Make flex container inline */
  inline?: boolean
  /** Additional CSS classes */
  className?: string
  /** Flex items */
  children?: ReactNode
}

/**
 * Flex - Flexbox wrapper component
 *
 * @example
 * <Flex direction="row" align="center" gap="md">
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 * </Flex>
 */
export function Flex({
  direction = 'row',
  align,
  justify,
  wrap = false,
  gap,
  padding,
  inline = false,
  className,
  children,
}: FlexProps) {
  return (
    <div
      className={clsx(
        inline ? 'inline-flex' : 'flex',
        directionClasses[direction],
        align && alignClasses[align],
        justify && justifyClasses[justify],
        wrap && 'flex-wrap',
        getGapClass(gap),
        getPaddingClass(padding),
        className
      )}
    >
      {children}
    </div>
  )
}
