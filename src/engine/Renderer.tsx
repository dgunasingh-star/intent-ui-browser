/**
 * Renderer Engine
 *
 * Converts ComponentConfig JSON into React elements using the component registry.
 * This is the core of the intent-driven UI system.
 */

import { ReactNode, useMemo } from 'react'
import { getComponent, hasComponent } from '@/registry'
import type { ComponentConfig } from '@/types/config'

export interface RendererProps {
  /** Component configuration to render */
  config: ComponentConfig
  /** Optional key for React reconciliation */
  keyPrefix?: string
}

/**
 * Error boundary fallback for failed component renders
 */
function ErrorFallback({ componentName, error }: { componentName: string; error?: string }) {
  return (
    <div className="p-4 border border-danger/30 bg-danger/5 rounded-lg">
      <p className="text-danger font-medium">Failed to render: {componentName}</p>
      {error && <p className="text-sm text-gray-600 mt-1">{error}</p>}
    </div>
  )
}

/**
 * Unknown component fallback
 */
function UnknownComponent({ componentName }: { componentName: string }) {
  return (
    <div className="p-4 border-2 border-dashed border-warning/50 bg-warning/5 rounded-lg text-center">
      <p className="text-warning font-medium">Unknown component: {componentName}</p>
      <p className="text-sm text-gray-500 mt-1">
        This component is not registered. Check the registry.
      </p>
    </div>
  )
}

/**
 * Render children configs recursively
 */
function renderChildren(children: ComponentConfig[] | undefined, keyPrefix: string): ReactNode {
  if (!children || children.length === 0) {
    return null
  }

  return children.map((childConfig, index) => (
    <Renderer
      key={childConfig.key || `${keyPrefix}-${index}`}
      config={childConfig}
      keyPrefix={`${keyPrefix}-${index}`}
    />
  ))
}

/**
 * Renderer - Converts component config JSON to React elements
 *
 * @example
 * const config = {
 *   component: 'Grid',
 *   config: { columns: 3, gap: 'md' },
 *   children: [
 *     { component: 'Text', config: { content: 'Hello' } }
 *   ]
 * }
 *
 * <Renderer config={config} />
 */
export function Renderer({ config, keyPrefix = 'root' }: RendererProps) {
  // Memoize component lookup
  const Component = useMemo(() => {
    if (!hasComponent(config.component)) {
      return null
    }
    return getComponent(config.component)
  }, [config.component])

  // Handle unknown components
  if (!Component) {
    return <UnknownComponent componentName={config.component} />
  }

  try {
    // Render children recursively
    const renderedChildren = renderChildren(config.children, keyPrefix)

    // Spread config properties and pass children
    // Layout components expect specific props, so we pass config as individual props
    // and also as a config object for components that expect it
    const props = {
      ...config.config,
      config: config.config,
      data: config.data?.static, // For now, just pass static data
      children: renderedChildren,
    }

    return <Component {...props} />
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return <ErrorFallback componentName={config.component} error={errorMessage} />
  }
}

/**
 * Render a list of component configs
 */
export function RenderList({ configs }: { configs: ComponentConfig[] }) {
  return (
    <>
      {configs.map((config, index) => (
        <Renderer
          key={config.key || `list-${index}`}
          config={config}
          keyPrefix={`list-${index}`}
        />
      ))}
    </>
  )
}

/**
 * Type guard to check if a value is a valid ComponentConfig
 */
export function isComponentConfig(value: unknown): value is ComponentConfig {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const obj = value as Record<string, unknown>
  return (
    typeof obj.component === 'string' &&
    (obj.config === undefined || typeof obj.config === 'object')
  )
}

/**
 * Parse and validate a JSON string as ComponentConfig
 */
export function parseConfig(json: string): ComponentConfig | null {
  try {
    const parsed = JSON.parse(json)
    if (isComponentConfig(parsed)) {
      return parsed
    }
    console.error('Invalid component config structure')
    return null
  } catch (error) {
    console.error('Failed to parse component config:', error)
    return null
  }
}
