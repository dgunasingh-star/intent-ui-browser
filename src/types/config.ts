/**
 * Component Configuration Types
 *
 * These types define the JSON structure that the LLM generates
 * and the Renderer consumes to build the UI.
 */

/** Data source configuration for fetching real data */
export interface DataConfig {
  /** Where to fetch data from */
  source?: 'mcp' | 'static'
  /** MCP query configuration */
  query?: {
    /** MCP tool name to call */
    tool: string
    /** Parameters to pass to the tool */
    params?: Record<string, unknown>
  }
  /** Static data (used when source is 'static') */
  static?: unknown
}

/** Core component configuration structure */
export interface ComponentConfig {
  /** Component name from the registry */
  component: string
  /** Component-specific configuration options */
  config: Record<string, unknown>
  /** Data binding configuration */
  data?: DataConfig
  /** Nested child components */
  children?: ComponentConfig[]
  /** Reference key for conversation context (e.g., "#1", "#2") */
  key?: string
}

/** Rendered component with resolved data */
export interface ResolvedComponentConfig extends Omit<ComponentConfig, 'data' | 'children'> {
  /** Resolved data (fetched from MCP or static) */
  resolvedData?: unknown
  /** Resolved children */
  children?: ResolvedComponentConfig[]
}

/** Props that all registered components receive */
export interface BaseComponentProps {
  /** The config object (component-specific options) */
  config?: Record<string, unknown>
  /** Resolved data from MCP or static */
  data?: unknown
  /** Child elements (rendered from children configs) */
  children?: React.ReactNode
  /** Additional CSS classes */
  className?: string
}
