# CLAUDE.md — Intent UI: HR Talent Acquisition Agent

## Project Overview

This is the **intelligent backend scaffolding** for Intent UI — a voice-first, dynamically generated HR Talent Acquisition application. The frontend (Mind Weave UI) will render UI in real-time based on user intent. This backend is the "brain" that powers it.

**The UI is the star.** This backend exists to make the UI demo feel real. Don't over-engineer. If the UI fails, none of this matters.

### What This Is
- A **presentation-grade simulation** of an enterprise HR talent acquisition system
- 5 external systems simulated with JSON-backed services behind tool interfaces  
- A multi-step agent orchestrator with human-in-the-loop approval flows
- Designed to be the foundation that the Mind Weave UI renders against

### What This Is NOT
- Not a production system — no real auth, no real databases
- Not an academic exercise — keep it practical and demo-ready
- Not over-engineered — every line of code should serve the UI demo

---

## The Real System Landscape Being Simulated

The org uses this TA tech stack (from actual system map):

```
                    ┌─────────────────────┐
                    │  Strategic Workforce │
                    │  Planning Platform   │
                    │  (creates reqs)      │
                    └──────────┬──────────┘
                               │
┌──────────────┐    ┌──────────▼──────────┐    ┌──────────────┐
│  LinkedIn    │───▶│     Greenhouse      │───▶│   Workday    │
│  Recruiter   │    │   (ATS — THE HUB)   │    │   (HRIS)     │
│  (sourcing)  │    │                     │    │  post-hire   │
└──────────────┘    └──┬───┬───┬───┬───┬──┘    └──────────────┘
                       │   │   │   │   │
Job Boards ───────────▶│   │   │   │   │
(LinkedIn Jobs,        │   │   │   │   │
 Career Site)          │   │   │   │   │
                       │   │   │   │   │
              ┌────────▼┐ ┌▼───▼┐ ┌▼───▼────┐
              │ GoodTime│ │Hack │ │ Adobe   │
              │ (sched) │ │Rank │ │ Sign    │
              │         │ │     │ │ (offer) │
              └─────────┘ └─────┘ └─────────┘

   Deferred (architecture supports adding later):
   - Gem AI (CRM / talent pools)
   - Fragomen (immigration)  
   - Starred (candidate feedback)
```

### Data Flow Contracts (from real system)
- `LinkedIn Recruiter → Greenhouse`: Candidate Profile & Messages
- `Greenhouse → Job Boards`: Job Posting distribution
- `Greenhouse → GoodTime`: Candidate Profile; `GoodTime → Greenhouse`: Schedule details & Status
- `Greenhouse → HackerRank`: Candidate Profile; `HackerRank → Greenhouse`: Assessment Results
- `Greenhouse → Adobe Sign`: Offer details; `Adobe Sign → Greenhouse`: Signature status
- `Greenhouse → Workday`: New Hire Record (once offer accepted) — OUT OF SCOPE

---

## Architecture

### Core Principle
**The agent NEVER touches JSON data directly.** Everything flows through service connectors exposed as tools. When we later swap mock data for real APIs, only the service implementation changes — the agent code stays identical.

### Project Structure
```
intent-ui-agent/
├── CLAUDE.md                  # THIS FILE — project context
├── ARCHITECTURE.md            # Technical architecture spec  
├── TASKS.md                   # Ordered build plan
├── package.json
├── tsconfig.json
├── src/
│   ├── types.ts               # All domain types (single file, keep it flat)
│   ├── data/
│   │   ├── greenhouse.json    # Jobs, candidates, pipeline entries, offers, team
│   │   ├── linkedin.json      # Sourcing profiles (some NOT in GH yet)
│   │   ├── goodtime.json      # Interview schedules, interviewer availability
│   │   ├── hackerrank.json    # Assessment templates, sent assessments, results
│   │   └── adobesign.json     # Offer letters, signature tracking
│   ├── services/
│   │   ├── base-service.ts    # Shared CRUD helpers, simulated latency, event logging
│   │   ├── greenhouse.ts      # ATS hub — jobs, candidates, pipeline, analytics
│   │   ├── linkedin.ts        # Sourcing — search, profiles, InMail
│   │   ├── goodtime.ts        # Scheduling — availability, booking, rescheduling
│   │   ├── hackerrank.ts      # Assessments — send, track, results
│   │   └── adobesign.ts       # Offers — generate, send, track signatures
│   ├── tools/
│   │   ├── tool-registry.ts   # All tool definitions + permission metadata
│   │   └── tool-executor.ts   # Executes tools through services, routes approvals
│   ├── approval/
│   │   └── approval-engine.ts # Human-in-the-loop: action classification, session grants
│   └── orchestrator/
│       ├── intent-parser.ts   # NL → structured intent (entity extraction, filters)
│       ├── planner.ts         # Intent → execution plan (tool sequence, dependencies)
│       └── agent.ts           # Main agent loop: parse → plan → approve → execute → respond
├── tests/
│   └── ...                    # Basic smoke tests for services and tools
└── scripts/
    └── seed-data.ts           # Script to regenerate/reset JSON data
```

