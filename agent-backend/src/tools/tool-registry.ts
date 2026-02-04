// Intent UI Agent Backend — Tool Registry
// All tool definitions with Zod parameter schemas and permission metadata.

import { z } from "zod";
import type { ToolDefinition } from "../types.js";

// ─── Zod Schemas ────────────────────────────────────────────────

export const toolSchemas = {
  // ── Greenhouse ──────────────────────────────────────────────
  gh_search_candidates: z.object({
    query: z.string().describe("Free-text search query"),
    filters: z.object({
      stage: z.string().optional(),
      jobId: z.string().optional(),
      skills: z.array(z.string()).optional(),
      location: z.string().optional(),
    }).optional().describe("Optional filters to narrow results"),
    limit: z.number().int().min(1).max(100).default(20).describe("Max results to return"),
  }),

  gh_get_candidate: z.object({
    candidateId: z.string().describe("Candidate ID (cand-XXX)"),
  }),

  gh_list_candidates_by_stage: z.object({
    jobId: z.string().describe("Job ID to filter by"),
    stage: z.string().describe("Pipeline stage ID"),
  }),

  gh_get_job: z.object({
    jobId: z.string().describe("Job ID (job-XXX)"),
  }),

  gh_list_jobs: z.object({
    status: z.enum(["open", "closed", "paused", "draft"]).optional().describe("Filter by job status"),
    department: z.string().optional().describe("Filter by department"),
  }),

  gh_get_pipeline: z.object({
    jobId: z.string().describe("Job ID to get pipeline for"),
  }),

  gh_get_analytics: z.object({
    jobId: z.string().optional().describe("Job ID for job-specific analytics; omit for global"),
  }),

  gh_get_team: z.object({}),

  gh_move_stage: z.object({
    candidateId: z.string().describe("Candidate ID to move"),
    jobId: z.string().describe("Job ID the candidate is in"),
    toStage: z.string().describe("Target pipeline stage"),
    reason: z.string().optional().describe("Reason for the move"),
  }),

  gh_add_note: z.object({
    candidateId: z.string().describe("Candidate ID to add note to"),
    content: z.string().describe("Note content"),
    visibility: z.enum(["private", "team"]).describe("Who can see this note"),
  }),

  gh_reject_candidate: z.object({
    candidateId: z.string().describe("Candidate ID to reject"),
    jobId: z.string().describe("Job ID the candidate applied to"),
    reason: z.string().describe("Rejection reason"),
  }),

  gh_create_offer: z.object({
    candidateId: z.string().describe("Candidate ID to create offer for"),
    jobId: z.string().describe("Job ID for the offer"),
    compensation: z.object({
      baseSalary: z.number().describe("Base salary amount"),
      currency: z.string().default("USD").describe("Currency code"),
      equityPercent: z.number().optional().describe("Equity percentage"),
      signingBonus: z.number().optional().describe("Signing bonus amount"),
      annualBonus: z.string().optional().describe("Annual bonus description"),
      benefits: z.array(z.string()).default([]).describe("List of benefits"),
    }).describe("Compensation package details"),
  }),

  // ── LinkedIn ────────────────────────────────────────────────
  li_search_profiles: z.object({
    query: z.string().describe("Search query for profiles"),
    skills: z.array(z.string()).optional().describe("Filter by skills"),
    location: z.string().optional().describe("Filter by location"),
    company: z.string().optional().describe("Filter by current/past company"),
  }),

  li_get_profile: z.object({
    profileId: z.string().describe("LinkedIn profile ID (li-XXX)"),
  }),

  li_send_inmail: z.object({
    profileId: z.string().describe("LinkedIn profile ID to message"),
    subject: z.string().describe("InMail subject line"),
    body: z.string().describe("InMail body content"),
  }),

  li_import_to_greenhouse: z.object({
    profileId: z.string().describe("LinkedIn profile ID to import"),
    jobId: z.string().describe("Job ID to associate the imported candidate with"),
  }),

  // ── GoodTime ────────────────────────────────────────────────
  gt_get_available_slots: z.object({
    interviewerIds: z.array(z.string()).describe("IDs of interviewers to check availability for"),
    duration: z.number().int().describe("Interview duration in minutes"),
    dateRange: z.object({
      start: z.string().describe("Range start (ISO 8601)"),
      end: z.string().describe("Range end (ISO 8601)"),
    }).describe("Date range to search for available slots"),
  }),

  gt_schedule_interview: z.object({
    candidateId: z.string().describe("Candidate ID"),
    jobId: z.string().describe("Job ID"),
    interviewerIds: z.array(z.string()).describe("Interviewer IDs"),
    slot: z.object({
      start: z.string().describe("Slot start (ISO 8601)"),
      end: z.string().describe("Slot end (ISO 8601)"),
    }).describe("Selected time slot"),
    type: z.enum(["phone_screen", "technical", "behavioral", "onsite", "hiring_manager"]).describe("Interview type"),
  }),

  gt_reschedule_interview: z.object({
    scheduleId: z.string().describe("GoodTime schedule ID (gt-XXX)"),
    newSlot: z.object({
      start: z.string().describe("New slot start (ISO 8601)"),
      end: z.string().describe("New slot end (ISO 8601)"),
    }).describe("New time slot"),
  }),

  gt_get_interview: z.object({
    scheduleId: z.string().describe("GoodTime schedule ID (gt-XXX)"),
  }),

  // ── HackerRank ──────────────────────────────────────────────
  hr_list_templates: z.object({
    category: z.enum(["frontend", "backend", "fullstack", "data", "general"]).optional().describe("Filter by category"),
  }),

  hr_send_assessment: z.object({
    candidateId: z.string().describe("Candidate ID to send assessment to"),
    templateId: z.string().describe("Assessment template ID (tpl-XXX)"),
    jobId: z.string().describe("Associated job ID"),
  }),

  hr_get_result: z.object({
    assessmentId: z.string().describe("Assessment ID (ha-XXX)"),
  }),

  // ── Adobe Sign ──────────────────────────────────────────────
  as_generate_offer: z.object({
    candidateId: z.string().describe("Candidate ID"),
    jobId: z.string().describe("Job ID"),
    compensation: z.object({
      baseSalary: z.number().describe("Base salary amount"),
      currency: z.string().default("USD").describe("Currency code"),
      equityPercent: z.number().optional().describe("Equity percentage"),
      signingBonus: z.number().optional().describe("Signing bonus amount"),
      annualBonus: z.string().optional().describe("Annual bonus description"),
      benefits: z.array(z.string()).default([]).describe("List of benefits"),
    }).describe("Compensation package for the offer letter"),
  }),

  as_send_for_signature: z.object({
    offerId: z.string().describe("Offer letter ID (as-XXX)"),
  }),

  as_get_status: z.object({
    offerId: z.string().describe("Offer letter ID (as-XXX)"),
  }),
} as const;

