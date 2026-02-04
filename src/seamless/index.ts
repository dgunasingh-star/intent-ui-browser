/**
 * Seamless UX System - Main Exports
 *
 * A hybrid animation system for perceived performance:
 * - CSS/Tailwind: Skeletons, shimmer, fade-in, stagger effects
 * - Framer-motion: ProgressiveList with AnimatePresence, layout animations
 *
 * Usage:
 * ```tsx
 * import { SeamlessProvider, useSeamless, SkeletonList, ProgressiveList, Acknowledgment } from './seamless'
 *
 * function App() {
 *   const seamless = useSeamless({
 *     fetchData: async (intent) => fetchCandidates(intent),
 *     getTemplate: (intent) => ({ variant: 'candidate', count: 10, columns: 3 }),
 *     parseIntent: (input) => ({ action: 'view', entity: 'candidates', raw: input })
 *   })
 *
 *   return (
 *     <SeamlessProvider>
 *       {seamless.phase === 'acknowledging' && <Acknowledgment show message="Finding candidates..." />}
 *       {seamless.phase === 'loading' && <SkeletonList show count={10} variant="candidate" />}
 *       {(seamless.phase === 'streaming' || seamless.phase === 'complete') && (
 *         <ProgressiveList
 *           items={seamless.items}
 *           keyExtractor={(item) => item.id}
 *           renderItem={(item) => <CandidateCard candidate={item} />}
 *           enableHover={seamless.canInteract('hover')}
 *         />
 *       )}
 *     </SeamlessProvider>
 *   )
 * }
 * ```
 */

// Provider
export { SeamlessProvider, useSeamlessContext } from './SeamlessProvider'

// Main hook
export { useSeamless } from './hooks'

// Acknowledgment
export { Acknowledgment } from './acknowledgment'

// Skeleton components
export {
  Skeleton,
  SkeletonText,
  SkeletonAvatar,
  SkeletonButton,
  SkeletonBadge,
  SkeletonCard,
  SkeletonList,
  ContextHint,
} from './skeleton'

// Progressive rendering
export {
  ProgressiveList,
  ProgressiveItem,
  useProgressiveData,
  cardVariants,
  listVariants,
  fadeVariants,
  slideUpVariants,
  scaleVariants,
  getItemTransition,
} from './progressive'

// Interactivity
export {
  useStaged,
  DEFAULT_STAGES,
  FAST_STAGES,
  IMMEDIATE_STAGES,
  getCapabilityDelay,
  isCapabilityEnabled,
} from './interactivity'

// Utilities
export { TIMING, EASING, SPRING, DURATION, getStaggerDelay, getStaggerStyle, createTimingTracker } from './utils/timing'

// Types
export type {
  SeamlessPhase,
  SkeletonVariant,
  SkeletonTemplate,
  ParsedIntent,
  PerformanceMetrics,
  InteractionCapability,
  InteractionStage,
  UseSeamlessOptions,
  UseSeamlessReturn,
  SeamlessContextValue,
  UseProgressiveDataOptions,
  UseProgressiveDataReturn,
} from './types'
