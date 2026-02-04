# Intent UI Browser - Project Context for Claude Code

## Vision

Build an "intent-driven UI" system that reimagines how users interact with applications. Instead of navigating predetermined interfaces, users "speak UI into existence."

**Example Flow:**
```
User: "Show me the last 10 candidates who applied"
→ UI instantly displays candidate cards

User: "Compare #1, #3, and #5 against the job requirements"
→ UI morphs into a comparison matrix
```

The UI itself IS the response, not a side effect.

---

## Core Architecture

### The Key Insight

**LLM as Configurator, NOT Code Writer**

```
❌ Traditional: User Intent → LLM → Full HTML/CSS → Render
✅ Our Approach: User Intent → LLM → Component Config JSON → Pre-built Components → Render
```

Why this matters:
- **Speed**: 50-100 tokens of JSON vs 500+ tokens of HTML = 4-10x faster
- **Consistency**: Pre-styled components always look polished
- **Reliability**: LLM can't mess up responsive layouts or CSS bugs
- **Predictability**: Limited config options = reliable output

### Two-Layer Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      INTENT PROCESSING                          │
│                                                                  │
│    User: "Show me 6 candidates in a hexagonal grid"             │
│                         │                                        │
│                         ▼                                        │
│    ┌─────────────────────────────────────────────────────────┐  │
│    │              TEMPLATE MATCHER (Fast Path)                │  │
│    │                                                          │  │
│    │  "Does this match a known component pattern?"            │  │
│    │                                                          │  │
│    │  ✓ "show candidates" → CandidateGrid template            │  │
│    │  ✓ "compare X, Y, Z" → ComparisonTable template          │  │
│    │  ✓ "pipeline view"   → KanbanBoard template              │  │
│    │  ✗ "hexagonal grid"  → NOT FOUND                         │  │
│    └────────────────────────────────┬────────────────────────┘  │
│                                 │                                │
│              ┌──────────────────┴───────────────────┐           │
│              │                                      │           │
│         [MATCH]                              [NO MATCH]         │
│              │                                      │           │
│              ▼                                      ▼           │
│    ┌─────────────────┐              ┌─────────────────────────┐ │
│    │  Instant Render │              │   COMPONENT GENERATOR   │ │
│    │  (Pre-built     │              │   (Creative Fallback)   │ │
│    │   template)     │              │                         │ │
│    │                 │              │   LLM generates custom  │ │
│    │  ~50ms          │              │   A2UI component spec   │ │
│    └─────────────────┘              │                         │ │
│                                     │   ~500-2000ms           │ │
│                                     └─────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

- **Electron**: Desktop app shell (frameless, voice-first, system integration)
- **React + TypeScript**: UI rendering
- **Tailwind CSS**: Design system
- **Claude API**: Intent understanding, config generation
- **Web Speech API / Whisper**: Voice input
- **MCP Servers**: Real data fetching (HR system, etc.)

---

## Project Structure

