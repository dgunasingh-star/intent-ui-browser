/**
 * Seamless UX System - Type Definitions
 *
 * Defines all types for the seamless transition system including phases,
 * skeleton variants, parsed intents, and hook interfaces.
 */

/**
 * Phases of the seamless UX flow
 * - idle: No active request
 * - acknowledging: Brief confirmation shown (~50ms)
 * - loading: Skeleton shown while fetching data
 * - streaming: Items appearing progressively
 * - complete: All items loaded, full interactivity
 */
export type SeamlessPhase =
  | 'idle'
  | 'acknowledging'
  | 'loading'
  | 'streaming'
  | 'complete'

/**
 * Skeleton card variants for different entity types
 */
export type SkeletonVariant = 'candidate' | 'job' | 'metric' | 'generic'

/**
 * Skeleton template configuration
 */
export interface SkeletonTemplate {
  variant: SkeletonVariant
  count: number
  columns?: 1 | 2 | 3 | 'auto'
  hint?: string
}

/**
 * Parsed user intent
 */
export interface ParsedIntent {
  action: 'view' | 'compare' | 'filter' | 'search' | 'pipeline'
  entity: 'candidates' | 'jobs' | 'metrics' | 'pipeline'
  limit?: number
  filters?: Record<string, unknown>
  raw: string
}

/**
 * Performance metrics for the seamless flow
 */
export interface PerformanceMetrics {
  intentReceived: number
  acknowledgmentShown: number
  skeletonShown: number
  firstContentAt: number
  completeAt: number
  totalDuration: number
}

/**
 * Interaction capability stages
 */
export type InteractionCapability =
  | 'click'
  | 'hover'
  | 'actions'
  | 'drag'
  | 'keyboard'

/**
 * Stage definition for progressive interactivity
 */
export interface InteractionStage {
  capability: InteractionCapability
  delayMs: number
}

/**
 * Options for useSeamless hook
 */
export interface UseSeamlessOptions<TData, TIntent extends ParsedIntent = ParsedIntent> {
  /**
   * Function to fetch data based on parsed intent
   */
  fetchData: (intent: TIntent) => Promise<TData[]>

  /**
   * Function to determine skeleton template from intent
   */
  getTemplate: (intent: TIntent) => SkeletonTemplate

  /**
   * Function to parse raw input into structured intent
   */
  parseIntent: (input: string) => TIntent

  /**
   * Optional callback when first item is received
   */
  onFirstItem?: (item: TData) => void

  /**
   * Optional callback when all items are loaded
   */
  onComplete?: (items: TData[], metrics: PerformanceMetrics) => void

  /**
   * Enable debug logging
   */
  debug?: boolean
}

/**
 * Return value from useSeamless hook
 */
export interface UseSeamlessReturn<TData, TIntent extends ParsedIntent = ParsedIntent> {
  /**
   * Current phase of the seamless flow
   */
  phase: SeamlessPhase

  /**
   * Items that have been loaded (progressive)
   */
  items: TData[]

  /**
   * Parsed intent from the last request
   */
  intent: TIntent | null

  /**
   * Current skeleton template
   */
  template: SkeletonTemplate | null

  /**
   * Performance metrics
   */
  metrics: PerformanceMetrics | null

  /**
   * Check if an interaction capability is currently enabled
   */
  canInteract: (capability: InteractionCapability) => boolean

  /**
   * Process a new intent
   */
  process: (input: string) => Promise<void>

  /**
   * Reset to idle state
   */
  reset: () => void

  /**
   * Whether items are still loading
   */
  isLoading: boolean

  /**
   * Whether all items have been loaded
   */
  isComplete: boolean

  /**
   * Error if something went wrong
   */
  error: Error | null
}

/**
 * Context value for SeamlessProvider
 */
export interface SeamlessContextValue {
  /**
   * Global animation settings
   */
  animationEnabled: boolean
  setAnimationEnabled: (enabled: boolean) => void

  /**
   * Debug mode for metrics display
   */
  debugMode: boolean
  setDebugMode: (enabled: boolean) => void

  /**
   * Reduced motion preference
   */
  reducedMotion: boolean
}

/**
 * Props for progressive data hook
 */
export interface UseProgressiveDataOptions<T> {
  /**
   * Data source - array or async iterable
   */
  data: T[] | AsyncIterable<T> | null

  /**
   * Delay between items when simulating streaming
   */
  staggerDelay?: number

  /**
   * Callback when first item arrives
   */
  onFirstItem?: (item: T) => void

  /**
   * Callback when all items loaded
   */
  onComplete?: (items: T[]) => void

  /**
   * Enable streaming simulation for arrays
   */
  simulateStreaming?: boolean
}

/**
 * Return value from useProgressiveData hook
 */
export interface UseProgressiveDataReturn<T> {
  items: T[]
  isLoading: boolean
  isComplete: boolean
  hasItems: boolean
}
