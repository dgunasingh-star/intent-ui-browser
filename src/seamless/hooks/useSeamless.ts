/**
 * Seamless UX System - Main Hook
 *
 * Orchestrates the entire seamless UX flow:
 * idle → acknowledging → loading → streaming → complete
 */

import { useState, useCallback, useRef } from 'react'
import type {
  SeamlessPhase,
  ParsedIntent,
  SkeletonTemplate,
  PerformanceMetrics,
  UseSeamlessOptions,
  UseSeamlessReturn,
  InteractionCapability,
} from '../types'
import { useProgressiveData } from '../progressive/useProgressiveData'
import { useStaged } from '../interactivity/useStaged'
import { TIMING, createTimingTracker } from '../utils/timing'

/**
 * Main hook for seamless UX flow
 */
export function useSeamless<TData, TIntent extends ParsedIntent = ParsedIntent>({
  fetchData,
  getTemplate,
  parseIntent,
  onFirstItem,
  onComplete,
  debug = false,
}: UseSeamlessOptions<TData, TIntent>): UseSeamlessReturn<TData, TIntent> {
  const [phase, setPhase] = useState<SeamlessPhase>('idle')
  const [intent, setIntent] = useState<TIntent | null>(null)
  const [template, setTemplate] = useState<SkeletonTemplate | null>(null)
  const [rawData, setRawData] = useState<TData[] | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null)

  const timingRef = useRef(createTimingTracker())
  const acknowledgeTimeoutRef = useRef<number | null>(null)
  const skeletonTimeoutRef = useRef<number | null>(null)

  // Store callbacks in refs to avoid effect re-triggers
  const onFirstItemRef = useRef(onFirstItem)
  const onCompleteRef = useRef(onComplete)
  const debugRef = useRef(debug)
  onFirstItemRef.current = onFirstItem
  onCompleteRef.current = onComplete
  debugRef.current = debug

  // Staged interactivity
  const staged = useStaged({
    onCapabilityEnabled: (capability) => {
      if (debugRef.current) {
        console.log(`[Seamless] Capability enabled: ${capability}`)
      }
    },
  })

  // Memoized callbacks for progressive data to prevent effect re-runs
  const handleFirstItem = useCallback((item: TData) => {
    timingRef.current.mark('firstContent')
    setPhase('streaming')
    staged.start()
    onFirstItemRef.current?.(item)

    if (debugRef.current) {
      console.log(`[Seamless] First content at ${timingRef.current.get('firstContent')}ms`)
    }
  }, [staged])

  const handleComplete = useCallback((items: TData[]) => {
    timingRef.current.mark('complete')
    setPhase('complete')

    const allMetrics: PerformanceMetrics = {
      intentReceived: 0,
      acknowledgmentShown: timingRef.current.get('acknowledgment'),
      skeletonShown: timingRef.current.get('skeleton'),
      firstContentAt: timingRef.current.get('firstContent'),
      completeAt: timingRef.current.get('complete'),
      totalDuration: timingRef.current.elapsed(),
    }

    setMetrics(allMetrics)
    onCompleteRef.current?.(items, allMetrics)

    if (debugRef.current) {
      console.log('[Seamless] Complete. Metrics:', allMetrics)
    }
  }, [])

  // Progressive data loading
  const progressiveData = useProgressiveData<TData>({
    data: rawData,
    staggerDelay: TIMING.staggerDelay,
    simulateStreaming: true,
    onFirstItem: handleFirstItem,
    onComplete: handleComplete,
  })

  // Clear all timeouts
  const clearTimeouts = useCallback(() => {
    if (acknowledgeTimeoutRef.current !== null) {
      window.clearTimeout(acknowledgeTimeoutRef.current)
      acknowledgeTimeoutRef.current = null
    }
    if (skeletonTimeoutRef.current !== null) {
      window.clearTimeout(skeletonTimeoutRef.current)
      skeletonTimeoutRef.current = null
    }
  }, [])

  // Reset to idle state
  const reset = useCallback(() => {
    clearTimeouts()
    setPhase('idle')
    setIntent(null)
    setTemplate(null)
    setRawData(null)
    setError(null)
    setMetrics(null)
    staged.reset()
    timingRef.current = createTimingTracker()
  }, [clearTimeouts, staged])

  // Process a new intent
  const process = useCallback(
    async (input: string) => {
      reset()
      timingRef.current = createTimingTracker()

      if (debug) {
        console.log('[Seamless] Processing:', input)
      }

      try {
        // Parse intent
        const parsedIntent = parseIntent(input)
        setIntent(parsedIntent)

        // Get skeleton template
        const skeletonTemplate = getTemplate(parsedIntent)
        setTemplate(skeletonTemplate)

        // Phase 1: Acknowledgment (immediate)
        setPhase('acknowledging')
        timingRef.current.mark('acknowledgment')

        if (debug) {
          console.log(`[Seamless] Acknowledging at ${timingRef.current.get('acknowledgment')}ms`)
        }

        // Phase 2: Skeleton (after brief acknowledgment)
        skeletonTimeoutRef.current = window.setTimeout(() => {
          setPhase('loading')
          timingRef.current.mark('skeleton')

          if (debug) {
            console.log(`[Seamless] Skeleton at ${timingRef.current.get('skeleton')}ms`)
          }
        }, TIMING.acknowledgment)

        // Fetch data
        const data = await fetchData(parsedIntent)
        timingRef.current.mark('dataReceived')

        if (debug) {
          console.log(`[Seamless] Data received at ${timingRef.current.get('dataReceived')}ms`)
        }

        // Clear skeleton timeout if data arrived early
        clearTimeouts()

        // Ensure we show skeleton briefly even if data is instant
        const elapsed = timingRef.current.elapsed()
        if (elapsed < TIMING.skeleton) {
          setPhase('loading')
          await new Promise((resolve) =>
            setTimeout(resolve, TIMING.skeleton - elapsed)
          )
        }

        // Trigger progressive loading
        setRawData(data)
      } catch (err) {
        console.error('[Seamless] Error:', err)
        setError(err instanceof Error ? err : new Error(String(err)))
        setPhase('idle')
        clearTimeouts()
      }
    },
    [reset, parseIntent, getTemplate, fetchData, clearTimeouts, debug]
  )

  // Check interaction capability
  const canInteract = useCallback(
    (capability: InteractionCapability): boolean => {
      return staged.canInteract(capability)
    },
    [staged]
  )

  return {
    phase,
    items: progressiveData.items,
    intent,
    template,
    metrics,
    canInteract,
    process,
    reset,
    isLoading: progressiveData.isLoading || phase === 'loading' || phase === 'acknowledging',
    isComplete: progressiveData.isComplete && phase === 'complete',
    error,
  }
}
