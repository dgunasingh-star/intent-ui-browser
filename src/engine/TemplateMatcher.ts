/**
 * Template Matcher - Fast Path for Intent Processing
 *
 * This module provides instant responses for common query patterns
 * by matching user intents to pre-defined templates.
 *
 * Key insight: Templates return configs that match what the Agent would generate.
 * This is an optimization layer, not a replacement for the Agent.
 *
 * Token savings: ~6,000 tokens per matched query
 * Response time: <100ms (vs 1-2s for Agent)
 */

import { templates, matchTemplate, configFromTemplate, extractCandidateReferences } from '@/registry/templates'
import { candidates } from '@/data/candidates'
import type { AgentResponse, AgentUIConfig } from './Agent'
import type { Candidate } from '@/types/candidate'

/**
 * Check if a query is too complex for template matching
 * Complex queries should fall through to the Agent for proper handling
 */
function isComplexQuery(intent: string): boolean {
  const lower = intent.toLowerCase()

  // Check 1: Query length - more than ~50 words suggests complex request
  const wordCount = intent.trim().split(/\s+/).length
  if (wordCount > 40) {
    console.log(`[TEMPLATE] Skipping: query too long (${wordCount} words)`)
    return true
  }

  // Check 2: Specific field/criteria requests
  // These patterns indicate user wants specific columns/rows in comparison
  const specificFieldPatterns = [
    /following\s+(sections|criteria|fields|columns)/i,
    /based\s+on\s+(their|the)\s+\w+\s+for/i,
    /for\s+the\s+following/i,
    /(technical\s+skills?|communication|soft\s*skills?|management|dei|cultural)/i,
    /highlight.*\b(green|red|blue|yellow|best|highest|lowest)\b/i,
    /left\s+to\s+right|right\s+to\s+left|most\s+qualified/i,
    /\b(sections|criteria|columns|rows)\s*[-:]/i,
  ]

  for (const pattern of specificFieldPatterns) {
    if (pattern.test(lower)) {
      console.log(`[TEMPLATE] Skipping: specific criteria detected`)
      return true
    }
  }

  // Check 3: Multiple specific requirements (comma-separated lists)
  // e.g., "Technical Skills, communication, softskills, management"
  const commaCount = (intent.match(/,/g) || []).length
  if (commaCount >= 3) {
    console.log(`[TEMPLATE] Skipping: multiple criteria (${commaCount} commas)`)
    return true
  }

  // Check 4: Ordering/customization requests
  const customizationPatterns = [
    /i\s+want\s+(the|a)\s+\w+\s+matrix/i,  // "I want the comparison matrix..."
    /custom|specific|exactly|precisely/i,
    /order\s+(by|them)|sort\s+(by|them)|rank\s+(by|them)/i,
  ]

  for (const pattern of customizationPatterns) {
    if (pattern.test(lower)) {
      console.log(`[TEMPLATE] Skipping: customization request detected`)
      return true
    }
  }

  return false
}

/**
 * Try to match an intent to a template and generate a response
 * Returns null if no template matches (falls through to Agent)
 *
 * Template matching is ONLY for simple, common queries like:
 * - "show candidates"
 * - "show pipeline"
 * - "compare top 3" (generic)
 *
 * Complex queries with specific criteria must go to Agent.
 */
export function tryTemplateMatch(intent: string): AgentResponse | null {
  const startTime = performance.now()

  // FIRST: Check if query is too complex for templates
  if (isComplexQuery(intent)) {
    return null
  }

  // Try to find a matching template
  const template = matchTemplate(intent)

  if (!template) {
    console.log('[TEMPLATE] No match for:', intent.slice(0, 50))
    return null
  }

  // Generate response based on template type
  const response = generateTemplateResponse(intent, template.component)

  if (response) {
    const elapsed = (performance.now() - startTime).toFixed(1)
    console.log(`[TEMPLATE] Matched: ${template.component} (${elapsed}ms)`)
  }

  return response
}

/**
 * Generate a full AgentResponse for a matched template
 */
function generateTemplateResponse(
  intent: string,
  componentType: string
): AgentResponse | null {
  const lower = intent.toLowerCase()

  switch (componentType) {
    case 'CandidateGrid':
    case 'EntityGrid':
      return generateEntityGridResponse(intent)

    case 'ComparisonTable':
    case 'ComparisonMatrix':
      return generateComparisonResponse(intent)

    case 'KanbanBoard':
      return generateKanbanResponse(intent)

    case 'Grid':
      // Check if this is a metrics/dashboard request
      if (lower.includes('metric') || lower.includes('dashboard') || lower.includes('stats')) {
        return generateDashboardResponse(intent)
      }
      return generateEntityGridResponse(intent)

    case 'DataTable':
      return generateTableResponse(intent)

    case 'Profile':
      return generateProfileResponse(intent)

    default:
      return null
  }
}

