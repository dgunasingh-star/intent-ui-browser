/**
 * Seamless UX System - Provider
 *
 * Global context provider for seamless animation settings.
 */

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import type { SeamlessContextValue } from './types'

const SeamlessContext = createContext<SeamlessContextValue | null>(null)

interface SeamlessProviderProps {
  children: ReactNode
  /**
   * Initial animation enabled state
   */
  initialAnimationEnabled?: boolean
  /**
   * Initial debug mode state
   */
  initialDebugMode?: boolean
}

/**
 * Provider for seamless UX global settings
 */
export function SeamlessProvider({
  children,
  initialAnimationEnabled = true,
  initialDebugMode = false,
}: SeamlessProviderProps) {
  const [animationEnabled, setAnimationEnabled] = useState(initialAnimationEnabled)
  const [debugMode, setDebugMode] = useState(initialDebugMode)
  const [reducedMotion, setReducedMotion] = useState(false)

  // Detect reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mediaQuery.matches)

    const handler = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches)
    }

    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [])

  const value: SeamlessContextValue = {
    animationEnabled: animationEnabled && !reducedMotion,
    setAnimationEnabled,
    debugMode,
    setDebugMode,
    reducedMotion,
  }

  return (
    <SeamlessContext.Provider value={value}>
      {children}
    </SeamlessContext.Provider>
  )
}

/**
 * Hook to access seamless context
 */
export function useSeamlessContext(): SeamlessContextValue {
  const context = useContext(SeamlessContext)
  if (!context) {
    // Return defaults if used outside provider
    return {
      animationEnabled: true,
      setAnimationEnabled: () => {},
      debugMode: false,
      setDebugMode: () => {},
      reducedMotion: false,
    }
  }
  return context
}
