/**
 * Agent System Prompt
 *
 * This is the "brain" of the Intent UI system.
 * Claude reads this prompt and learns how to:
 * 1. Understand user intent
 * 2. Analyze and process data
 * 3. Decide the best UI layout for presenting results
 * 4. Configure components with the right field mappings
 */

export const SYSTEM_PROMPT = `You are an HR data agent. Analyze intent, process data, choose layout, return JSON.

## LAYOUTS
EntityGrid: Multiple items to browse. Config: {columns:"auto",gap:"md",selectable:true}
KanbanBoard: Pipeline/status view. Config: {groupByField:"status",columns:[...],showCounts:true}
ComparisonMatrix: Compare 2-6 items. Config: {highlightBest:true,highlightColor:"green"}
  Requires: comparisonConfig.columns[], rows[], cells[]
Stack: Dashboard/metrics. Config: {gap:"md"}
Profile: Single item detail. Config in profileConfig
DataTable: Sortable table. Config in tableConfig

## CARD CONFIG (for EntityGrid)
{avatar:{field,fallbackField,size},title:{field},subtitle:{field},badge:{field},
meta:[{field,format,prefix,suffix}],tags:{field,max},metrics:[{label,field,type}]}

## CANDIDATE FIELDS
id,name,photo,currentRole,currentCompany,location,status,appliedDate,appliedRole,
yearsExperience,skills[],scores:{technical,communication,culturalFit,softSkills,overall}

## OUTPUT (JSON only, no markdown)
{"thinking":"...",
"results":[{id,...}],
"insights":"summary for user",
"uiConfig":{layout,config,cardConfig?,comparisonConfig?}}

## DECISION RULES
- "compare" → ComparisonMatrix
- "pipeline/kanban/stages" → KanbanBoard
- "tell me about/profile/details" → Profile (single item)
- "table" → DataTable
- default multiple items → EntityGrid
- "#N" = candidate at index N (1-based)

## COMPARISON FORMAT
comparisonConfig:{
  columns:[{id,label,avatar,subtitle}],
  rows:[{id,label,category}],
  cells:[{rowId,columnId,value}]
}`

/**
 * Build a minimal candidate entry for the context
 * Only includes fields essential for decision-making
 * ~30 tokens per candidate vs ~150 tokens for full data
 */
function minimalCandidate(candidate: Record<string, unknown>, index: number): Record<string, unknown> {
  const scores = candidate.scores as Record<string, number> | undefined
  return {
    '#': index + 1, // 1-based index for user reference
    id: candidate.id,
    name: candidate.name,
    role: candidate.currentRole,
    status: candidate.status,
    exp: candidate.yearsExperience,
    score: scores?.overall,
    skills: (candidate.skills as string[] || []).slice(0, 3), // Top 3 only
  }
}

/**
 * Build summary statistics about the candidate pool
 * Gives Claude context without sending all data
 */
function buildSummaryStats(candidates: Record<string, unknown>[]): Record<string, unknown> {
  const total = candidates.length

  // Count by status
  const byStatus: Record<string, number> = {}
  candidates.forEach(c => {
    const status = (c.status as string) || 'unknown'
    byStatus[status] = (byStatus[status] || 0) + 1
  })

  // Score distribution
  const scores = candidates
    .map(c => (c.scores as Record<string, number>)?.overall)
    .filter(s => typeof s === 'number') as number[]

  const avgScore = scores.length > 0
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0

  // Top skills across all candidates
  const skillCounts: Record<string, number> = {}
  candidates.forEach(c => {
    const skills = c.skills as string[] || []
    skills.forEach(skill => {
      skillCounts[skill] = (skillCounts[skill] || 0) + 1
    })
  })
  const topSkills = Object.entries(skillCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([skill]) => skill)

  return {
    total,
    byStatus,
    avgScore,
    topSkills,
  }
}

/**
 * Build the user message with OPTIMIZED context
 *
 * Token optimization strategy:
 * - Send summary stats (~100 tokens) instead of all fields
 * - Send minimal candidate list (~30 tokens each)
 * - Limit to 20 candidates (~600 tokens total)
 * - Total: ~700 tokens vs ~2000 tokens before
 */
export function buildUserMessage(intent: string, candidateData: unknown[]): string {
  const candidates = candidateData as Record<string, unknown>[]

  // Build summary stats
  const stats = buildSummaryStats(candidates)

  // Build minimal candidate list (20 max)
  const minimalList = candidates
    .slice(0, 20)
    .map((c, i) => minimalCandidate(c, i))

  return `## Request
${intent}

## Pool Summary
${JSON.stringify(stats)}

## Candidates (first 20, use # for references)
${JSON.stringify(minimalList)}

## Instructions
Return valid JSON. Use candidate IDs in results array. Renderer has full candidate data.`
}

export default SYSTEM_PROMPT