/**
 * Generate EntityGrid response for "show candidates" type queries
 */
function generateEntityGridResponse(intent: string): AgentResponse {
  const lower = intent.toLowerCase()

  // Determine how many to show
  let limit = 12
  const numMatch = lower.match(/(\d+)\s*candidate/i) || lower.match(/last\s*(\d+)/i) || lower.match(/top\s*(\d+)/i)
  if (numMatch) {
    limit = Math.min(parseInt(numMatch[1]), 50)
  }

  // Determine sort order
  let sortedCandidates = [...candidates]
  if (lower.includes('recent') || lower.includes('last') || lower.includes('latest')) {
    sortedCandidates.sort((a, b) =>
      new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime()
    )
  } else if (lower.includes('best') || lower.includes('top')) {
    sortedCandidates.sort((a, b) => b.scores.overall - a.scores.overall)
  }

  const results = sortedCandidates.slice(0, limit)

  return {
    thinking: `Template match: EntityGrid for "${intent.slice(0, 30)}..."`,
    results: results as unknown as Record<string, unknown>[],
    insights: `Showing ${results.length} candidates${lower.includes('recent') ? ' sorted by most recent' : lower.includes('top') ? ' sorted by score' : ''}.`,
    uiConfig: {
      layout: 'EntityGrid',
      config: {
        columns: 'auto',
        gap: 'md',
        selectable: true,
      },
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
      },
    },
  }
}

/**
 * Generate ComparisonMatrix response for "compare candidates" queries
 */
function generateComparisonResponse(intent: string): AgentResponse {
  // Extract candidate references (#1, #3, #5)
  const refs = extractCandidateReferences(intent)

  // Get candidates to compare (by index or default top 3)
  let candidatesToCompare: Candidate[]

  if (refs.length >= 2) {
    // User specified candidates by number
    candidatesToCompare = refs
      .map(ref => {
        const idx = parseInt(ref) - 1 // Convert 1-based to 0-based
        return candidates[idx]
      })
      .filter(Boolean)
      .slice(0, 6) // Max 6 for comparison
  } else {
    // Default to top 3 by overall score
    candidatesToCompare = [...candidates]
      .sort((a, b) => b.scores.overall - a.scores.overall)
      .slice(0, 3)
  }

  // Build comparison matrix
  const columns = candidatesToCompare.map(c => ({
    id: c.id,
    label: c.name,
    avatar: c.photo,
    subtitle: c.currentRole,
  }))

  const rows = [
    { id: 'technical', label: 'Technical Skills', category: 'Scores' },
    { id: 'communication', label: 'Communication', category: 'Scores' },
    { id: 'culturalFit', label: 'Cultural Fit', category: 'Scores' },
    { id: 'softSkills', label: 'Soft Skills', category: 'Scores' },
    { id: 'overall', label: 'Overall Score', category: 'Scores' },
    { id: 'experience', label: 'Years Experience', category: 'Background' },
  ]

  const cells = candidatesToCompare.flatMap(c => [
    { rowId: 'technical', columnId: c.id, value: c.scores.technical },
    { rowId: 'communication', columnId: c.id, value: c.scores.communication },
    { rowId: 'culturalFit', columnId: c.id, value: c.scores.culturalFit },
    { rowId: 'softSkills', columnId: c.id, value: c.scores.softSkills },
    { rowId: 'overall', columnId: c.id, value: c.scores.overall },
    { rowId: 'experience', columnId: c.id, value: c.yearsExperience },
  ])

  // Find best candidate
  const best = candidatesToCompare.reduce((a, b) =>
    a.scores.overall > b.scores.overall ? a : b
  )

  return {
    thinking: `Template match: ComparisonMatrix for ${candidatesToCompare.length} candidates`,
    results: candidatesToCompare as unknown as Record<string, unknown>[],
    insights: `Comparing ${candidatesToCompare.length} candidates. ${best.name} has the highest overall score (${best.scores.overall}).`,
    uiConfig: {
      layout: 'ComparisonMatrix',
      config: {
        highlightBest: true,
        highlightColor: 'green',
        showAvatars: true,
        groupByCategory: true,
      },
      comparisonConfig: {
        columns,
        rows,
        cells,
        highlightColor: 'green',
      },
    },
  }
}

/**
 * Generate KanbanBoard response for "pipeline" queries
 */