```
intent-ui-browser/
├── CLAUDE.md                 # THIS FILE - Project context
├── README.md
├── package.json
│
├── electron/
│   ├── main.ts               # Electron main process
│   ├── preload.ts            # Bridge to renderer
│   └── voice.ts              # Voice input handling (Whisper integration)
│
├── src/
│   ├── App.tsx               # Main React app
│   ├── index.tsx             # Entry point
│   │
│   ├── components/           # Pre-built component library
│   │   ├── layout/
│   │   │   ├── Grid.tsx
│   │   │   ├── Flex.tsx
│   │   │   ├── Stack.tsx
│   │   │   ├── Split.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── KanbanBoard.tsx
│   │   │   └── ComparisonTable.tsx
│   │   │
│   │   ├── candidate/        # HR-specific components
│   │   │   ├── CandidateCard.tsx
│   │   │   ├── CandidateProfile.tsx
│   │   │   ├── CandidateGrid.tsx
│   │   │   └── CandidateComparison.tsx
│   │   │
│   │   ├── data-display/
│   │   │   ├── MetricCard.tsx
│   │   │   ├── ScoreBar.tsx
│   │   │   ├── StatusTag.tsx
│   │   │   ├── DataTable.tsx
│   │   │   └── RequirementMatch.tsx
│   │   │
│   │   ├── charts/
│   │   │   ├── BarChart.tsx
│   │   │   ├── PieChart.tsx
│   │   │   ├── FunnelChart.tsx
│   │   │   └── TimelineChart.tsx
│   │   │
│   │   ├── inputs/
│   │   │   ├── Button.tsx
│   │   │   ├── SearchInput.tsx
│   │   │   ├── Dropdown.tsx
│   │   │   ├── Checkbox.tsx
│   │   │   └── ActionMenu.tsx
│   │   │
│   │   └── voice/
│   │       ├── VoiceIndicator.tsx
│   │       └── TranscriptDisplay.tsx
│   │
│   ├── registry/             # Component registry for LLM
│   │   ├── index.ts          # Maps names to components
│   │   ├── schemas.ts        # Config schemas for each component
│   │   └── templates.ts      # Pre-defined intent → component mappings
│   │
│   ├── engine/               # Core rendering engine
│   │   ├── IntentRouter.ts   # Voice/text → Intent classification
│   │   ├── TemplateMatcher.ts# Fast path: known intents
│   │   ├── Configurator.ts   # LLM: Intent → Component config
│   │   ├── Renderer.ts       # Config → React components
│   │   └── ComponentGen.ts   # Fallback: custom component generation
│   │
│   ├── context/              # UI state management
│   │   ├── UIContext.tsx     # What's currently rendered
│   │   └── ConversationContext.tsx  # Chat history for references
│   │
│   ├── mcp/                  # MCP integration
│   │   ├── client.ts         # MCP client setup
│   │   └── hr-server/        # Mock HR MCP server
│   │       ├── index.ts
│   │       ├── candidates.ts
│   │       ├── jobs.ts
│   │       └── pipeline.ts
│   │
│   ├── data/                 # Mock data (fallback)
│   │   ├── candidates.ts
│   │   ├── jobs.ts
│   │   └── pipeline.ts
│   │
│   └── styles/               # Design system
│       ├── tokens.ts         # Colors, spacing, typography
│       └── theme.ts          # Tailwind config extensions
│
├── prompts/                  # LLM prompts
│   ├── configurator.md       # Main intent → config prompt
│   ├── generator.md          # Custom component generation prompt
│   └── conversation.md       # Multi-turn conversation handling
│
└── docs/
    ├── components.md         # Component documentation
    ├── a2ui-protocol.md      # A2UI reference
    └── architecture.md       # System design docs
```

---

## Core Components (Phase 1 - Build These First)

### Layout Components

| Component | Purpose | Config Options |
|-----------|---------|----------------|
| `Grid` | Flexible grid layout | columns, rows, gap, padding |
| `Flex` | Flexbox wrapper | direction, align, justify, wrap |
| `Stack` | Vertical stack with gap | gap, dividers |
| `Split` | Two-panel layout | ratio, direction, resizable |
| `Sidebar` | Collapsible sidebar | width, position, collapsed |
| `Modal` | Overlay dialog | size, closable, backdrop |
| `KanbanBoard` | Drag-drop columns | columns, cardComponent |
| `ComparisonTable` | Side-by-side comparison | rowHeaders, columnWidth |

### Candidate Components (HR Domain)

| Component | Purpose | Config Options |
|-----------|---------|----------------|
| `CandidateCard` | Single candidate display | variant (compact/default/detailed), showActions |
| `CandidateGrid` | Grid of candidates | columns, selectable, onSelect |
| `CandidateProfile` | Full profile view | tabs, sections |
| `CandidateComparison` | Compare multiple candidates | candidates[], criteria[] |

### Data Display Components

| Component | Purpose | Config Options |
|-----------|---------|----------------|
| `MetricCard` | Single metric with label | value, label, trend, icon |
| `ScoreBar` | Visual score indicator | value, max, color, showLabel |
| `StatusTag` | Status pill/badge | status, variant |
| `DataTable` | Sortable data table | columns, sortable, selectable |
| `RequirementMatch` | Requirement vs actual | requirement, actual, score |

### Chart Components