### Expansion Pattern
Adding a new service (e.g., Gem AI) requires exactly:
1. Create `src/data/gem.json` with mock data
2. Create `src/services/gem.ts` extending BaseService
3. Add tool definitions to `tool-registry.ts`
4. Register service in the orchestrator

No refactoring of existing code needed.

---

## Data Design

### Cross-Referencing (Keep It Simple)
Candidates flow across systems via foreign key strings:

```
Greenhouse candidate "cand-001" (Alex Rivera)
  ├── linkedin_profile_id: "li-001"    → linkedin.json
  ├── assessment_id: "ha-001"          → hackerrank.json
  ├── interview_ids: ["gt-001"]        → goodtime.json
  └── offer_id: "as-001"              → adobesign.json (if at offer stage)
```

Each service owns its own data shape. No deep cross-service nesting.

### Data Quantities
- **5 open jobs**: 2 engineering, 1 product, 1 design, 1 with offer pending
- **18-20 candidates** spread across pipeline stages:
  - Sourced: 4 (just imported from LinkedIn)
  - Applied/Screening: 5
  - Phone Screen: 3
  - Technical Interview: 3
  - Onsite: 2
  - Offer: 1
  - Hired: 1-2
  - Rejected: 2-3 (at various stages)
- **5 team members**: 1 recruiter, 2 hiring managers, 1 interviewer, 1 coordinator
- **15+ LinkedIn profiles**: Including 5-6 NOT in Greenhouse (discoverable via search)
- **10 completed assessments**, 3 pending/in-progress
- **8-10 scheduled interviews** in the next 2 weeks
- **2 offer letters**: 1 sent/awaiting signature, 1 draft

### Data Must Feel Real
- Use realistic company names (Stripe, Google, Datadog, Airbnb, etc.)
- Real-sounding candidate names with diverse backgrounds
- Salary ranges that match market rates for each role level
- Skills that actually make sense for each role
- Timeline that feels current (dates around late 2025 / early 2026)

---

## Services Design

### BaseService (shared by all)
```typescript
abstract class BaseService {
  // Simulated latency (50-200ms random)
  // CRUD helpers: findById, findAll, findWhere, create, update, delete
  // Event logging: every operation logged with timestamp + actor
  // Pagination: offset/limit with total count
}
```

### Service Methods (key ones per service)

**Greenhouse (the hub)**
- `searchCandidates(query, filters)` — full-text + filtered search
- `getCandidate(id)` — full profile with cross-refs
- `getCandidatesByStage(jobId, stage)` — pipeline view
- `getJob(id)` / `listJobs(filters)` — job details
- `getJobPipeline(jobId)` — full kanban data
- `moveCandidateStage(candidateId, jobId, toStage, reason)` — pipeline transition
- `addNote(candidateId, note)` — add recruiter/interviewer note
- `rejectCandidate(candidateId, jobId, reason)` — rejection with reason
- `getPipelineAnalytics(jobId)` — funnel metrics, conversion rates
- `createOffer(candidateId, jobId, details)` — generate offer
- `getTeamMember(id)` / `listTeamMembers()` — team data

**LinkedIn**
- `searchProfiles(query, filters)` — talent search (skills, location, company, title)
- `getProfile(id)` — full LinkedIn profile
- `sendInMail(profileId, subject, body)` — outreach message
- `importToGreenhouse(profileId)` — create GH candidate from LI profile

**GoodTime**
- `getAvailableSlots(interviewerIds, duration, dateRange)` — calendar availability
- `scheduleInterview(candidateId, interviewerIds, slot, type)` — book interview
- `rescheduleInterview(interviewId, newSlot)` — reschedule
- `getInterviewDetails(interviewId)` — interview info + status

**HackerRank**
- `listTemplates()` — available assessment templates
- `sendAssessment(candidateId, templateId)` — invite candidate
- `getResult(assessmentId)` — scores, completion time, code quality

**Adobe Sign**
- `generateOfferLetter(candidateId, jobId, compensation)` — create draft
- `sendForSignature(offerId, candidateEmail)` — send to candidate
- `getSignatureStatus(offerId)` — tracking

---

## Tools Design

### Tool Naming Convention
`{service_prefix}_{action}_{resource}`
- Greenhouse: `gh_*`
- LinkedIn: `li_*`
- GoodTime: `gt_*`
- HackerRank: `hr_*`
- Adobe Sign: `as_*`