function generateKanbanResponse(intent: string): AgentResponse {
  // Group candidates by status
  const byStatus = candidates.reduce((acc, c) => {
    const status = c.status || 'applied'
    if (!acc[status]) acc[status] = []
    acc[status].push(c)
    return acc
  }, {} as Record<string, Candidate[]>)

  const statusCounts = Object.entries(byStatus)
    .map(([status, list]) => `${status}: ${list.length}`)
    .join(', ')

  return {
    thinking: 'Template match: KanbanBoard for pipeline view',
    results: candidates as unknown as Record<string, unknown>[],
    insights: `Showing hiring pipeline. Current distribution: ${statusCounts}`,
    uiConfig: {
      layout: 'KanbanBoard',
      config: {
        groupByField: 'status',
        columns: ['applied', 'screening', 'interview', 'offer', 'hired', 'rejected'],
        showCounts: true,
      },
      cardConfig: {
        avatar: { field: 'photo', fallbackField: 'name', size: 'sm' },
        title: { field: 'name' },
        subtitle: { field: 'currentRole' },
        meta: [
          { field: 'appliedDate', format: 'date' },
        ],
      },
    },
  }
}

/**
 * Generate Stack response with MetricCards for "dashboard" queries
 */
function generateDashboardResponse(intent: string): AgentResponse {
  // Calculate metrics
  const total = candidates.length
  const byStatus = candidates.reduce((acc, c) => {
    acc[c.status] = (acc[c.status] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const avgScore = Math.round(
    candidates.reduce((sum, c) => sum + c.scores.overall, 0) / total
  )

  return {
    thinking: 'Template match: Dashboard with metrics',
    results: candidates as unknown as Record<string, unknown>[],
    insights: `Dashboard showing ${total} total candidates. Average score: ${avgScore}.`,
    uiConfig: {
      layout: 'Stack',
      config: {
        gap: 'md',
      },
      title: 'Hiring Dashboard',
      subtitle: `${total} total candidates`,
    },
  }
}

/**
 * Generate DataTable response for "show as table" queries
 */
function generateTableResponse(intent: string): AgentResponse {
  return {
    thinking: 'Template match: DataTable view',
    results: candidates as unknown as Record<string, unknown>[],
    insights: `Showing ${candidates.length} candidates in table format.`,
    uiConfig: {
      layout: 'EntityGrid', // DataTable is rendered via EntityGrid with table mode
      config: {
        columns: 1,
        gap: 'sm',
        variant: 'table',
      },
      cardConfig: {
        avatar: { field: 'photo', fallbackField: 'name', size: 'sm' },
        title: { field: 'name' },
        subtitle: { field: 'currentRole' },
        badge: { field: 'status' },
        meta: [
          { field: 'yearsExperience', suffix: ' yrs' },
          { field: 'appliedDate', format: 'date' },
        ],
      },
    },
  }
}

/**
 * Generate Profile response for "tell me about" queries
 */
function generateProfileResponse(intent: string): AgentResponse | null {
  const lower = intent.toLowerCase()

  // Try to find candidate by name
  let candidate: Candidate | undefined

  // Look for name patterns
  for (const c of candidates) {
    const nameLower = c.name.toLowerCase()
    const firstName = nameLower.split(' ')[0]
    const lastName = nameLower.split(' ').slice(-1)[0]

    if (
      lower.includes(nameLower) ||
      lower.includes(firstName) ||
      lower.includes(lastName)
    ) {
      candidate = c
      break
    }
  }

  // Also check for #N references
  const refs = extractCandidateReferences(intent)
  if (!candidate && refs.length > 0) {
    const idx = parseInt(refs[0]) - 1
    candidate = candidates[idx]
  }

  if (!candidate) {
    // No specific candidate found, can't generate profile
    return null
  }

  return {
    thinking: `Template match: Profile for ${candidate.name}`,
    results: [candidate] as unknown as Record<string, unknown>[],
    insights: `Showing detailed profile for ${candidate.name}, ${candidate.currentRole} at ${candidate.currentCompany}.`,
    uiConfig: {
      layout: 'EntityGrid', // Will be rendered as a single detailed card
      config: {
        columns: 1,
        gap: 'md',
      },
      cardConfig: {
        avatar: { field: 'photo', fallbackField: 'name', size: 'lg' },
        title: { field: 'name' },
        subtitle: { field: 'currentRole' },
        badge: { field: 'status' },
        description: { field: 'summary', maxLines: 4 },
        meta: [
          { field: 'currentCompany', prefix: 'at ' },
          { field: 'location' },
          { field: 'yearsExperience', suffix: ' years experience' },
          { field: 'appliedDate', format: 'date', prefix: 'Applied: ' },
        ],
        tags: { field: 'skills', max: 8 },
        metrics: [
          { label: 'Technical', field: 'scores.technical', type: 'progressBar' },
          { label: 'Communication', field: 'scores.communication', type: 'progressBar' },
          { label: 'Cultural Fit', field: 'scores.culturalFit', type: 'progressBar' },
          { label: 'Overall', field: 'scores.overall', type: 'progressBar' },
        ],
      },
    },
  }
}

export default { tryTemplateMatch }
