/**
 * Seamless UX System - Progressive List
 *
 * Core streaming list component using framer-motion for
 * smooth item animations and exit transitions.
 */

import { ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import clsx from 'clsx'
import { cardVariants, listVariants } from './animations'

interface ProgressiveListProps<T> {
  /**
   * Array of items to render
   */
  items: T[]
  /**
   * Function to extract unique key from item
   */
  keyExtractor: (item: T, index: number) => string | number
  /**
   * Render function for each item
   */
  renderItem: (item: T, index: number) => ReactNode
  /**
   * Number of columns
   */
  columns?: 1 | 2 | 3 | 'auto'
  /**
   * Enable hover animations
   */
  enableHover?: boolean
  /**
   * Enable tap animations
   */
  enableTap?: boolean
  /**
   * Additional class name
   */
  className?: string
  /**
   * Additional class name for items
   */
  itemClassName?: string
  /**
   * Gap between items
   */
  gap?: 'sm' | 'md' | 'lg'
}

const columnClasses = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  auto: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
}

const gapClasses = {
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
}

/**
 * Progressive list with framer-motion animations
 */
export function ProgressiveList<T>({
  items,
  keyExtractor,
  renderItem,
  columns = 3,
  enableHover = false,
  enableTap = false,
  className,
  itemClassName,
  gap = 'md',
}: ProgressiveListProps<T>) {
  return (
    <motion.div
      className={clsx('grid', columnClasses[columns], gapClasses[gap], className)}
      variants={listVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <AnimatePresence mode="popLayout">
        {items.map((item, index) => (
          <motion.div
            key={keyExtractor(item, index)}
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            whileHover={enableHover ? 'hover' : undefined}
            whileTap={enableTap ? 'tap' : undefined}
            layout
            className={itemClassName}
          >
            {renderItem(item, index)}
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  )
}

/**
 * Simple progressive wrapper for single items
 */
interface ProgressiveItemProps {
  children: ReactNode
  show?: boolean
  enableHover?: boolean
  enableTap?: boolean
  className?: string
}

export function ProgressiveItem({
  children,
  show = true,
  enableHover = false,
  enableTap = false,
  className,
}: ProgressiveItemProps) {
  return (
    <AnimatePresence mode="wait">
      {show && (
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          whileHover={enableHover ? 'hover' : undefined}
          whileTap={enableTap ? 'tap' : undefined}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