| Component | Purpose | Config Options |
|-----------|---------|----------------|
| `BarChart` | Bar visualization | data, orientation, stacked |
| `PieChart` | Pie/donut chart | data, donut, legend |
| `FunnelChart` | Pipeline funnel | stages, values |
| `TimelineChart` | Timeline view | events, orientation |

---

## Component Config Schema

Every component accepts a standardized config structure:

```typescript
interface ComponentConfig {
  component: string;           // Component name from registry
  config: Record<string, any>; // Component-specific options
  data?: {                     // Data binding
    source?: "mcp" | "static"; // Where to fetch data
    query?: Record<string, any>; // MCP query params
    static?: any;              // Static data
  };
  children?: ComponentConfig[]; // Nested components
  key?: string;                // For referencing (e.g., "#1", "#2")
}
```

**Example - Candidate Grid:**
```json
{
  "component": "CandidateGrid",
  "config": {
    "columns": 3,
    "gap": "lg",
    "selectable": true
  },
  "data": {
    "source": "mcp",
    "query": {
      "tool": "list_candidates",
      "params": { "limit": 10, "sortBy": "appliedAt", "order": "desc" }
    }
  }
}
```

**Example - Comparison Table:**
```json
{
  "component": "ComparisonTable",
  "config": {
    "showScores": true,
    "highlightBest": true
  },
  "data": {
    "source": "mcp",
    "query": {
      "tool": "compare_candidates",
      "params": {
        "candidateIds": ["c1", "c3", "c5"],
        "jobId": "j1"
      }
    }
  }
}
```

---

## Intent → Template Mappings

```typescript
// templates.ts
export const templates = {
  // Candidate viewing
  "show candidates": {
    match: /show|display|list.*(candidate|applicant)/i,
    component: "CandidateGrid",
    defaultConfig: { columns: "auto", selectable: true }
  },

  // Comparison
  "compare candidates": {
    match: /compare.*candidate|candidate.*comparison/i,
    component: "ComparisonTable",
    defaultConfig: { showScores: true, highlightBest: true },
    extractParams: (intent) => ({
      candidateIds: extractCandidateReferences(intent)
    })
  },

  // Pipeline
  "pipeline view": {
    match: /pipeline|kanban|stages|workflow/i,
    component: "KanbanBoard",
    defaultConfig: {
      columns: ["Applied", "Screening", "Interview", "Offer", "Hired"]
    }
  },

  // Analytics
  "show metrics": {
    match: /metric|dashboard|stats|analytics/i,
    component: "Grid",
    defaultConfig: { columns: 4, gap: "md" },
    children: [
      { component: "MetricCard", data: { query: { tool: "get_metric", params: { metric: "total_applicants" }}}},
      { component: "MetricCard", data: { query: { tool: "get_metric", params: { metric: "interviews_scheduled" }}}},
      { component: "MetricCard", data: { query: { tool: "get_metric", params: { metric: "offers_sent" }}}},
      { component: "MetricCard", data: { query: { tool: "get_metric", params: { metric: "hired_this_month" }}}}
    ]
  }
};
```

---

## LLM Prompt (Configurator)

When the intent doesn't match a template, use this prompt:

```markdown
You are a UI configurator. Given a user's intent, output a JSON component configuration.

## Available Components
[List from registry/schemas.ts]

## Rules
1. Output ONLY valid JSON - no explanation, no markdown
2. Use the simplest component that achieves the goal
3. Prefer pre-built components over custom configurations
4. Data should use MCP queries when real data is needed
5. Reference candidates by their index (e.g., candidates[0] is #1)

## Current UI Context
[Injected: what's currently displayed, conversation history]

## User Intent
"${userIntent}"

## Output Format
{
  "component": "ComponentName",
  "config": { ... },
  "data": { ... },
  "children": [ ... ]
}
```

---

## Design System

### Colors (Apple-inspired)
```typescript
export const colors = {
  primary: '#007AFF',
  secondary: '#5856D6',
  success: '#34C759',
  warning: '#FF9500',
  danger: '#FF3B30',

  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },

  background: '#FFFFFF',
  surface: '#F9FAFB',
  border: '#E5E7EB',
};
```

