/**
 * Seamless UX System - Timing Constants
 *
 * Animation timing and easing curves for consistent UX.
 */

/**
 * Timing constants in milliseconds
 */
export const TIMING = {
  /** Time before showing acknowledgment */
  acknowledgment: 50,

  /** Time before showing skeleton */
  skeleton: 100,

  /** Target time for first content to appear */
  firstContent: 200,

  /** Delay between streaming items */
  staggerDelay: 30,

  /** Target total completion time */
  complete: 500,

  /** Time to enable full interactivity */
  fullInteractivity: 600,

  /** Acknowledgment display duration */
  acknowledgmentDuration: 150,

  /** Skeleton fade-out duration */
  skeletonFadeOut: 200,
} as const

/**
 * CSS easing curves
 */
export const EASING = {
  /** Standard ease for most animations */
  default: 'cubic-bezier(0.4, 0, 0.2, 1)',

  /** Ease-in for exits */
  in: 'cubic-bezier(0.4, 0, 1, 1)',

  /** Ease-out for entrances */
  out: 'cubic-bezier(0, 0, 0.2, 1)',

  /** Bouncy for playful animations */
  bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',

  /** Spring-like for natural motion */
  spring: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',

  /** Smooth for subtle transitions */
  smooth: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
} as const

/**
 * Framer-motion compatible spring configurations
 */
export const SPRING = {
  /** Gentle spring for cards */
  gentle: {
    type: 'spring' as const,
    stiffness: 300,
    damping: 30,
  },

  /** Snappy spring for quick feedback */
  snappy: {
    type: 'spring' as const,
    stiffness: 500,
    damping: 25,
  },

  /** Bouncy spring for playful motion */
  bouncy: {
    type: 'spring' as const,
    stiffness: 400,
    damping: 10,
  },
} as const

/**
 * Duration presets in seconds (for framer-motion)
 */
export const DURATION = {
  instant: 0.1,
  fast: 0.15,
  normal: 0.25,
  slow: 0.4,
  verySlow: 0.6,
} as const

/**
 * Calculate stagger delay for a given index
 */
export function getStaggerDelay(index: number, baseDelay = TIMING.staggerDelay): number {
  return index * baseDelay
}

/**
 * Calculate animation delay style for CSS stagger
 */
export function getStaggerStyle(index: number, baseDelay = TIMING.staggerDelay): React.CSSProperties {
  return {
    animationDelay: `${getStaggerDelay(index, baseDelay)}ms`,
  }
}

/**
 * Performance timing helper
 */
export function createTimingTracker() {
  const start = performance.now()
  const marks: Record<string, number> = {}

  return {
    mark(name: string) {
      marks[name] = performance.now() - start
    },
    get(name: string): number {
      return marks[name] ?? 0
    },
    elapsed(): number {
      return performance.now() - start
    },
    getAll() {
      return { ...marks, total: this.elapsed() }
    },
  }
}
