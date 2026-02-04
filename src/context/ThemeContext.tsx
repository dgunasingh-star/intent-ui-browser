/**
 * Theme Context (Simplified)
 *
 * Liquid UI is the only theme - no switching needed.
 * This provides compatibility with existing components that expect theme context.
 */

import { createContext, useContext, ReactNode } from 'react'

// Status colors for components
const statusColors = {
  applied: 'var(--status-applied-text)',
  screening: 'var(--status-screening-text)',
  interview: 'var(--status-interview-text)',
  offer: 'var(--status-offer-text)',
  hired: 'var(--status-hired-text)',
  rejected: 'var(--status-rejected-text)',
}

interface ThemeContextType {
  themeName: string
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

interface ThemeProviderProps {
  children: ReactNode
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const value = { themeName: 'liquid' }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext)
  if (!context) {
    return { themeName: 'liquid' }
  }
  return context
}

// Utility hook for getting status colors
export function useStatusColor(status: string): string {
  const normalizedStatus = status.toLowerCase().replace(/\s+/g, '')
  return (statusColors as Record<string, string>)[normalizedStatus] || 'var(--text-tertiary)'
}

// Legacy export for compatibility
export const themes = { liquid: { name: 'liquid' } }

export default ThemeContext
