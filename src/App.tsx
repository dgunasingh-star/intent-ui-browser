/**
 * Intent UI - Main Application
 *
 * Liquid UI Theme - Apple visionOS + iOS 18 + macOS Sequoia inspired design
 *
 * Layout:
 * - TopBar: App title, window controls
 * - ContextPanel: Recent queries, insights, metrics (left, collapsible)
 * - MainCanvas: Rendered components only
 * - BottomInputBar: Input field, mic button, submit button
 */

import { useState, useCallback, useRef, useEffect } from 'react'
import { ThemeProvider } from './context/ThemeContext'
import { processIntent, AgentResponse } from './engine'
import { EntityGrid, KanbanBoard, ComparisonMatrix } from './components/layout'
import { CardConfig } from './components/ui'
import { candidates } from './data/candidates'

// Seamless UX System
import { SeamlessProvider } from './seamless'

// ============================================
// Types
// ============================================

type AppPhase = 'idle' | 'processing' | 'ready' | 'error'

interface QueryHistoryItem {
  id: string
  query: string
  timestamp: number
  responseTime?: number
  source?: 'template' | 'agent'
}

// ============================================
// Default Configurations
// ============================================

const defaultCardConfig: CardConfig = {
  avatar: { field: 'photo', fallbackField: 'name', size: 'md' },
  title: { field: 'name' },
  subtitle: { field: 'currentRole' },
  badge: { field: 'status' },
  meta: [
    { field: 'appliedDate', format: 'date' },
    { field: 'yearsExperience', suffix: ' yrs exp' },
    { field: 'location' },
  ],
  tags: { field: 'skills', max: 3 },
}

// ============================================
// TopBar Component
// ============================================

interface TopBarProps {
  onToggleSidebar: () => void
  sidebarOpen: boolean
}

