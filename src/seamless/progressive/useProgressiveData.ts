/**
 * Seamless UX System - Progressive Data Hook
 *
 * Manages streaming/progressive data loading with staggered item arrival.
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import type { UseProgressiveDataOptions, UseProgressiveDataReturn } from '../types'
import { TIMING } from '../utils/timing'

/**
 * Hook for progressive data loading with streaming simulation
 */
export function useProgressiveData<T>({
  data,
  staggerDelay = TIMING.staggerDelay,
  onFirstItem,
  onComplete,
  simulateStreaming = true,
}: UseProgressiveDataOptions<T>): UseProgressiveDataReturn<T> {
  const [items, setItems] = useState<T[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const firstItemCalledRef = useRef(false)
  const timeoutsRef = useRef<number[]>([])

  // Store callbacks in refs to avoid effect re-triggers
  const onFirstItemRef = useRef(onFirstItem)
  const onCompleteRef = useRef(onComplete)
  onFirstItemRef.current = onFirstItem
  onCompleteRef.current = onComplete

  // Clear all pending timeouts
  const clearTimeouts = useCallback(() => {
    timeoutsRef.current.forEach(window.clearTimeout)
    timeoutsRef.current = []
  }, [])

  // Reset state
  const reset = useCallback(() => {
    clearTimeouts()
    setItems([])
    setIsLoading(false)
    setIsComplete(false)
    firstItemCalledRef.current = false
  }, [clearTimeouts])

  useEffect(() => {
    console.log('[useProgressiveData] Effect running, data:', Array.isArray(data) ? data.length : (data ? 'AsyncIterable' : 'null'))

    // Reset on new data
    reset()

    if (!data) {
      console.log('[useProgressiveData] No data, returning early')
      return
    }

    setIsLoading(true)

    // Handle array data
    if (Array.isArray(data)) {
      console.log('[useProgressiveData] Processing array of', data.length, 'items')

      if (data.length === 0) {
        setIsLoading(false)
        setIsComplete(true)
        onCompleteRef.current?.([])
        return
      }

      if (!simulateStreaming) {
        // Load all at once
        console.log('[useProgressiveData] Loading all at once (no streaming)')
        setItems(data)
        setIsLoading(false)
        setIsComplete(true)
        if (data.length > 0) {
          onFirstItemRef.current?.(data[0])
        }
        onCompleteRef.current?.(data)
        return
      }

      // Simulate streaming with staggered arrival
      console.log('[useProgressiveData] Setting up staggered timeouts with delay:', staggerDelay)
      const loadedItems: T[] = []

      data.forEach((item, index) => {
        const timeout = window.setTimeout(() => {
          loadedItems.push(item)
          console.log('[useProgressiveData] Adding item', index + 1, 'of', data.length)
          setItems([...loadedItems])

          // First item callback
          if (index === 0 && !firstItemCalledRef.current) {
            firstItemCalledRef.current = true
            console.log('[useProgressiveData] Calling onFirstItem')
            onFirstItemRef.current?.(item)
          }

          // Complete callback
          if (index === data.length - 1) {
            console.log('[useProgressiveData] All items loaded, calling onComplete')
            setIsLoading(false)
            setIsComplete(true)
            onCompleteRef.current?.(loadedItems)
          }
        }, index * staggerDelay)

        timeoutsRef.current.push(timeout)
      })

      // Return cleanup function for array data
      return () => {
        console.log('[useProgressiveData] Array cleanup running, clearing', timeoutsRef.current.length, 'timeouts')
        clearTimeouts()
      }
    }

    // Handle async iterable
    const loadFromIterable = async () => {
      const loadedItems: T[] = []

      try {
        for await (const item of data) {
          loadedItems.push(item)
          setItems([...loadedItems])

          if (!firstItemCalledRef.current) {
            firstItemCalledRef.current = true
            onFirstItemRef.current?.(item)
          }

          // Small delay between items for visual effect
          await new Promise((resolve) => setTimeout(resolve, staggerDelay))
        }
      } finally {
        setIsLoading(false)
        setIsComplete(true)
        onCompleteRef.current?.(loadedItems)
      }
    }

    loadFromIterable()

    return () => {
      console.log('[useProgressiveData] Cleanup running, clearing', timeoutsRef.current.length, 'timeouts')
      clearTimeouts()
    }
  }, [data, staggerDelay, simulateStreaming, reset, clearTimeouts])

  return {
    items,
    isLoading,
    isComplete,
    hasItems: items.length > 0,
  }
}