// ─── Tool Definitions ───────────────────────────────────────────

export const toolDefinitions: ToolDefinition[] = [
  // ── Greenhouse ──────────────────────────────────────────────
  {
    name: "gh_search_candidates",
    description: "Search candidates in Greenhouse by text query with optional filters for stage, job, skills, and location",
    service: "greenhouse",
    permission: { action: "read", approvalRequired: "first_time", riskLevel: "low" },
    parameters: {
      query: { type: "string", description: "Free-text search query", required: true },
      filters: { type: "object", description: "Optional filters: stage, jobId, skills, location", required: false },
      limit: { type: "number", description: "Max results to return (1-100)", required: false, default: 20 },
    },
  },
  {
    name: "gh_get_candidate",
    description: "Get full details of a single candidate by ID",
    service: "greenhouse",
    permission: { action: "read", approvalRequired: "first_time", riskLevel: "low" },
    parameters: {
      candidateId: { type: "string", description: "Candidate ID (cand-XXX)", required: true },
    },
  },
  {
    name: "gh_list_candidates_by_stage",
    description: "List all candidates at a specific pipeline stage for a job",
    service: "greenhouse",
    permission: { action: "read", approvalRequired: "first_time", riskLevel: "low" },
    parameters: {
      jobId: { type: "string", description: "Job ID to filter by", required: true },
      stage: { type: "string", description: "Pipeline stage ID", required: true },
    },
  },
  {
    name: "gh_get_job",
    description: "Get full details of a job posting by ID",
    service: "greenhouse",
    permission: { action: "read", approvalRequired: "first_time", riskLevel: "low" },
    parameters: {
      jobId: { type: "string", description: "Job ID (job-XXX)", required: true },
    },
  },
  {
    name: "gh_list_jobs",
    description: "List all jobs with optional status and department filters",
    service: "greenhouse",
    permission: { action: "read", approvalRequired: "first_time", riskLevel: "low" },
    parameters: {
      status: { type: "string", description: "Filter by job status", required: false, enum: ["open", "closed", "paused", "draft"] },
      department: { type: "string", description: "Filter by department", required: false },
    },
  },
  {
    name: "gh_get_pipeline",
    description: "Get the pipeline view (all stages and candidate counts) for a job",
    service: "greenhouse",
    permission: { action: "read", approvalRequired: "first_time", riskLevel: "low" },
    parameters: {
      jobId: { type: "string", description: "Job ID to get pipeline for", required: true },
    },
  },
  {
    name: "gh_get_analytics",
    description: "Get hiring analytics and metrics, optionally scoped to a specific job",
    service: "greenhouse",
    permission: { action: "read", approvalRequired: "first_time", riskLevel: "low" },
    parameters: {
      jobId: { type: "string", description: "Job ID for job-specific analytics; omit for global", required: false },
    },
  },
  {
    name: "gh_get_team",
    description: "Get all team members (recruiters, hiring managers, interviewers, coordinators)",
    service: "greenhouse",
    permission: { action: "read", approvalRequired: "first_time", riskLevel: "low" },
    parameters: {},
  },
  {
    name: "gh_move_stage",
    description: "Move a candidate to a different pipeline stage",
    service: "greenhouse",
    permission: { action: "update", approvalRequired: "always", riskLevel: "medium" },
    parameters: {
      candidateId: { type: "string", description: "Candidate ID to move", required: true },
      jobId: { type: "string", description: "Job ID the candidate is in", required: true },
      toStage: { type: "string", description: "Target pipeline stage", required: true },
      reason: { type: "string", description: "Reason for the move", required: false },
    },
  },
  {
    name: "gh_add_note",
    description: "Add a note to a candidate's profile",
    service: "greenhouse",
    permission: { action: "create", approvalRequired: "always", riskLevel: "medium" },
    parameters: {
      candidateId: { type: "string", description: "Candidate ID to add note to", required: true },
      content: { type: "string", description: "Note content", required: true },
      visibility: { type: "string", description: "Who can see this note", required: true, enum: ["private", "team"] },
    },
  },
  {
    name: "gh_reject_candidate",
    description: "Reject a candidate from a job's pipeline",
    service: "greenhouse",
    permission: { action: "delete", approvalRequired: "always", riskLevel: "high" },
    parameters: {
      candidateId: { type: "string", description: "Candidate ID to reject", required: true },
      jobId: { type: "string", description: "Job ID the candidate applied to", required: true },
      reason: { type: "string", description: "Rejection reason", required: true },
    },
  },
  {
    name: "gh_create_offer",
    description: "Create a new offer for a candidate on a specific job",
    service: "greenhouse",
    permission: { action: "create", approvalRequired: "always", riskLevel: "high" },
    parameters: {
      candidateId: { type: "string", description: "Candidate ID to create offer for", required: true },
      jobId: { type: "string", description: "Job ID for the offer", required: true },
      compensation: { type: "object", description: "Compensation package details", required: true },
    },
  },

  // ── LinkedIn ────────────────────────────────────────────────
  {
    name: "li_search_profiles",
    description: "Search LinkedIn profiles by query, skills, location, or company",
    service: "linkedin",
    permission: { action: "read", approvalRequired: "first_time", riskLevel: "low" },
    parameters: {
      query: { type: "string", description: "Search query for profiles", required: true },
      skills: { type: "array", description: "Filter by skills", required: false, items: { type: "string" } },
      location: { type: "string", description: "Filter by location", required: false },
      company: { type: "string", description: "Filter by current/past company", required: false },
    },
  },
  {
    name: "li_get_profile",
    description: "Get a LinkedIn profile by ID",
    service: "linkedin",
    permission: { action: "read", approvalRequired: "first_time", riskLevel: "low" },
    parameters: {
      profileId: { type: "string", description: "LinkedIn profile ID (li-XXX)", required: true },
    },
  },
  {
    name: "li_send_inmail",
    description: "Send an InMail message to a LinkedIn profile",
    service: "linkedin",
    permission: { action: "communicate", approvalRequired: "always", riskLevel: "medium" },
    parameters: {
      profileId: { type: "string", description: "LinkedIn profile ID to message", required: true },
      subject: { type: "string", description: "InMail subject line", required: true },
      body: { type: "string", description: "InMail body content", required: true },
    },
  },
  {
    name: "li_import_to_greenhouse",
    description: "Import a LinkedIn profile into Greenhouse as a candidate",
    service: "linkedin",
    permission: { action: "create", approvalRequired: "always", riskLevel: "medium" },
    parameters: {
      profileId: { type: "string", description: "LinkedIn profile ID to import", required: true },
      jobId: { type: "string", description: "Job ID to associate the imported candidate with", required: true },
    },
  },

  // ── GoodTime ────────────────────────────────────────────────
  {
    name: "gt_get_available_slots",
    description: "Get available interview time slots for a set of interviewers",
    service: "goodtime",
    permission: { action: "read", approvalRequired: "first_time", riskLevel: "low" },
    parameters: {
      interviewerIds: { type: "array", description: "IDs of interviewers to check availability for", required: true, items: { type: "string" } },
      duration: { type: "number", description: "Interview duration in minutes", required: true },
      dateRange: { type: "object", description: "Date range with start and end (ISO 8601)", required: true },
    },
  },
  {
    name: "gt_schedule_interview",
    description: "Schedule an interview for a candidate with selected interviewers and time slot",
    service: "goodtime",
    permission: { action: "create", approvalRequired: "always", riskLevel: "medium" },
    parameters: {
      candidateId: { type: "string", description: "Candidate ID", required: true },
      jobId: { type: "string", description: "Job ID", required: true },
      interviewerIds: { type: "array", description: "Interviewer IDs", required: true, items: { type: "string" } },
      slot: { type: "object", description: "Selected time slot with start and end (ISO 8601)", required: true },
      type: { type: "string", description: "Interview type", required: true, enum: ["phone_screen", "technical", "behavioral", "onsite", "hiring_manager"] },
    },
  },
  {
    name: "gt_reschedule_interview",
    description: "Reschedule an existing interview to a new time slot",
    service: "goodtime",
    permission: { action: "update", approvalRequired: "always", riskLevel: "medium" },
    parameters: {
      scheduleId: { type: "string", description: "GoodTime schedule ID (gt-XXX)", required: true },
      newSlot: { type: "object", description: "New time slot with start and end (ISO 8601)", required: true },
    },
  },
  {
    name: "gt_get_interview",
    description: "Get details of a scheduled interview",
    service: "goodtime",
    permission: { action: "read", approvalRequired: "first_time", riskLevel: "low" },
    parameters: {
      scheduleId: { type: "string", description: "GoodTime schedule ID (gt-XXX)", required: true },
    },
  },

  // ── HackerRank ──────────────────────────────────────────────
  {
    name: "hr_list_templates",
    description: "List available assessment templates, optionally filtered by category",
    service: "hackerrank",
    permission: { action: "read", approvalRequired: "first_time", riskLevel: "low" },
    parameters: {
      category: { type: "string", description: "Filter by category", required: false, enum: ["frontend", "backend", "fullstack", "data", "general"] },
    },
  },
  {
    name: "hr_send_assessment",
    description: "Send a coding assessment to a candidate",
    service: "hackerrank",
    permission: { action: "communicate", approvalRequired: "always", riskLevel: "medium" },
    parameters: {
      candidateId: { type: "string", description: "Candidate ID to send assessment to", required: true },
      templateId: { type: "string", description: "Assessment template ID (tpl-XXX)", required: true },
      jobId: { type: "string", description: "Associated job ID", required: true },
    },
  },
  {
    name: "hr_get_result",
    description: "Get the result of a completed assessment",
    service: "hackerrank",
    permission: { action: "read", approvalRequired: "first_time", riskLevel: "low" },
    parameters: {
      assessmentId: { type: "string", description: "Assessment ID (ha-XXX)", required: true },
    },
  },

  // ── Adobe Sign ──────────────────────────────────────────────
  {
    name: "as_generate_offer",
    description: "Generate an offer letter document for a candidate",
    service: "adobesign",
    permission: { action: "create", approvalRequired: "always", riskLevel: "high" },
    parameters: {
      candidateId: { type: "string", description: "Candidate ID", required: true },
      jobId: { type: "string", description: "Job ID", required: true },
      compensation: { type: "object", description: "Compensation package for the offer letter", required: true },
    },
  },
  {
    name: "as_send_for_signature",
    description: "Send a generated offer letter to the candidate for e-signature",
    service: "adobesign",
    permission: { action: "communicate", approvalRequired: "always", riskLevel: "high" },
    parameters: {
      offerId: { type: "string", description: "Offer letter ID (as-XXX)", required: true },
    },
  },
  {
    name: "as_get_status",
    description: "Get the current status of an offer letter (draft, sent, signed, etc.)",
    service: "adobesign",
    permission: { action: "read", approvalRequired: "first_time", riskLevel: "low" },
    parameters: {
      offerId: { type: "string", description: "Offer letter ID (as-XXX)", required: true },
    },
  },
];

// ─── Registry & Helpers ─────────────────────────────────────────

export const toolRegistry = new Map<string, ToolDefinition>(
  toolDefinitions.map((t) => [t.name, t]),
);

export function getToolDefinition(name: string): ToolDefinition | undefined {
  return toolRegistry.get(name);
}

export function getToolSchema(name: string): z.ZodType | undefined {
  return (toolSchemas as Record<string, z.ZodType>)[name];
}

export function getToolsByService(service: ToolDefinition["service"]): ToolDefinition[] {
  return toolDefinitions.filter((t) => t.service === service);
}

export function getToolsByRisk(riskLevel: "low" | "medium" | "high"): ToolDefinition[] {
  return toolDefinitions.filter((t) => t.permission.riskLevel === riskLevel);
}