### Typography
```typescript
export const typography = {
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',

  sizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
  },

  weights: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
};
```

### Spacing
```typescript
export const spacing = {
  xs: '0.25rem',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
  '2xl': '3rem',
};
```

### Shadows
```typescript
export const shadows = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
};
```

### Animation
```typescript
export const animation = {
  duration: {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
  },
  easing: {
    default: 'cubic-bezier(0.4, 0, 0.2, 1)',
    in: 'cubic-bezier(0.4, 0, 1, 1)',
    out: 'cubic-bezier(0, 0, 0.2, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },
};
```

---

## Key Principles

### 1. Speed Over Features
- Pre-built templates render in <50ms
- LLM fallback should still be <1 second
- Progressive rendering: show something immediately, enhance as data arrives

### 2. Conversational Context
- Track what's on screen (UI context)
- Track conversation history
- Support references like "#1", "the first one", "that candidate"

### 3. Graceful Degradation
1. Try template match (fastest)
2. Try LLM configurator (fast)
3. Try LLM component generator (creative fallback)
4. Show helpful error (never blank screen)

### 4. Design Quality
- Every component should look polished out of the box
- Animations on all transitions
- Consistent spacing, typography, colors
- Mobile-responsive (for future)

---

## Build Order (Recommended)

### Phase 1: Foundation (Week 1)
1. [ ] Project setup (Electron + React + TypeScript + Tailwind)
2. [ ] Design system tokens
3. [ ] 5 core layout components (Grid, Flex, Stack, Modal, Split)
4. [ ] Component registry structure
5. [ ] Basic renderer (config JSON → React)

### Phase 2: HR Components (Week 2)
1. [ ] CandidateCard (3 variants)
2. [ ] CandidateGrid
3. [ ] ComparisonTable
4. [ ] Mock HR data
5. [ ] Basic MCP server skeleton

### Phase 3: Intelligence (Week 3)
1. [ ] Template matcher (intent → config)
2. [ ] LLM configurator integration
3. [ ] UI context tracking
4. [ ] Reference resolution (#1, #3, etc.)

### Phase 4: Voice & Polish (Week 4)
1. [ ] Voice input integration
2. [ ] Transition animations
3. [ ] Error states
4. [ ] Demo flow refinement

---

## Demo Script

The POC should nail this exact flow:

```
[User opens app - clean, minimal interface with voice indicator]

User: "Show me the last 10 candidates who applied"

[~200ms: Grid of candidate cards appears with smooth animation]
[Cards show: photo, name, role, applied date, quick stats]

User: "Can you compare candidates 1, 3, and 5 against the senior engineer requirements?"

[~500ms: View morphs into comparison table]
[Rows: requirements (Python, System Design, Leadership, etc.)]
[Columns: Candidate 1, 3, 5 with scores and highlights]
[Best candidate highlighted]

User: "Tell me more about candidate 3"

[~300ms: Modal slides in with full profile]
[Tabs: Overview, Experience, Skills, Interview Notes]
```

---

## Reference Materials

### A2UI Protocol
- Flat list of components with ID references (LLM-friendly)
- Progressive rendering support
- Agent sends config, client owns rendering

### MCP (Model Context Protocol)
- Standardized tool calling for data fetching
- Server defines tools (list_candidates, get_candidate, compare_candidates)
- Client calls tools, receives structured data

### AG-UI (Agent-to-UI)
- User events stream back to agent
- Enables refinement like "make the grid 4 columns instead"

---

## Questions Claude Code Should Ask

If you need clarification:
1. "Should this component support X interaction?"
2. "What's the priority: speed or flexibility here?"
3. "Is this a Phase 1 component or can it wait?"
4. "Do you want me to create the MCP mock or focus on UI first?"

---

## Success Criteria

The POC is successful when:
1. ✅ Voice command instantly renders appropriate UI
2. ✅ Comparison view works with reference syntax (#1, #3, #5)
3. ✅ Transitions are smooth (no jarring changes)
4. ✅ Design looks polished (not prototype-y)
5. ✅ The whole demo runs in under 30 seconds
6. ✅ Someone watching says "that's the future"
