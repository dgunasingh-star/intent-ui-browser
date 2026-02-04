/**
 * Component Config Schemas
 *
 * JSON Schema definitions for each component's configuration.
 * Used for validation and to inform the LLM about available options.
 */

export interface PropertySchema {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object'
  description?: string
  enum?: string[]
  default?: unknown
  items?: PropertySchema
}

export interface ComponentSchema {
  name: string
  description: string
  properties: Record<string, PropertySchema>
  required?: string[]
}

// Layout Components
export const gridSchema: ComponentSchema = {
  name: 'Grid',
  description: 'CSS Grid layout with configurable columns and gaps',
  properties: {
    columns: {
      type: 'number',
      description: 'Number of columns (1-12), or "auto" for auto-fit',
      default: 1,
    },
    rows: {
      type: 'number',
      description: 'Number of rows (optional)',
    },
    gap: {
      type: 'string',
      enum: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'],
      description: 'Gap between grid items',
      default: 'md',
    },
    padding: {
      type: 'string',
      enum: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'],
      description: 'Padding around the grid',
    },
  },
}

export const flexSchema: ComponentSchema = {
  name: 'Flex',
  description: 'Flexbox container with direction, alignment, and wrapping',
  properties: {
    direction: {
      type: 'string',
      enum: ['row', 'row-reverse', 'column', 'column-reverse'],
      default: 'row',
    },
    align: {
      type: 'string',
      enum: ['start', 'center', 'end', 'stretch', 'baseline'],
      description: 'Align items on cross axis',
    },
    justify: {
      type: 'string',
      enum: ['start', 'center', 'end', 'between', 'around', 'evenly'],
      description: 'Justify content on main axis',
    },
    wrap: {
      type: 'boolean',
      description: 'Allow items to wrap',
      default: false,
    },
    gap: {
      type: 'string',
      enum: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'],
    },
  },
}

export const stackSchema: ComponentSchema = {
  name: 'Stack',
  description: 'Vertical stack layout with optional dividers',
  properties: {
    gap: {
      type: 'string',
      enum: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'],
      default: 'md',
    },
    dividers: {
      type: 'boolean',
      description: 'Show dividers between items',
      default: false,
    },
    align: {
      type: 'string',
      enum: ['start', 'center', 'end', 'stretch'],
      default: 'stretch',
    },
  },
}

export const modalSchema: ComponentSchema = {
  name: 'Modal',
  description: 'Overlay dialog with backdrop and animations',
  properties: {
    open: {
      type: 'boolean',
      description: 'Whether the modal is visible',
    },
    size: {
      type: 'string',
      enum: ['sm', 'md', 'lg', 'xl', 'full'],
      default: 'md',
    },
    closable: {
      type: 'boolean',
      description: 'Whether the modal can be closed',
      default: true,
    },
    backdrop: {
      type: 'boolean',
      description: 'Close on backdrop click',
      default: true,
    },
  },
  required: ['open'],
}

export const splitSchema: ComponentSchema = {
  name: 'Split',
  description: 'Two-panel layout with configurable ratio',
  properties: {
    ratio: {
      type: 'array',
      description: 'Ratio of panels as [first, second], e.g., [1, 2]',
      default: [1, 1],
    },
    direction: {
      type: 'string',
      enum: ['horizontal', 'vertical'],
      default: 'horizontal',
    },
    gap: {
      type: 'string',
      enum: ['none', 'sm', 'md', 'lg'],
      default: 'none',
    },
  },
}

// Text component (simple wrapper for text content)
export const textSchema: ComponentSchema = {
  name: 'Text',
  description: 'Simple text display component',
  properties: {
    content: {
      type: 'string',
      description: 'Text content to display',
    },
    className: {
      type: 'string',
      description: 'Additional CSS classes',
    },
  },
  required: ['content'],
}

// All schemas
export const schemas: Record<string, ComponentSchema> = {
  Grid: gridSchema,
  Flex: flexSchema,
  Stack: stackSchema,
  Modal: modalSchema,
  Split: splitSchema,
  Text: textSchema,
}

/**
 * Generate a schema summary for LLM prompts
 */
export function generateSchemaPrompt(): string {
  const lines = ['## Available Components\n']

  for (const [name, schema] of Object.entries(schemas)) {
    lines.push(`### ${name}`)
    lines.push(schema.description)
    lines.push('\nProperties:')

    for (const [prop, propSchema] of Object.entries(schema.properties)) {
      const required = schema.required?.includes(prop) ? ' (required)' : ''
      const enumVals = propSchema.enum ? ` [${propSchema.enum.join(', ')}]` : ''
      const defaultVal = propSchema.default !== undefined ? ` (default: ${propSchema.default})` : ''
      lines.push(`- ${prop}: ${propSchema.type}${enumVals}${defaultVal}${required}`)
      if (propSchema.description) {
        lines.push(`  ${propSchema.description}`)
      }
    }
    lines.push('')
  }

  return lines.join('\n')
}