### Tool Count Target: ~27 tools
Keep it tight. Each tool maps to one service method.

### Permission Classification (drives approval UI)
Every tool has a permission level:
```typescript
type ToolPermission = {
  action: 'read' | 'create' | 'update' | 'delete' | 'communicate';
  approvalRequired: 'never' | 'first_time' | 'always';
  riskLevel: 'low' | 'medium' | 'high';
};
```

| Action Type | Approval | Example |
|---|---|---|
| Read / Search | First time per service per session | `gh_search_candidates`, `li_search_profiles` |
| Create | Always | `gh_create_offer`, `gt_schedule_interview` |
| Update | Always | `gh_move_candidate_stage`, `gt_reschedule_interview` |
| Delete / Reject | Always (with warning) | `gh_reject_candidate` |
| Communication | Always (with preview) | `li_send_inmail`, `as_send_for_signature` |

---

## Approval Engine

### Session-Based Grants
```typescript
// Simple Map — resets every session
sessionGrants: Map<string, boolean>
// Key format: "{service}:{action_type}"  
// e.g., "linkedin:read" → true (user said "always allow" for this session)
```

### Approval Request Shape (what the UI receives)
```typescript
interface ApprovalRequest {
  id: string;
  toolName: string;
  service: string;
  actionType: 'read' | 'create' | 'update' | 'delete' | 'communicate';
  riskLevel: 'low' | 'medium' | 'high';
  title: string;           // "Search LinkedIn for candidates"
  description: string;     // "Search for Senior React Engineers in San Francisco"
  preview?: unknown;       // For comms: email preview. For updates: before/after.
  options: ('approve_once' | 'approve_always' | 'deny')[];
}
```

### Approval Response
```typescript
interface ApprovalResponse {
  requestId: string;
  decision: 'approve_once' | 'approve_always' | 'deny';
}
```

---

## Orchestrator Design

### Agent Loop
```
1. User input (text or voice)
2. Intent Parser: extract intent type, entities, filters
3. Planner: generate execution plan (ordered tool calls, dependencies)
4. For each planned step:
   a. Check approval engine (is this pre-approved?)
   b. If approval needed: emit ApprovalRequest, pause, wait for response
   c. If denied: adjust plan or inform user
   d. Execute tool via service
   e. Collect result
5. Synthesize final response
6. Emit UI directives (component + props for Mind Weave to render)
```

### Intent Types the Agent Handles
- Search / discover candidates
- View candidate profile (with cross-system data)
- Compare candidates side-by-side
- View pipeline / kanban for a job
- Move candidate through pipeline stages
- Schedule / reschedule interviews
- Send assessments
- Create and send offer letters
- View analytics / dashboards
- Send outreach messages
- Bulk operations (move multiple candidates, schedule multiple interviews)

### UI Directives (emitted by orchestrator → consumed by Mind Weave)
```typescript
interface UIDirective {
  type: 'render' | 'update' | 'remove';
  target: 'main_canvas' | 'sidebar' | 'modal' | 'toast';
  component: string;       // e.g., 'CandidateGrid', 'PipelineKanban', 'ApprovalCard'
  props: Record<string, unknown>;
  priority: 'immediate' | 'normal';
}
```

---

## Key Design Decisions

1. **JSON over SQLite** — Simpler, editable by hand, good enough for demo
2. **4+1 services** — Greenhouse, LinkedIn, GoodTime, HackerRank, Adobe Sign
3. **Flat types in single file** — Don't split types across files; keep it greppable
4. **Foreign keys only for cross-refs** — No deep nesting between services
5. **Session-scoped approval grants** — Reset every session, Map-based
6. **Expansion by addition** — New services never require refactoring existing code
7. **UI directives as output** — The orchestrator's job ends at emitting directives; rendering is Mind Weave's job

---

## Tech Stack
- **Runtime**: Node.js with TypeScript
- **No framework needed** for the backend — plain TS classes
- **Zod** for tool input validation
- **UUID generation**: crypto.randomUUID() or nanoid

---

## Commands
```bash
npm run build        # Compile TypeScript
npm run dev          # Run with ts-node / tsx
npm run seed         # Regenerate JSON data from seed script
npm run test         # Run tests
```

---

## Current Status
- [ ] Project initialized (package.json, tsconfig.json)
- [ ] Types defined
- [ ] Mock data created (5 JSON files)
- [ ] BaseService implemented
- [ ] Greenhouse service
- [ ] LinkedIn service
- [ ] GoodTime service
- [ ] HackerRank service
- [ ] Adobe Sign service
- [ ] Tool registry
- [ ] Tool executor
- [ ] Approval engine
- [ ] Intent parser
- [ ] Planner
- [ ] Agent orchestrator
- [ ] Basic tests passing
- [ ] Integration test: end-to-end agent flow
