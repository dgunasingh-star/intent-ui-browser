/**
 * Tabs Layout
 *
 * Tabbed content navigation for organizing related content.
 * Each tab can contain any children components.
 * Theme-aware with glass panel styling.
 *
 * Example: "Show candidate profile with tabs for Overview, Experience, Skills"
 */

import { useState, ReactNode, CSSProperties } from 'react'

export interface TabItem {
  /** Unique tab identifier */
  id: string
  /** Display label */
  label: string
  /** Optional icon (emoji or component) */
  icon?: ReactNode
  /** Tab content */
  content: ReactNode
  /** Disabled state */
  disabled?: boolean
  /** Badge count */
  badge?: number
}

export interface TabsProps {
  /** Tab definitions */
  tabs: TabItem[]
  /** Initially active tab ID */
  defaultTab?: string
  /** Controlled active tab */
  activeTab?: string
  /** Callback when tab changes */
  onTabChange?: (tabId: string) => void
  /** Tab style variant */
  variant?: 'underline' | 'pills' | 'boxed'
  /** Tab alignment */
  align?: 'start' | 'center' | 'stretch'
  /** Size variant */
  size?: 'sm' | 'md' | 'lg'
  /** Additional className for container */
  className?: string
  /** Additional className for content area */
  contentClassName?: string
}

// Get variant styles using CSS variables
function getVariantStyles(variant: 'underline' | 'pills' | 'boxed', isActive: boolean): {
  container: CSSProperties
  tab: CSSProperties
} {
  switch (variant) {
    case 'underline':
      return {
        container: { borderBottom: '1px solid var(--color-surface-border)' },
        tab: isActive
          ? {
              borderBottom: '2px solid var(--color-accent)',
              color: 'var(--color-accent)',
              marginBottom: '-1px',
            }
          : {
              borderBottom: '2px solid transparent',
              color: 'var(--color-text-muted)',
            },
      }
    case 'pills':
      return {
        container: {
          backgroundColor: 'var(--color-surface-solid)',
          padding: '4px',
          borderRadius: '12px',
        },
        tab: isActive
          ? {
              backgroundColor: 'var(--color-surface-glass)',
              color: 'var(--color-text-primary)',
              boxShadow: 'var(--shadow-sm)',
            }
          : {
              color: 'var(--color-text-muted)',
            },
      }
    case 'boxed':
      return {
        container: {
          border: '1px solid var(--color-surface-border)',
          borderRadius: '12px 12px 0 0',
          overflow: 'hidden',
        },
        tab: isActive
          ? {
              backgroundColor: 'var(--color-surface-glass)',
              color: 'var(--color-text-primary)',
            }
          : {
              backgroundColor: 'var(--color-surface-solid)',
              color: 'var(--color-text-muted)',
            },
      }
  }
}

const alignClasses = {
  start: 'justify-start',
  center: 'justify-center',
  stretch: 'justify-stretch',
}

const sizeClasses = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
}

export function Tabs({
  tabs,
  defaultTab,
  activeTab: controlledActiveTab,
  onTabChange,
  variant = 'underline',
  align = 'start',
  size = 'md',
  className = '',
  contentClassName = '',
}: TabsProps) {
  const [internalActiveTab, setInternalActiveTab] = useState(
    defaultTab || tabs[0]?.id || ''
  )

  const activeTab = controlledActiveTab ?? internalActiveTab

  const handleTabClick = (tabId: string) => {
    if (tabs.find(t => t.id === tabId)?.disabled) return

    if (!controlledActiveTab) {
      setInternalActiveTab(tabId)
    }
    onTabChange?.(tabId)
  }

  const activeContent = tabs.find(t => t.id === activeTab)?.content
  const containerStyles = getVariantStyles(variant, false).container

  return (
    <div className={`w-full ${className}`}>
      {/* Tab List */}
      <div
        className={`flex ${alignClasses[align]}`}
        style={containerStyles}
        role="tablist"
      >
        {tabs.map(tab => {
          const isActive = tab.id === activeTab
          const isDisabled = tab.disabled
          const tabStyles = getVariantStyles(variant, isActive).tab

          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              aria-disabled={isDisabled}
              onClick={() => handleTabClick(tab.id)}
              className={`
                py-3 px-4 transition-all
                ${sizeClasses[size]}
                ${isActive ? 'font-medium' : ''}
                ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                ${align === 'stretch' ? 'flex-1 text-center' : ''}
                ${variant === 'pills' ? 'rounded-lg' : ''}
                flex items-center gap-2
              `}
              style={tabStyles}
              onMouseEnter={(e) => {
                if (!isActive && !isDisabled) {
                  e.currentTarget.style.color = 'var(--color-text-secondary)'
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.color = 'var(--color-text-muted)'
                }
              }}
            >
              {tab.icon && <span className="flex-shrink-0">{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className="ml-1 px-1.5 py-0.5 text-xs rounded-full"
                  style={{
                    backgroundColor: isActive
                      ? 'var(--color-accent-glow)'
                      : 'var(--color-surface-solid)',
                    color: isActive
                      ? 'var(--color-accent)'
                      : 'var(--color-text-muted)',
                  }}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Tab Content */}
      <div
        role="tabpanel"
        className={`mt-4 ${contentClassName}`}
      >
        {activeContent}
      </div>
    </div>
  )
}

export default Tabs
