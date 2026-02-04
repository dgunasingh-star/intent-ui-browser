/**
 * Intent → Template Mappings
 *
 * Pre-defined mappings from user intents to component configurations.
 * This is the "fast path" - when an intent matches a template,
 * we can skip the LLM and render immediately.
 *
 * Phase 3 will fully implement these. This is a placeholder structure.
 */

import type { ComponentConfig } from '@/types/config'

export interface TemplateMatch {
  /** Regex pattern to match against user intent */
  match: RegExp
  /** Default component configuration */
  component: string
  /** Default config options */
  defaultConfig: Record<string, unknown>
  /** Function to extract parameters from intent */
  extractParams?: (intent: string) => Record<string, unknown>
  /** Pre-defined children */
  children?: ComponentConfig[]
}

/**
 * Extract candidate references from intent (e.g., "#1", "#3", "candidates 1, 3, 5")
 */
export function extractCandidateReferences(intent: string): string[] {
  const references: string[] = []

  // Match #N patterns
  const hashMatches = intent.match(/#(\d+)/g)
  if (hashMatches) {
    references.push(...hashMatches.map((m) => m.slice(1)))
  }

  // Match "candidate N" or "candidates N, M, O" patterns
  const candidateMatch = intent.match(/candidates?\s+([\d,\s]+)/i)
  if (candidateMatch) {
    const nums = candidateMatch[1].match(/\d+/g)
    if (nums) {
      references.push(...nums)
    }
  }

  return [...new Set(references)] // Dedupe
}

/**
 * Template definitions
 *
 * IMPORTANT: Templates are for SIMPLE, common queries only.
 * Complex queries with specific criteria bypass templates entirely
 * (handled by isComplexQuery() in TemplateMatcher.ts).
 *
 * Templates handle:
 * - "show candidates" / "list applicants"
 * - "show pipeline" / "kanban view"
 * - "compare top 3" (generic comparison with default criteria)
 * - "tell me about John" (simple profile lookup)
 *
 * Templates do NOT handle:
 * - Specific field/criteria requests
 * - Custom ordering or highlighting
 * - Queries with multiple comma-separated requirements
 */
export const templates: Record<string, TemplateMatch> = {
  // ============================================
  // COMPARISON PATTERNS
  // Only for simple "compare X" without specific criteria
  // ============================================

  // Compare specific candidates by number (simple)
  'compare specific': {
    match: /^compare\s+(#\d+[\s,]+)+#?\d+\s*$/i,  // "compare #1, #3, #5" only
    component: 'ComparisonMatrix',
    defaultConfig: {
      showScores: true,
      highlightBest: true,
      showAvatars: true,
      groupByCategory: true,
    },
    extractParams: (intent) => ({
      candidateIds: extractCandidateReferences(intent),
    }),
  },

  // Simple comparison queries (no specific criteria)
  'compare candidates': {
    match: /^compare\s+(top\s+)?\d*\s*(candidates?|applicants?)?\s*$/i,  // "compare top 3" or "compare candidates"
    component: 'ComparisonMatrix',
    defaultConfig: {
      showScores: true,
      highlightBest: true,
      showAvatars: true,
      groupByCategory: true,
    },
    extractParams: (intent) => ({
      candidateIds: extractCandidateReferences(intent),
    }),
  },

  // ============================================
  // PROFILE/DETAIL PATTERNS
  // ============================================

  // Tell me about specific candidate (short queries only)
  'tell me about': {
    match: /^(tell\s+me\s+about|who\s+is|show\s+profile\s+(of|for))\s+[\w\s]{2,30}$/i,
    component: 'Profile',
    defaultConfig: {
      showFullProfile: true,
    },
  },

  // Show candidate by number
  'show candidate number': {
    match: /^(show|view)\s+(#\d+|candidate\s+#?\d+)\s*$/i,
    component: 'Profile',
    defaultConfig: {
      showFullProfile: true,
    },
    extractParams: (intent) => ({
      candidateIds: extractCandidateReferences(intent),
    }),
  },

  // ============================================
  // PIPELINE/KANBAN PATTERNS
  // ============================================

  'pipeline view': {
    match: /^(show\s+)?(the\s+)?(pipeline|kanban|hiring\s+funnel|candidates?\s+by\s+status)\s*$/i,
    component: 'KanbanBoard',
    defaultConfig: {
      columns: ['applied', 'screening', 'interview', 'offer', 'hired', 'rejected'],
      groupByField: 'status',
      showCounts: true,
    },
  },

  // ============================================
  // TABLE PATTERNS
  // ============================================

  'show as table': {
    match: /^(show\s+)?(candidates?\s+)?(as\s+table|table\s+view|in\s+a?\s*table)\s*$/i,
    component: 'DataTable',
    defaultConfig: {
      sortable: true,
      selectable: true,
    },
  },

  // ============================================
  // DASHBOARD/METRICS PATTERNS
  // ============================================

  'show metrics': {
    match: /^(show\s+)?(the\s+)?(dashboard|metrics?|stats|overview)\s*$/i,
    component: 'Grid',
    defaultConfig: {
      columns: 4,
      gap: 'md',
    },
    children: [
      {
        component: 'MetricCard',
        config: {},
        data: { source: 'mcp', query: { tool: 'get_metric', params: { metric: 'total_applicants' } } },
      },
      {
        component: 'MetricCard',
        config: {},
        data: { source: 'mcp', query: { tool: 'get_metric', params: { metric: 'interviews_scheduled' } } },
      },
      {
        component: 'MetricCard',
        config: {},
        data: { source: 'mcp', query: { tool: 'get_metric', params: { metric: 'offers_sent' } } },
      },
      {
        component: 'MetricCard',
        config: {},
        data: { source: 'mcp', query: { tool: 'get_metric', params: { metric: 'hired_this_month' } } },
      },
    ],
  },

  // ============================================
  // CANDIDATE LIST PATTERNS (most general - last)
  // ============================================

  // Recent/latest candidates (simple)
  'recent candidates': {
    match: /^(show\s+)?(the\s+)?(recent|latest|last\s+\d+|newest)\s*(candidates?|applicants?)?\s*$/i,
    component: 'EntityGrid',
    defaultConfig: {
      columns: 'auto',
      selectable: true,
      sortBy: 'appliedDate',
      sortOrder: 'desc',
    },
  },

  // Top/best candidates (simple, no specific criteria)
  'top candidates': {
    match: /^(show\s+)?(the\s+)?(top\s+\d*|best)\s*(candidates?|applicants?)?\s*$/i,
    component: 'EntityGrid',
    defaultConfig: {
      columns: 'auto',
      selectable: true,
      sortBy: 'scores.overall',
      sortOrder: 'desc',
    },
  },

  // General show candidates (simple list request)
  'show candidates': {
    match: /^(show|display|list|view|get)\s*(me\s+)?(all\s+)?(the\s+)?(candidates?|applicants?)\s*$/i,
    component: 'EntityGrid',
    defaultConfig: {
      columns: 'auto',
      selectable: true,
    },
  },
}

/**
 * Find a matching template for an intent
 */
export function matchTemplate(intent: string): TemplateMatch | null {
  for (const template of Object.values(templates)) {
    if (template.match.test(intent)) {
      return template
    }
  }
  return null
}

/**
 * Generate a component config from a matched template
 */
export function configFromTemplate(
  template: TemplateMatch,
  intent: string
): ComponentConfig {
  const params = template.extractParams?.(intent) ?? {}

  return {
    component: template.component,
    config: {
      ...template.defaultConfig,
      ...params,
    },
    children: template.children,
  }
}