function TopBar({ onToggleSidebar, sidebarOpen }: TopBarProps) {
  return (
    <div className="drag-region h-14 flex items-center justify-between px-5 relative z-10">
      {/* Logo */}
      <div className="no-drag flex items-center">
        <img
          src="/images/logo.png"
          alt="Mind Weave"
          className="h-9 w-auto"
        />
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Sidebar toggle (subtle, separate from logo) */}
      <button
        onClick={onToggleSidebar}
        className="no-drag w-8 h-8 flex items-center justify-center rounded-lg transition-all mr-2"
        style={{ color: 'var(--text-tertiary)' }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'var(--glass-bg-hover)'
          e.currentTarget.style.color = 'var(--text-secondary)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent'
          e.currentTarget.style.color = 'var(--text-tertiary)'
        }}
        title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
      >
        <svg
          className={`w-4 h-4 transition-transform duration-300 ${sidebarOpen ? '' : 'rotate-180'}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
        </svg>
      </button>

      {/* Window controls */}
      <div className="no-drag flex items-center gap-1">
        <button
          onClick={() => window.electronAPI?.window.minimize()}
          className="w-7 h-7 flex items-center justify-center rounded-lg transition-all"
          style={{ color: 'var(--text-tertiary)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--glass-bg-hover)'
            e.currentTarget.style.color = 'var(--text-secondary)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent'
            e.currentTarget.style.color = 'var(--text-tertiary)'
          }}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" d="M20 12H4" />
          </svg>
        </button>
        <button
          onClick={() => window.electronAPI?.window.maximize()}
          className="w-7 h-7 flex items-center justify-center rounded-lg transition-all"
          style={{ color: 'var(--text-tertiary)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--glass-bg-hover)'
            e.currentTarget.style.color = 'var(--text-secondary)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent'
            e.currentTarget.style.color = 'var(--text-tertiary)'
          }}
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <rect x="4" y="4" width="16" height="16" rx="2" />
          </svg>
        </button>
        <button
          onClick={() => window.electronAPI?.window.close()}
          className="w-7 h-7 flex items-center justify-center rounded-lg transition-all"
          style={{ color: 'var(--text-tertiary)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--accent-red-glow)'
            e.currentTarget.style.color = 'var(--accent-red)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent'
            e.currentTarget.style.color = 'var(--text-tertiary)'
          }}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  )
}

// ============================================
// ContextPanel Component (Sidebar)
// ============================================

interface ContextPanelProps {
  isOpen: boolean
  onToggle: () => void
  queryHistory: QueryHistoryItem[]
  onQueryClick: (query: string) => void
}

function ContextPanel({
  isOpen,
  onToggle,
  queryHistory,
  onQueryClick,
}: ContextPanelProps) {
  return (
    <div
      className={`
        h-full transition-all duration-300 ease-out overflow-hidden
        ${isOpen ? 'w-[260px]' : 'w-0'}
      `}
    >
      <div
        className="w-[260px] h-full flex flex-col p-4 m-3 mr-0 rounded-2xl glass-floating overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3
            className="text-[12px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--accent-orange)', fontFamily: 'var(--font-family-body)' }}
          >
            Recent Queries
          </h3>
          <button
            onClick={onToggle}
            className="w-6 h-6 flex items-center justify-center rounded-md transition-all"
            style={{ color: 'var(--text-tertiary)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--glass-bg-hover)'
              e.currentTarget.style.color = 'var(--text-secondary)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent'
              e.currentTarget.style.color = 'var(--text-tertiary)'
            }}
            title="Collapse sidebar"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7" />
            </svg>
          </button>
        </div>

        {/* Query List */}
        <div className="flex-1 overflow-y-auto scrollbar-hide space-y-2">
          {queryHistory.length === 0 ? (
            <p className="text-[13px] text-center py-4" style={{ color: 'var(--text-tertiary)' }}>
              No recent queries
            </p>
          ) : (
            queryHistory.slice(0, 8).map((item) => (
              <button
                key={item.id}
                onClick={() => onQueryClick(item.query)}
                className="w-full text-left px-3 py-2.5 rounded-xl transition-all text-[13px] truncate"
                style={{
                  backgroundColor: 'var(--glass-bg)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                  fontFamily: 'var(--font-family-body)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--glass-bg-hover)'
                  e.currentTarget.style.borderColor = 'var(--border-default)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--glass-bg)'
                  e.currentTarget.style.borderColor = 'var(--border-subtle)'
                }}
              >
                {item.query}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

// ============================================
// TopInfoBar Component (Insights at top)
// ============================================

interface TopInfoBarProps {
  insights?: string
  thinking?: string
  responseTime?: number
  responseSource?: 'template' | 'agent'
}

function TopInfoBar({ insights, thinking, responseTime, responseSource }: TopInfoBarProps) {
  if (!insights && !thinking) return null

  return (
    <div className="px-6 pt-4 animate-fade-in">
      <div
        className="glass-floating p-4 max-w-4xl mx-auto"
        style={{ borderLeft: '3px solid var(--accent-orange)' }}
      >
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: 'var(--accent-orange-glow)' }}
          >
            <svg
              className="w-5 h-5"
              style={{ color: 'var(--accent-orange)' }}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
            </svg>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <span
                className="text-[12px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--accent-orange)' }}
              >
                Agent Insights
              </span>
              {responseTime !== undefined && (
                <div className="flex items-center gap-2">
                  <span
                    className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                    style={{
                      backgroundColor: responseSource === 'template' ? 'var(--accent-green-glow)' : 'var(--accent-blue-glow)',
                      color: responseSource === 'template' ? 'var(--accent-green)' : 'var(--accent-blue)',
                    }}
                  >
                    {responseSource === 'template' ? 'Template' : 'Agent'}
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
                    {responseTime < 1000 ? `${responseTime}ms` : `${(responseTime / 1000).toFixed(1)}s`}
                  </span>
                </div>
              )}
            </div>

            {thinking && (
              <p
                className="text-[12px] mb-1 italic"
                style={{ color: 'var(--text-tertiary)', fontFamily: 'var(--font-family-body)' }}
              >
                {thinking}
              </p>
            )}
            {insights && (
              <p
                className="text-[14px] leading-relaxed"
                style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-family-body)' }}
              >
                {insights}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// MainCanvas Component
// ============================================

interface MainCanvasProps {
  phase: AppPhase
  agentResponse: AgentResponse | null
  currentLayout?: string
  responseTime?: number
  responseSource?: 'template' | 'agent'
  errorMessage?: string
  onRetry: () => void
}

function MainCanvas({
  phase,
  agentResponse,
  currentLayout,
  responseTime,
  responseSource,
  errorMessage,
  onRetry,
}: MainCanvasProps) {
  // Empty state
  if (phase === 'idle') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center animate-fade-in">
        <div
          className="w-16 h-16 mb-6 rounded-2xl flex items-center justify-center"
          style={{ backgroundColor: 'var(--glass-bg)' }}
        >
          <svg
            className="w-8 h-8"
            style={{ color: 'var(--text-tertiary)' }}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
          </svg>
        </div>
        <p className="text-[15px]" style={{ color: 'var(--text-tertiary)' }}>
          Ask a question to get started
        </p>
      </div>
    )
  }

  // Loading state
  if (phase === 'processing') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center animate-fade-in">
        <div className="relative">
          <div
            className="w-12 h-12 rounded-full border-2"
            style={{ borderColor: 'var(--border-default)' }}
          />
          <div
            className="absolute inset-0 w-12 h-12 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: 'var(--accent-blue)', borderTopColor: 'transparent' }}
          />
        </div>
        <p className="mt-4 text-[13px]" style={{ color: 'var(--text-tertiary)' }}>
          Processing...
        </p>
      </div>
    )
  }

  // Error state
  if (phase === 'error') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 animate-fade-in">
        <div
          className="w-16 h-16 mb-4 rounded-2xl flex items-center justify-center"
          style={{ backgroundColor: 'var(--accent-red-glow)' }}
        >
          <svg
            className="w-8 h-8"
            style={{ color: 'var(--accent-red)' }}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <p className="mb-4 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
          {errorMessage || 'Something went wrong'}
        </p>
        <button
          onClick={onRetry}
          className="px-4 py-2 rounded-lg transition-all"
          style={{
            backgroundColor: 'var(--accent-blue)',
            color: 'white',
          }}
        >
          Try Again
        </button>
      </div>
    )
  }

  // Ready state - render content
  if (phase === 'ready' && agentResponse) {
    const { uiConfig, results } = agentResponse
    const layout = uiConfig.layout

    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Status pill */}
        {currentLayout && (
          <div className="flex justify-end p-4 pb-0">
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px]"
              style={{
                backgroundColor: 'var(--glass-bg)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-tertiary)',
              }}
            >
              <span>{currentLayout}</span>
              {responseSource && (
                <>
                  <span style={{ color: 'var(--border-default)' }}>•</span>
                  <span style={{ color: responseSource === 'template' ? 'var(--accent-green)' : 'var(--accent-blue)' }}>
                    {responseSource === 'template' ? 'Template' : 'Agent'}
                  </span>
                </>
              )}
              {responseTime !== undefined && (
                <>
                  <span style={{ color: 'var(--border-default)' }}>•</span>
                  <span>{responseTime < 1000 ? `${responseTime}ms` : `${(responseTime / 1000).toFixed(1)}s`}</span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Content area */}
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-6xl mx-auto animate-materialize">
            {layout === 'EntityGrid' && (
              <EntityGrid
                items={results.length > 0 ? results : candidates as unknown as Record<string, unknown>[]}
                cardConfig={uiConfig.cardConfig || defaultCardConfig}
                title={uiConfig.title}
                subtitle={uiConfig.subtitle}
                columns="auto"
                selectable
              />
            )}

            {layout === 'KanbanBoard' && (
              <>
                {uiConfig.title && (
                  <div className="mb-4">
                    <h2 className="text-[20px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {uiConfig.title}
                    </h2>
                    {uiConfig.subtitle && (
                      <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                        {uiConfig.subtitle}
                      </p>
                    )}
                  </div>
                )}
                <KanbanBoard
                  items={results.length > 0 ? results : candidates as unknown as Record<string, unknown>[]}
                  groupByField={(uiConfig.config?.groupByField as string) || 'status'}
                  columns={(uiConfig.config?.columns as string[]) || ['Applied', 'Screening', 'Interview', 'Offer', 'Hired']}
                  cardConfig={uiConfig.cardConfig || defaultCardConfig}
                  showCounts
                />
              </>
            )}

            {layout === 'ComparisonMatrix' && uiConfig.comparisonConfig && (
              <>
                {uiConfig.title && (
                  <div className="mb-4">
                    <h2 className="text-[20px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {uiConfig.title}
                    </h2>
                    {uiConfig.subtitle && (
                      <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                        {uiConfig.subtitle}
                      </p>
                    )}
                  </div>
                )}
                <ComparisonMatrix
                  columns={uiConfig.comparisonConfig.columns}
                  rows={uiConfig.comparisonConfig.rows}
                  cells={uiConfig.comparisonConfig.cells}
                  cellType="progressBar"
                  highlightBest={(uiConfig.config?.highlightBest as boolean) ?? true}
                  showAvatars
                  groupByCategory
                />
              </>
            )}

            {/* Fallback for other layouts */}
            {!['EntityGrid', 'KanbanBoard', 'ComparisonMatrix'].includes(layout) && (
              <EntityGrid
                items={results.length > 0 ? results : candidates as unknown as Record<string, unknown>[]}
                cardConfig={uiConfig.cardConfig || defaultCardConfig}
                title={uiConfig.title || 'Results'}
                columns="auto"
              />
            )}
          </div>
        </div>
      </div>
    )
  }

  return null
}

// ============================================
// BottomInputBar Component
// ============================================

interface BottomInputBarProps {
  onSubmit: (text: string) => void
  disabled?: boolean
}

function BottomInputBar({ onSubmit, disabled }: BottomInputBarProps) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (value.trim() && !disabled) {
      onSubmit(value.trim())
      setValue('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <div className="py-5 px-6 flex justify-center relative z-10">
      <form
        onSubmit={handleSubmit}
        className="input-floating flex items-end gap-4 w-full max-w-4xl p-4"
      >
        <div className="flex-1 relative">
          <textarea
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder="Ask anything about your candidates..."
            rows={1}
            className="w-full px-5 py-4 rounded-xl text-[15px] transition-all disabled:opacity-50 focus:outline-none resize-none"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-family-body)',
              minHeight: '56px',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent-orange)'
              e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-orange-glow)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
              e.currentTarget.style.boxShadow = 'none'
            }}
          />
        </div>

        {/* Microphone button */}
        <button
          type="button"
          className="w-12 h-12 flex items-center justify-center rounded-xl transition-all flex-shrink-0"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            color: 'var(--text-tertiary)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--glass-bg-hover)'
            e.currentTarget.style.color = 'var(--accent-orange)'
            e.currentTarget.style.borderColor = 'var(--accent-orange)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
            e.currentTarget.style.color = 'var(--text-tertiary)'
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)'
          }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
          </svg>
        </button>

        {/* Submit button */}
        <button
          type="submit"
          disabled={!value.trim() || disabled}
          className="w-12 h-12 flex items-center justify-center rounded-xl transition-all disabled:opacity-40 flex-shrink-0"
          style={{
            backgroundColor: !value.trim() || disabled ? 'rgba(255, 255, 255, 0.08)' : 'var(--accent-orange)',
            border: `1px solid ${!value.trim() || disabled ? 'rgba(255, 255, 255, 0.12)' : 'var(--accent-orange)'}`,
            color: !value.trim() || disabled ? 'var(--text-tertiary)' : 'white',
            boxShadow: !value.trim() || disabled ? 'none' : '0 4px 20px var(--accent-orange-glow)',
          }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
          </svg>
        </button>
      </form>
    </div>
  )
}

// ============================================
// Main App Content
// ============================================

function AppContent() {
  const [phase, setPhase] = useState<AppPhase>('idle')
  const [agentResponse, setAgentResponse] = useState<AgentResponse | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [queryHistory, setQueryHistory] = useState<QueryHistoryItem[]>([])
  const [contextPanelOpen, setContextPanelOpen] = useState(true)
  const [responseTime, setResponseTime] = useState<number | undefined>()
  const [responseSource, setResponseSource] = useState<'template' | 'agent' | undefined>()
  const lastQueryRef = useRef('')

  const handleSubmit = useCallback(async (text: string) => {
    lastQueryRef.current = text
    setErrorMessage('')

    // Handle clear/reset
    if (text.toLowerCase().includes('clear') || text.toLowerCase().includes('reset')) {
      setPhase('idle')
      setAgentResponse(null)
      setResponseTime(undefined)
      setResponseSource(undefined)
      return
    }

    setPhase('processing')
    const startTime = performance.now()

    try {
      const response = await processIntent(text)
      const elapsed = Math.round(performance.now() - startTime)

      setAgentResponse(response)
      setResponseTime(elapsed)
      setResponseSource(elapsed < 100 ? 'template' : 'agent')
      setPhase('ready')

      // Add to history
      setQueryHistory(prev => [
        {
          id: Date.now().toString(),
          query: text,
          timestamp: Date.now(),
          responseTime: elapsed,
          source: elapsed < 100 ? 'template' : 'agent',
        },
        ...prev.slice(0, 9),
      ])
    } catch (error) {
      console.error('Failed to process intent:', error)
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong')
      setPhase('error')
    }
  }, [])

  const handleRetry = useCallback(() => {
    if (lastQueryRef.current) {
      handleSubmit(lastQueryRef.current)
    } else {
      setPhase('idle')
    }
  }, [handleSubmit])

  const handleQueryClick = useCallback((query: string) => {
    handleSubmit(query)
  }, [handleSubmit])

  return (
    <div className="h-screen flex flex-col bg-mesh-gradient">
      <TopBar
        onToggleSidebar={() => setContextPanelOpen(!contextPanelOpen)}
        sidebarOpen={contextPanelOpen}
      />

      <div className="flex flex-1 overflow-hidden">
        <ContextPanel
          isOpen={contextPanelOpen}
          onToggle={() => setContextPanelOpen(!contextPanelOpen)}
          queryHistory={queryHistory}
          onQueryClick={handleQueryClick}
        />

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top Info Bar (Agent Insights) */}
          <TopInfoBar
            insights={agentResponse?.insights}
            thinking={agentResponse?.thinking}
            responseTime={responseTime}
            responseSource={responseSource}
          />

          {/* Main Canvas */}
          <MainCanvas
            phase={phase}
            agentResponse={agentResponse}
            currentLayout={agentResponse?.uiConfig.layout}
            responseTime={responseTime}
            responseSource={responseSource}
            errorMessage={errorMessage}
            onRetry={handleRetry}
          />
        </div>
      </div>

      <BottomInputBar
        onSubmit={handleSubmit}
        disabled={phase === 'processing'}
      />
    </div>
  )
}

// ============================================
// App Root
// ============================================

function App() {
  return (
    <ThemeProvider>
      <SeamlessProvider>
        <AppContent />
      </SeamlessProvider>
    </ThemeProvider>
  )
}

export default App
