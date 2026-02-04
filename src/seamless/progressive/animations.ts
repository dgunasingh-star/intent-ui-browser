/**
 * Seamless UX System - Framer Motion Animations
 *
 * Animation variants for progressive list rendering.
 */

import type { Variants } from 'framer-motion'
import { TIMING, DURATION, SPRING } from '../utils/timing'

/**
 * Card animation variants for list items
 */
export const cardVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
    scale: 0.97,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: DURATION.normal,
      ease: [0.2, 0.8, 0.2, 1], // materialize easing
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: {
      duration: DURATION.fast,
    },
  },
  hover: {
    y: -2,
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
    transition: {
      duration: DURATION.fast,
    },
  },
  tap: {
    scale: 0.98,
    transition: {
      duration: DURATION.instant,
    },
  },
}

/**
 * List container variants with stagger children
 */
export const listVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: TIMING.staggerDelay / 1000, // convert to seconds
      delayChildren: 0.05,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      staggerChildren: 0.02,
      staggerDirection: -1,
    },
  },
}

/**
 * Fade variants for simple opacity transitions
 */
export const fadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: DURATION.normal },
  },
  exit: {
    opacity: 0,
    transition: { duration: DURATION.fast },
  },
}

/**
 * Slide up variants
 */
export const slideUpVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.normal,
      ease: [0.2, 0.8, 0.2, 1],
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: {
      duration: DURATION.fast,
    },
  },
}

/**
 * Scale variants for modal-like elements
 */
export const scaleVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.9,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: SPRING.gentle,
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: {
      duration: DURATION.fast,
    },
  },
}

/**
 * Get custom stagger timing for a specific index
 */
export function getItemTransition(index: number, baseDelay = TIMING.staggerDelay) {
  return {
    duration: DURATION.normal,
    delay: (index * baseDelay) / 1000,
    ease: [0.2, 0.8, 0.2, 1],
  }
}
