import { ReactNode, Children } from 'react'
import clsx from 'clsx'
import { getGapClass, getPaddingClass, type SpacingKey } from '@/utils/layoutUtils'

export interface StackProps {
  /** Gap between items */
  gap?: SpacingKey
  /** Show dividers between items */
  dividers?: boolean
  /** Padding around the stack */
  padding?: SpacingKey
  /** Align items horizontally */
  align?: 'start' | 'center' | 'end' | 'stretch'
  /** Additional CSS classes */
  className?: string
  /** Stack items */
  children?: ReactNode
}

const alignClasses = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
}

/**
 * Stack - Vertical stack layout with optional dividers
 *
 * @example
 * <Stack gap="md" dividers>
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 *   <div>Item 3</div>
 * </Stack>
 */
export function Stack({
  gap = 'md',
  dividers = false,
  padding,
  align = 'stretch',
  className,
  children,
}: StackProps) {
  const childArray = Children.toArray(children)

  if (!dividers) {
    return (
      <div
        className={clsx(
          'flex flex-col',
          getGapClass(gap),
          getPaddingClass(padding),
          alignClasses[align],
          className
        )}
      >
        {children}
      </div>
    )
  }

  // Render with dividers between children
  return (
    <div
      className={clsx(
        'flex flex-col',
        getPaddingClass(padding),
        alignClasses[align],
        className
      )}
    >
      {childArray.map((child, index) => (
        <div key={index}>
          {index > 0 && (
            <div
              className="border-t border-border"
              style={{ marginTop: `var(--spacing-${gap}, 1rem)`, marginBottom: `var(--spacing-${gap}, 1rem)` }}
            />
          )}
          {child}
        </div>
      ))}
    </div>
  )
}
