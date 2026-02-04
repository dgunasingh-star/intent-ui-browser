import { ReactNode, Children } from 'react'
import clsx from 'clsx'

type Direction = 'horizontal' | 'vertical'

export interface SplitProps {
  /** Ratio of the two panels (e.g., [1, 2] for 1:2 ratio) */
  ratio?: [number, number]
  /** Split direction */
  direction?: Direction
  /** Whether the split is resizable (future feature) */
  resizable?: boolean
  /** Gap between panels */
  gap?: 'none' | 'sm' | 'md' | 'lg'
  /** Additional CSS classes */
  className?: string
  /** Must have exactly 2 children */
  children?: ReactNode
}

const gapClasses = {
  none: 'gap-0',
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
}

/**
 * Split - Two-panel layout component
 *
 * @example
 * <Split ratio={[1, 2]} direction="horizontal">
 *   <div>Sidebar</div>
 *   <div>Main Content</div>
 * </Split>
 */
export function Split({
  ratio = [1, 1],
  direction = 'horizontal',
  resizable = false,
  gap = 'none',
  className,
  children,
}: SplitProps) {
  const childArray = Children.toArray(children)

  if (childArray.length !== 2) {
    console.warn('Split component expects exactly 2 children')
  }

  const [first, second] = childArray
  const [firstRatio, secondRatio] = ratio

  const isHorizontal = direction === 'horizontal'
  const gridTemplate = isHorizontal
    ? { gridTemplateColumns: `${firstRatio}fr ${secondRatio}fr` }
    : { gridTemplateRows: `${firstRatio}fr ${secondRatio}fr` }

  return (
    <div
      className={clsx(
        'grid h-full',
        gapClasses[gap],
        className
      )}
      style={gridTemplate}
      data-resizable={resizable}
    >
      <div className="min-w-0 min-h-0 overflow-auto">{first}</div>
      <div className="min-w-0 min-h-0 overflow-auto">{second}</div>
    </div>
  )
}
