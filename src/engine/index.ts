/**
 * Intent Engine
 *
 * Main entry point for processing user intents.
 * Combines Agent (Claude API) + Renderer (React) into a unified flow.
 *
 * OPTIMIZATION LAYER:
 * ┌─────────────────────────────────────┐
 * │  Fast Path (optimization layer)     │
 * │  1. Template match? → Instant (~0ms)│
 * │  2. Cached? → Instant (<10ms)       │
 * │  3. Neither? → Agent (1-2s)         │
 * └─────────────────────────────────────┘
 */

export { Renderer, RenderList, parseConfig, isComponentConfig } from './Renderer'
export type { RendererProps } from './Renderer'

export { execute as executeAgent, getFallbackResponse } from './Agent'
export type { AgentResponse, AgentUIConfig } from './Agent'

export { SYSTEM_PROMPT, buildUserMessage } from './AgentPrompt'

// Export cache utilities for external use
export {
  getFromCache,
  setInCache,
  clearCache,
  getCacheStats,
  hasInCache,
  CACHE_TTL,
} from './cache'

// Export template matcher
export { tryTemplateMatch } from './TemplateMatcher'

import { execute, getFallbackResponse, AgentResponse } from './Agent'
import { tryTemplateMatch } from './TemplateMatcher'
import { getFromCache, setInCache } from './cache'

/**
 * Process a user intent and return the UI configuration
 *
 * This is the main entry point for the intent-driven UI system.
 *
 * Processing order (fast path optimization):
 * 1. Try template match (instant, 0 tokens)
 * 2. Try cache lookup (instant, 0 tokens)
 * 3. Call Claude Agent (1-2s, ~5000 tokens)
 * 4. Store Agent response in cache
 * 5. Fallback on error if useFallback=true
 *
 * @param userIntent - Natural language request from user
 * @param options - Processing options
 * @param options.useFallback - If true, use fallback on error instead of throwing
 * @param options.skipTemplate - If true, skip template matching (force Agent)
 * @param options.skipCache - If true, skip cache lookup (force fresh)
 */
export async function processIntent(
  userIntent: string,
  options: {
    useFallback?: boolean
    skipTemplate?: boolean
    skipCache?: boolean
  } = {}
): Promise<AgentResponse> {
  const { useFallback = true, skipTemplate = false, skipCache = false } = options
  const startTime = performance.now()

  try {
    // ═══════════════════════════════════════════════
    // STEP 1: Try Template Match (fastest path)
    // ═══════════════════════════════════════════════
    if (!skipTemplate) {
      const templateResponse = tryTemplateMatch(userIntent)
      if (templateResponse) {
        const elapsed = (performance.now() - startTime).toFixed(1)
        console.log(`[ENGINE] Template match completed in ${elapsed}ms`)
        return templateResponse
      }
    }

    // ═══════════════════════════════════════════════
    // STEP 2: Try Cache Lookup
    // ═══════════════════════════════════════════════
    if (!skipCache) {
      const cachedResponse = getFromCache(userIntent)
      if (cachedResponse) {
        const elapsed = (performance.now() - startTime).toFixed(1)
        console.log(`[ENGINE] Cache hit completed in ${elapsed}ms`)
        return cachedResponse
      }
    }

    // ═══════════════════════════════════════════════
    // STEP 3: Call Claude Agent (slowest path)
    // ═══════════════════════════════════════════════
    console.log('[ENGINE] Calling Claude Agent...')
    const response = await execute(userIntent)
    const elapsed = (performance.now() - startTime).toFixed(1)
    console.log(`[ENGINE] Agent completed in ${elapsed}ms`)

    // ═══════════════════════════════════════════════
    // STEP 4: Cache the Agent Response
    // ═══════════════════════════════════════════════
    setInCache(userIntent, response)

    return response
  } catch (error) {
    console.error('[ENGINE] Intent processing error:', error)

    if (useFallback) {
      console.log('[ENGINE] Using fallback response')
      return getFallbackResponse(userIntent)
    }

    throw error
  }
}

// Legacy signature support (boolean second param)
export async function processIntentLegacy(
  userIntent: string,
  useFallback: boolean = true
): Promise<AgentResponse> {
  return processIntent(userIntent, { useFallback })
}
