# Architecture — Intent UI Agent Backend

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                              │
│                    (Mind Weave — built later)                        │
│   Voice/Text Input ──▶  Agent  ──▶  UI Directives ──▶  Render      │
└───────────┬─────────────────────────────────────┬───────────────────┘
            │ user input                          ▲ UI directives
            ▼                                     │
┌───────────────────────────────────────────────────────────────────┐
│                        ORCHESTRATOR LAYER                         │
│                                                                   │
│  ┌──────────────┐  ┌──────────┐  ┌─────────────────────────────┐ │
│  │ Intent Parser │─▶│ Planner  │─▶│ Agent Loop                  │ │
│  │              │  │          │  │  for each step:              │ │
│  │ NL → intent  │  │ intent → │  │   check approval → execute  │ │
│  │ + entities   │  │ tool plan│  │   → collect → synthesize    │ │
│  └──────────────┘  └──────────┘  └──────────────┬──────────────┘ │
│                                                  │                │
│                                    ┌─────────────▼─────────────┐ │
│                                    │    Approval Engine         │ │
│                                    │  session grants: Map<>     │ │
│                                    │  emits ApprovalRequest     │ │
│                                    │  receives ApprovalResponse │ │
│                                    └───────────────────────────┘ │
└──────────────────────────────┬────────────────────────────────────┘
                               │ tool calls
                               ▼
┌──────────────────────────────────────────────────────────────────┐
│                        TOOL LAYER                                │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    Tool Registry                          │   │
│  │  27 tools, each with:                                     │   │
│  │  - name, description, input/output schema                 │   │
│  │  - permission level (read/create/update/delete/comms)     │   │
│  │  - service binding                                        │   │
│  └──────────────────────────────┬───────────────────────────┘   │
│                                 │                                │
│  ┌──────────────────────────────▼───────────────────────────┐   │
│  │                    Tool Executor                          │   │
│  │  - Validates input (Zod)                                  │   │
│  │  - Routes to correct service                              │   │
│  │  - Wraps response in ToolResult                           │   │
│  │  - Logs execution                                         │   │
│  └──────────────────────────────┬───────────────────────────┘   │
└─────────────────────────────────┼────────────────────────────────┘
                                  │ service calls
                                  ▼
┌──────────────────────────────────────────────────────────────────┐
│                      SERVICE LAYER                                │
│                                                                   │
│  ┌──────────────┐                                                │
│  │ BaseService   │ ◄─── all services extend this                 │
│  │ - CRUD helpers│     - findById, findAll, findWhere            │
│  │ - pagination  │     - create, update, delete                  │
│  │ - event log   │     - simulated latency (50-200ms)            │
│  │ - sim latency │     - operation logging                       │
│  └──────┬───────┘                                                │
│         │                                                         │
│  ┌──────▼───────┐  ┌───────────┐  ┌────────────┐               │
│  │  Greenhouse   │  │ LinkedIn  │  │  GoodTime  │               │
│  │  (ATS Hub)    │  │ Recruiter │  │ (Schedule) │               │
│  │  14 methods   │  │ 4 methods │  │ 4 methods  │               │
│  └──────┬───────┘  └─────┬─────┘  └─────┬──────┘               │
│         │                │               │                       │
│  ┌──────▼───────┐  ┌─────▼─────┐                                │
│  │  HackerRank  │  │Adobe Sign │                                │
│  │ (Assessment) │  │ (Offers)  │                                │
│  │  3 methods   │  │ 3 methods │                                │
│  └──────┬───────┘  └─────┬─────┘                                │
└─────────┼────────────────┼───────────────────────────────────────┘
          │                │
          ▼                ▼
