/**
 * Layout Utilities
 *
 * Tailwind class mappings for layout components.
 */

export type SpacingKey = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

// Gap classes
const gapClasses: Record<SpacingKey, string> = {
  none: 'gap-0',
  xs: 'gap-1',
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
  xl: 'gap-8',
  '2xl': 'gap-12',
}

// Padding classes
const paddingClasses: Record<SpacingKey, string> = {
  none: 'p-0',
  xs: 'p-1',
  sm: 'p-2',
  md: 'p-4',
  lg: 'p-6',
  xl: 'p-8',
  '2xl': 'p-12',
}

export function getGapClass(gap?: SpacingKey): string {
  return gap ? gapClasses[gap] : ''
}

export function getPaddingClass(padding?: SpacingKey): string {
  return padding ? paddingClasses[padding] : ''
}

// Flex direction classes
export const directionClasses = {
  row: 'flex-row',
  'row-reverse': 'flex-row-reverse',
  column: 'flex-col',
  'column-reverse': 'flex-col-reverse',
} as const

// Align items classes
export const alignClasses = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
} as const

// Justify content classes
export const justifyClasses = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
  evenly: 'justify-evenly',
} as const
