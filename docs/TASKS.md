# Build Tasks — Intent UI Agent Backend

Work through these in order. Each task should be a single focused session.
Check off items as you complete them.

---

## Phase 1: Foundation

### Task 1.1 — Project Setup
- [ ] Initialize package.json with: typescript, zod, nanoid, tsx (for dev)
- [ ] Create tsconfig.json (strict mode, ES2022, NodeNext module resolution)
- [ ] Verify `npm run build` works with empty src/index.ts
- [ ] Add scripts: build, dev, seed, test

### Task 1.2 — Types
- [ ] Create `src/types.ts` — single flat file with ALL domain types
- [ ] Candidate types (profile, experience, education, skills, notes, activity)
- [ ] Job types (requisition, requirements, compensation, location)
- [ ] Pipeline types (stages, transitions, scorecards, feedback)
- [ ] Interview types (schedule, interviewers, scores)
- [ ] Team types (members, roles, availability)
- [ ] Analytics types (funnel, conversion, source effectiveness)
- [ ] Agent types (context, intent, plan, approval, UI directive)
- [ ] Tool types (definition, result, permission)
- [ ] Verify: `npm run build` passes with no errors

### Task 1.3 — Mock Data (THE MOST IMPORTANT TASK)
The quality of the demo depends on the data feeling real. Take time here.

- [ ] Create `src/data/greenhouse.json`:
  - 5 jobs (Senior Frontend Eng, Staff Backend Eng, PM — AI Features, UX Designer, Data Engineer)
  - 18-20 candidates with full profiles (realistic names, companies, skills)
  - Pipeline entries linking candidates to jobs across all stages
  - Stage distribution: heavy at top (sourced/screening), thin at bottom (offer/hired)
  - 5 team members (recruiter Sarah Chen, HM Marcus Johnson, HM David Kim, interviewer Priya Patel, coordinator Elena Rodriguez)
  - Cross-reference IDs to other systems (linkedin_profile_id, assessment_id, etc.)

- [ ] Create `src/data/linkedin.json`:
  - 15-18 profiles
  - ~12 profiles that match Greenhouse candidates (same person, different data shape)
  - 5-6 profiles NOT in Greenhouse (discoverable via search — these are the "new talent")
  - Include: headline, current company, skills, location, connection degree
  - Include: 3-4 InMail message threads (sent by recruiter, with replies)

- [ ] Create `src/data/goodtime.json`:
  - 8-10 scheduled interviews in the next 2 weeks
  - Mix of: phone screens, technical, onsite, hiring manager
  - Interviewer availability blocks for the 5 team members
  - 2-3 completed interviews with feedback submitted
  - 1 cancelled interview

