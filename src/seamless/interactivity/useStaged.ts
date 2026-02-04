/**
 * Seamless UX System - Staged Interactivity Hook
 *
 * Manages progressive enabling of interaction capabilities.
 */

import { useState, useRef, useCallback, useEffect } from 'react'
import type { InteractionStage, InteractionCapability } from '../types'
import { DEFAULT_STAGES } from './stages'

interface UseStagedOptions {
  /**
   * Custom stages configuration
   */
  stages?: InteractionStage[]
  /**
   * Callback when a capability becomes enabled
   */
  onCapabilityEnabled?: (capability: InteractionCapability) => void
}

interface UseStagedReturn {
  /**
   * Start the staged interactivity progression
   */
  start: () => void
  /**
   * Check if a capability is currently enabled
   */
  canInteract: (capability: InteractionCapability) => boolean
  /**
   * Reset all capabilities to disabled
   */
  reset: () => void
  /**
   * Set of currently enabled capabilities
   */
  enabledCapabilities: Set<InteractionCapability>
  /**
   * Whether staging has started
   */
  isActive: boolean
  /**
   * Elapsed time since start
   */
  elapsedMs: number
}

/**
 * Hook for managing staged interaction capabilities
 */
export function useStaged({
  stages = DEFAULT_STAGES,
  onCapabilityEnabled,
}: UseStagedOptions = {}): UseStagedReturn {
  const [enabledCapabilities, setEnabledCapabilities] = useState<Set<InteractionCapability>>(
    new Set()
  )
  const [isActive, setIsActive] = useState(false)
  const [elapsedMs, setElapsedMs] = useState(0)
  const startTimeRef = useRef<number | null>(null)
  const timeoutsRef = useRef<number[]>([])
  const rafRef = useRef<number | null>(null)

  // Clear all timeouts and animation frame
  const cleanup = useCallback(() => {
    timeoutsRef.current.forEach(window.clearTimeout)
    timeoutsRef.current = []
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  // Reset to initial state
  const reset = useCallback(() => {
    cleanup()
    setEnabledCapabilities(new Set())
    setIsActive(false)
    setElapsedMs(0)
    startTimeRef.current = null
  }, [cleanup])

  // Start staged progression
  const start = useCallback(() => {
    reset()
    setIsActive(true)
    startTimeRef.current = performance.now()

    // Schedule capability enablements
    stages.forEach(({ capability, delayMs }) => {
      const timeout = window.setTimeout(() => {
        setEnabledCapabilities((prev) => {
          const next = new Set(prev)
          next.add(capability)
          return next
        })
        onCapabilityEnabled?.(capability)
      }, delayMs)
      timeoutsRef.current.push(timeout)
    })

    // Track elapsed time
    const updateElapsed = () => {
      if (startTimeRef.current !== null) {
        setElapsedMs(performance.now() - startTimeRef.current)
        rafRef.current = requestAnimationFrame(updateElapsed)
      }
    }
    rafRef.current = requestAnimationFrame(updateElapsed)
  }, [stages, reset, onCapabilityEnabled])

  // Check if capability is enabled
  const canInteract = useCallback(
    (capability: InteractionCapability): boolean => {
      return enabledCapabilities.has(capability)
    },
    [enabledCapabilities]
  )

  // Cleanup on unmount
  useEffect(() => {
    return cleanup
  }, [cleanup])

  return {
    start,
    canInteract,
    reset,
    enabledCapabilities,
    isActive,
    elapsedMs,
  }
}
