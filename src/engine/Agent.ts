/**
 * Agent - The Brain of Intent UI
 *
 * This module connects to Claude API and:
 * 1. Sends user intent + available data
 * 2. Receives analyzed results + UI configuration
 * 3. Returns structured response for rendering
 */

import Anthropic from '@anthropic-ai/sdk'
import { SYSTEM_PROMPT, buildUserMessage } from './AgentPrompt'
import { candidates } from '@/data/candidates'
import type { ComparisonColumn, ComparisonRow, ComparisonCell, HighlightColor } from '@/components/layout'
import type { CardConfig } from '@/components/ui'

// Types for Agent responses
export interface AgentUIConfig {
  layout: 'EntityGrid' | 'KanbanBoard' | 'ComparisonMatrix' | 'Stack' | 'Split' | 'Tabs' | 'Grid'
  config: Record<string, unknown>
  cardConfig?: CardConfig
  comparisonConfig?: {
    columns: ComparisonColumn[]
    rows: ComparisonRow[]
    cells: ComparisonCell[]
    highlightColor?: HighlightColor
  }
  title?: string
  subtitle?: string
}

export interface AgentResponse {
  thinking: string
  results: Record<string, unknown>[]
  insights: string
  uiConfig: AgentUIConfig
}

// Initialize Anthropic client
// API key will be loaded from VITE_ANTHROPIC_API_KEY environment variable
let anthropicClient: Anthropic | null = null

function getClient(): Anthropic {
  if (!anthropicClient) {
    const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
    if (!apiKey) {
      throw new Error('VITE_ANTHROPIC_API_KEY not found in environment variables. Please add it to your .env file.')
    }
    anthropicClient = new Anthropic({
      apiKey,
      dangerouslyAllowBrowser: true, // Required for browser-side usage
    })
  }
  return anthropicClient
}

/**
 * Execute the agent with user intent
 */
export async function execute(userIntent: string): Promise<AgentResponse> {
  const client = getClient()

  // Build the message with data context
  const userMessage = buildUserMessage(userIntent, candidates)

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        { role: 'user', content: userMessage }
      ]
    })

    // Extract text content from response
    const textContent = response.content.find(block => block.type === 'text')
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text response from Claude')
    }

    // Parse JSON response
    const parsed = parseAgentResponse(textContent.text)
    return parsed
  } catch (error) {
    console.error('Agent execution error:', error)
    throw error
  }
}

/**
 * Parse and validate Claude's JSON response
 */
function parseAgentResponse(text: string): AgentResponse {
  // Try to extract JSON from the response (in case there's any extra text)
  let jsonStr = text.trim()

  // If response is wrapped in markdown code blocks, extract it
  const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (jsonMatch) {
    jsonStr = jsonMatch[1].trim()
  }

  try {
    const parsed = JSON.parse(jsonStr)

    // Validate required fields
    if (!parsed.uiConfig || !parsed.uiConfig.layout) {
      throw new Error('Invalid response: missing uiConfig.layout')
    }

    // Ensure results is an array
    if (!Array.isArray(parsed.results)) {
      parsed.results = []
    }

    // Provide defaults
    return {
      thinking: parsed.thinking || '',
      results: parsed.results,
      insights: parsed.insights || '',
      uiConfig: {
        layout: parsed.uiConfig.layout,
        config: parsed.uiConfig.config || {},
        cardConfig: parsed.uiConfig.cardConfig,
        comparisonConfig: parsed.uiConfig.comparisonConfig,
        title: parsed.uiConfig.title,
        subtitle: parsed.uiConfig.subtitle,
      }
    }
  } catch (parseError) {
    console.error('Failed to parse agent response:', text)
    throw new Error(`Failed to parse agent response: ${parseError}`)
  }
}

/**
 * Fallback response when API fails
 * Uses simple keyword matching as backup
 */
export function getFallbackResponse(userIntent: string): AgentResponse {
  const lower = userIntent.toLowerCase()

  // Default EntityGrid response
  let layout: AgentUIConfig['layout'] = 'EntityGrid'
  let config: Record<string, unknown> = { columns: 'auto', gap: 'md' }

  if (lower.includes('compare')) {
    layout = 'ComparisonMatrix'
    config = { highlightBest: true, highlightColor: 'green' }
  } else if (lower.includes('kanban') || lower.includes('pipeline') || lower.includes('board')) {
    layout = 'KanbanBoard'
    config = { groupByField: 'status', showCounts: true }
  } else if (lower.includes('dashboard') || lower.includes('stats') || lower.includes('metrics')) {
    layout = 'Stack'
    config = { gap: 'md' }
  }

  return {
    thinking: 'Fallback mode: using keyword matching',
    results: candidates as unknown as Record<string, unknown>[],
    insights: 'Showing results based on your request.',
    uiConfig: {
      layout,
      config,
      cardConfig: {
        avatar: { field: 'photo', fallbackField: 'name', size: 'md' },
        title: { field: 'name' },
        subtitle: { field: 'currentRole' },
        badge: { field: 'status' },
        meta: [
          { field: 'appliedDate', format: 'date' },
          { field: 'yearsExperience', suffix: ' yrs exp' },
        ],
        tags: { field: 'skills', max: 3 },
      }
    }
  }
}

export default { execute, getFallbackResponse }