┌──────────────────────────────────────────────────────────────────┐
│                       DATA LAYER                                  │
│                    (JSON files on disk)                            │
│                                                                   │
│  /data/greenhouse.json  — candidates, jobs, pipeline, team       │
│  /data/linkedin.json    — profiles, search index                 │
│  /data/goodtime.json    — schedules, availability                │
│  /data/hackerrank.json  — templates, assessments, results        │
│  /data/adobesign.json   — offer letters, signature tracking      │
│                                                                   │
│  Each file = one service's "database"                            │
│  Cross-refs via foreign key strings only                         │
└──────────────────────────────────────────────────────────────────┘
```

## Data Flow Examples

### Example 1: "Show me the pipeline for the Senior Frontend role"
```
User: "Show me the pipeline for the Senior Frontend role"
  │
  ▼ Intent Parser
  Intent: view_pipeline
  Entities: [{ type: 'job_title', value: 'Senior Frontend' }]
  │
  ▼ Planner  
  Plan: [
    { tool: 'gh_list_jobs', params: { query: 'Senior Frontend' } },
    { tool: 'gh_get_job_pipeline', params: { jobId: '<from step 1>' } }
  ]
  │
  ▼ Approval Engine
  Action: read → check session grants for "greenhouse:read"
  First time? → Emit ApprovalRequest
  User approves "always" → Grant stored for session
  │
  ▼ Tool Executor
  Step 1: gh_list_jobs → finds job-001
  Step 2: gh_get_job_pipeline(job-001) → returns pipeline with candidates per stage
  │
  ▼ Agent Response
  Synthesize: "Here's the pipeline for Senior Frontend Engineer..."
  UI Directive: { component: 'PipelineKanban', props: { pipeline data } }
```

### Example 2: "Find React engineers on LinkedIn and import the top 3"
```
User: "Find React engineers on LinkedIn and import the top 3"
  │
  ▼ Intent Parser
  Intent: search_candidates (LinkedIn) + bulk import
  Entities: [{ type: 'skill', value: 'React' }]
  │
  ▼ Planner
  Plan: [
    { tool: 'li_search_profiles', params: { skills: ['React'] } },
    { tool: 'li_import_to_greenhouse', params: { profileId: '<top 3 from step 1>' } } x3
  ]
  │
  ▼ Approval Engine
  Step 1 (read): "Allow LinkedIn search?" → ApprovalRequest
  Step 2 (create x3): "Import 3 candidates to Greenhouse?" → ApprovalRequest (shows preview)
  │
  ▼ Tool Executor
  Step 1: li_search_profiles → returns 15 profiles, agent selects top 3
  Step 2-4: li_import_to_greenhouse for each → creates GH candidates
  │
  ▼ Agent Response
  "I found 15 React engineers. Here are the top 3 I've imported..."
  UI Directive: { component: 'CandidateGrid', props: { candidates: [...] } }
```

### Example 3: "Create an offer for Alex Rivera"
```
User: "Create an offer for Alex Rivera for the frontend role"
  │
  ▼ Intent Parser
  Intent: manage_offer
  Entities: [{ type: 'candidate_name', value: 'Alex Rivera' }, { type: 'job_title', value: 'frontend' }]
  │
  ▼ Planner
  Plan: [
    { tool: 'gh_get_candidate', params: { query: 'Alex Rivera' } },
    { tool: 'gh_get_job', params: { query: 'frontend' } },
    { tool: 'gh_create_offer', params: { candidateId, jobId, compensation } },
    { tool: 'as_generate_offer_letter', params: { offerId, template } },
    { tool: 'as_send_for_signature', params: { offerId, candidateEmail } }
  ]
  │
  ▼ Approval Engine
  Steps 1-2 (read): Auto-approved if session grant exists
  Step 3 (create): "Create offer for Alex Rivera? Base: $195K, Equity: 10K shares" → Approval
  Step 4 (create): "Generate offer letter?" → Approval with preview
  Step 5 (communicate): "Send offer letter to alex.rivera@email.com?" → Approval with doc preview
  │
  ▼ Tool Executor
  Executes each step after approval
  │
  ▼ Agent Response
  "Offer letter created and sent to Alex Rivera for signature."
  UI Directives: [
    { component: 'OfferPreview', target: 'modal' },
    { component: 'Toast', props: { message: 'Offer sent successfully' } }
  ]
```

## Expansion Guide

### Adding a New Service

1. **Create data file**: `src/data/newservice.json`
2. **Create service**: `src/services/newservice.ts`
   ```typescript
   import { BaseService } from './base-service';
   
   export class NewService extends BaseService {
     constructor() {
       super('newservice', './src/data/newservice.json');
     }
     // Add service-specific methods
   }
   ```
3. **Register tools**: Add entries to `tool-registry.ts`
   ```typescript
   registry.register({
     name: 'ns_do_thing',
     service: 'newservice',
     method: 'doThing',
     permission: { action: 'read', approvalRequired: 'first_time', riskLevel: 'low' },
     // ...
   });
   ```
4. **Update orchestrator**: Import and initialize the new service in `agent.ts`

No changes to existing services, tools, or the approval engine.