- [ ] Create `src/data/hackerrank.json`:
  - 3 assessment templates (Frontend Challenge, Backend System Design, General Coding)
  - 10 sent assessments: 7 completed, 3 pending
  - Completed ones: scores, time taken, language used, code quality rating
  - Variety of scores (don't make everyone perfect)

- [ ] Create `src/data/adobesign.json`:
  - 2 offer letters: 1 draft, 1 sent awaiting signature
  - Include: candidate info, compensation breakdown, start date, expiry
  - Signature tracking: sent date, viewed date, status

- [ ] Verify: All JSON files parse correctly, cross-references are consistent

---

## Phase 2: Service Layer

### Task 2.1 — Base Service
- [ ] Create `src/services/base-service.ts`
- [ ] JSON file loading and in-memory caching
- [ ] Generic CRUD: findById, findAll, findWhere (simple filter matching)
- [ ] Pagination helper: applyPagination(items, offset, limit) → { items, total, hasMore }
- [ ] Simulated latency: random 50-150ms delay (configurable, can disable for tests)
- [ ] Operation event log: append-only array of { operation, timestamp, params, actor }
- [ ] Write-back: persist changes to JSON file after mutations
- [ ] Error helpers: NotFoundError, ValidationError

### Task 2.2 — Greenhouse Service
- [ ] Create `src/services/greenhouse.ts` extending BaseService
- [ ] `searchCandidates(query, filters?)` — text search across name, headline, skills + optional filters (stage, job, rating, source)
- [ ] `getCandidate(id)` — full candidate with computed fields
- [ ] `getCandidatesByStage(jobId, stageId)` — candidates at a specific pipeline stage
- [ ] `listJobs(filters?)` — all jobs with optional status/department filter
- [ ] `getJob(id)` — full job details
- [ ] `getJobPipeline(jobId)` — all pipeline entries grouped by stage with counts
- [ ] `moveCandidateStage(pipelineEntryId, toStageId, actorId, reason?)` — stage transition with history
- [ ] `addNote(candidateId, authorId, content, type)` — append note
- [ ] `rejectCandidate(pipelineEntryId, actorId, reason)` — reject with reason
- [ ] `getPipelineAnalytics(jobId)` — funnel counts, conversion rates, time-in-stage, source breakdown
- [ ] `createOffer(candidateId, jobId, compensation)` — create offer record
- [ ] `getOfferStatus(offerId)` — offer details and status
- [ ] `getTeamMember(id)` / `listTeamMembers()` — team data
- [ ] Write tests for search and pipeline operations

### Task 2.3 — LinkedIn Service
- [ ] Create `src/services/linkedin.ts` extending BaseService
- [ ] `searchProfiles(query)` — search by name, skills, title, company, location
- [ ] `getProfile(id)` — full profile
- [ ] `sendInMail(profileId, subject, body, senderId)` — create InMail record
- [ ] `importToGreenhouse(profileId)` — returns new candidate data to be created in GH
- [ ] Simulate: some profiles are "not in network" (limited data visible)

### Task 2.4 — GoodTime Service
- [ ] Create `src/services/goodtime.ts` extending BaseService
- [ ] `getAvailableSlots(interviewerIds, durationMins, dateRange)` — find overlapping free time
- [ ] `scheduleInterview(candidateId, jobId, interviewerIds, slot, type)` — book interview
- [ ] `rescheduleInterview(interviewId, newSlot)` — move interview
- [ ] `getInterviewDetails(interviewId)` — full interview info

### Task 2.5 — HackerRank Service
- [ ] Create `src/services/hackerrank.ts` extending BaseService
- [ ] `listTemplates()` — available assessment templates
- [ ] `sendAssessment(candidateId, templateId, candidateEmail)` — create and "send"
- [ ] `getResult(assessmentId)` — scores, timing, status

### Task 2.6 — Adobe Sign Service
- [ ] Create `src/services/adobesign.ts` extending BaseService
- [ ] `generateOfferLetter(candidateId, jobId, compensation, startDate)` — create draft
- [ ] `sendForSignature(offerId, recipientEmail)` — "send" for signing
- [ ] `getSignatureStatus(offerId)` — status tracking

---

## Phase 3: Tool Layer

### Task 3.1 — Tool Registry
- [ ] Create `src/tools/tool-registry.ts`
- [ ] Define ToolDefinition interface with: name, description, service, method, inputSchema (Zod), permission metadata
- [ ] Register all ~27 tools with proper Zod schemas for inputs
- [ ] Each tool includes: permission classification (read/create/update/delete/communicate)
- [ ] Lookup methods: getToolByName, getToolsByService, getToolsByPermission

### Task 3.2 — Tool Executor
- [ ] Create `src/tools/tool-executor.ts`
- [ ] `executeTool(toolName, params, context)` → ToolResult
- [ ] Input validation via Zod schema
- [ ] Route to correct service method
- [ ] Wrap response in standardized ToolResult { success, data, error, metadata }
- [ ] Log execution: tool name, params, duration, success/fail

---

## Phase 4: Approval & Orchestration

### Task 4.1 — Approval Engine
- [ ] Create `src/approval/approval-engine.ts`
- [ ] Session grant store: `Map<string, boolean>` keyed by `{service}:{actionType}`
- [ ] `checkApproval(toolName, context)` → 'pre_approved' | ApprovalRequest
- [ ] `processApprovalResponse(response)` → updates session grants if "always"
- [ ] `resetSession()` — clear all grants
- [ ] ApprovalRequest includes: title, description, preview data, options

### Task 4.2 — Intent Parser
- [ ] Create `src/orchestrator/intent-parser.ts`
- [ ] `parseIntent(userInput, context)` → ParsedIntent
- [ ] Extract: primary intent type, entities (names, skills, stages, etc.), filters
- [ ] Map common phrases to intent types
- [ ] Use context (working memory) to resolve ambiguous references
  ("that candidate" → last referenced candidate)
- [ ] NOTE: This can start as rule-based / pattern matching. When connected to Claude API later, the LLM does the heavy lifting. For now, cover the demo scenarios.

### Task 4.3 — Planner
- [ ] Create `src/orchestrator/planner.ts`
- [ ] `createPlan(intent, context)` → AgentPlan
- [ ] Map intents to tool sequences with dependency tracking
- [ ] Handle multi-step flows (search → select → action)
- [ ] Identify which steps can parallelize
- [ ] Include estimated duration for UX feedback

### Task 4.4 — Agent (Main Loop)
- [ ] Create `src/orchestrator/agent.ts`
- [ ] `handleUserInput(input, context)` → AgentResponse
- [ ] Full loop: parse → plan → approve → execute → synthesize → emit UI directives
- [ ] Context management: update working memory after each interaction
- [ ] Handle approval denial gracefully (adjust plan or inform user)
- [ ] Emit UI directives for Mind Weave rendering

### Task 4.5 — Integration
- [ ] Create `src/index.ts` — wire everything together
- [ ] Initialize all services, tool registry, approval engine, agent
- [ ] Export a clean API surface for the UI to consume
- [ ] Basic test: simulate a full conversation flow end-to-end

---

## Phase 5: Polish & Testing

### Task 5.1 — Smoke Tests
- [ ] Test each service: basic CRUD operations
- [ ] Test tool executor: valid and invalid inputs
- [ ] Test approval engine: grant/deny/session persistence
- [ ] Test agent: 3-5 end-to-end scenarios

### Task 5.2 — Demo Scenarios
Ensure these specific flows work end-to-end:
- [ ] "Show me all open jobs" → job list
- [ ] "Show the pipeline for Senior Frontend Engineer" → kanban view
- [ ] "Search LinkedIn for React engineers in San Francisco" → approval → results
- [ ] "Import Alex Rivera from LinkedIn" → approval → candidate created
- [ ] "Schedule a technical interview for Jordan Taylor" → approval → scheduled
- [ ] "Move candidate to next stage" → approval → pipeline updated
- [ ] "Create an offer for Alex Rivera" → multi-step with approval chain
- [ ] "Show me hiring analytics for engineering roles" → dashboard data

---

## Notes for Claude Code

- Read CLAUDE.md first for full context
- Read ARCHITECTURE.md for technical details and data flow examples
- The Mind Weave UI layer will be built AFTER this backend is solid
- When in doubt, keep it simple — this is for a demo presentation
- The data quality matters more than the code elegance
- Test with realistic user phrases, not just function calls
