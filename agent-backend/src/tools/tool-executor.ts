import type { ToolResult, PipelineStageId } from "../types.js";
import { getToolDefinition, getToolSchema } from "./tool-registry.js";
import { NotFoundError, ValidationError } from "../services/base-service.js";
import type { GreenhouseService } from "../services/greenhouse-service.js";
import type { LinkedInService } from "../services/linkedin-service.js";
import type { GoodTimeService } from "../services/goodtime-service.js";
import type { HackerRankService } from "../services/hackerrank-service.js";
import type { AdobeSignService } from "../services/adobesign-service.js";

// ── Service Map ─────────────────────────────────────────────────────

export interface ServiceMap {
  greenhouse: GreenhouseService;
  linkedin: LinkedInService;
  goodtime: GoodTimeService;
  hackerrank: HackerRankService;
  adobesign: AdobeSignService;
}

// ── Tool → Service Method Routing ───────────────────────────────────

type ToolHandler = (services: ServiceMap, input: Record<string, unknown>) => Promise<unknown>;

const toolHandlers: Record<string, ToolHandler> = {
  // ── Greenhouse ──────────────────────────────────────────────────
  gh_search_candidates: (s, i) =>
    s.greenhouse.searchCandidates(i.query as string, i.filters as any),
  gh_get_candidate: (s, i) =>
    s.greenhouse.getCandidate(i.candidateId as string),
  gh_list_candidates_by_stage: (s, i) =>
    s.greenhouse.listCandidatesByStage(i.jobId as string, i.stage as string),
  gh_get_job: (s, i) =>
    s.greenhouse.getJob(i.jobId as string),
  gh_list_jobs: (s, i) =>
    s.greenhouse.listJobs({ status: i.status as any, department: i.department as string | undefined }),
  gh_get_pipeline: (s, i) =>
    s.greenhouse.getPipeline(i.jobId as string),
  gh_get_analytics: (s, i) =>
    s.greenhouse.getAnalytics(i.jobId as string | undefined),
  gh_get_team: (s) =>
    s.greenhouse.getTeam(),
  gh_move_stage: (s, i) =>
    s.greenhouse.moveStage(i.candidateId as string, i.jobId as string, i.toStage as PipelineStageId, i.reason as string | undefined),
  gh_add_note: (s, i) =>
    s.greenhouse.addNote(i.candidateId as string, i.content as string, i.visibility as "private" | "team"),
  gh_reject_candidate: (s, i) =>
    s.greenhouse.rejectCandidate(i.candidateId as string, i.jobId as string, i.reason as string),
  gh_create_offer: (s, i) =>
    s.greenhouse.createOffer(i.candidateId as string, i.jobId as string, i.compensation as any),

  // ── LinkedIn ────────────────────────────────────────────────────
  li_search_profiles: (s, i) =>
    s.linkedin.searchProfiles(i.query as string, {
      skills: i.skills as string[] | undefined,
      location: i.location as string | undefined,
      company: i.company as string | undefined,
    }),
  li_get_profile: (s, i) =>
    s.linkedin.getProfile(i.profileId as string),
  li_send_inmail: (s, i) =>
    s.linkedin.sendInMail(i.profileId as string, i.subject as string, i.body as string),
  li_import_to_greenhouse: (s, i) =>
    s.linkedin.importToGreenhouse(i.profileId as string, i.jobId as string),

  // ── GoodTime ────────────────────────────────────────────────────
  gt_get_available_slots: (s, i) =>
    s.goodtime.getAvailableSlots(i.interviewerIds as string[], i.duration as number, i.dateRange as { start: string; end: string }),
  gt_schedule_interview: (s, i) =>
    s.goodtime.scheduleInterview(i.candidateId as string, i.jobId as string, i.interviewerIds as string[], i.slot as { start: string; end: string }, i.type as any),
  gt_reschedule_interview: (s, i) =>
    s.goodtime.rescheduleInterview(i.scheduleId as string, i.newSlot as { start: string; end: string }),
  gt_get_interview: (s, i) =>
    s.goodtime.getInterview(i.scheduleId as string),

  // ── HackerRank ──────────────────────────────────────────────────
  hr_list_templates: (s, i) =>
    s.hackerrank.listTemplates(i.category as any),
  hr_send_assessment: (s, i) =>
    s.hackerrank.sendAssessment(i.candidateId as string, i.templateId as string, i.jobId as string),
  hr_get_result: (s, i) =>
    s.hackerrank.getResult(i.assessmentId as string),

  // ── Adobe Sign ──────────────────────────────────────────────────
  as_generate_offer: (s, i) =>
    s.adobesign.generateOffer(i.candidateId as string, i.jobId as string, i.compensation as any),
  as_send_for_signature: (s, i) =>
    s.adobesign.sendForSignature(i.offerId as string),
  as_get_status: (s, i) =>
    s.adobesign.getStatus(i.offerId as string),
};

// ── Executor ────────────────────────────────────────────────────────

export class ToolExecutor {
  constructor(private services: ServiceMap) {}

  async execute(toolName: string, rawInput: Record<string, unknown>): Promise<ToolResult> {
    const start = Date.now();

    // 1. Check tool exists
    const definition = getToolDefinition(toolName);
    if (!definition) {
      return { tool: toolName, success: false, error: `Unknown tool "${toolName}"`, duration: Date.now() - start };
    }

    // 2. Validate input with Zod
    const schema = getToolSchema(toolName);
    if (schema) {
      const parsed = schema.safeParse(rawInput);
      if (!parsed.success) {
        return { tool: toolName, success: false, error: `Validation error: ${parsed.error.message}`, duration: Date.now() - start };
      }
      rawInput = parsed.data as Record<string, unknown>;
    }

    // 3. Route to handler
    const handler = toolHandlers[toolName];
    if (!handler) {
      return { tool: toolName, success: false, error: `No handler registered for "${toolName}"`, duration: Date.now() - start };
    }

    // 4. Execute
    try {
      const data = await handler(this.services, rawInput);
      return { tool: toolName, success: true, data, duration: Date.now() - start };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const isNotFound = err instanceof NotFoundError;
      const isValidation = err instanceof ValidationError;
      return {
        tool: toolName,
        success: false,
        error: `${isNotFound ? "NotFound" : isValidation ? "Validation" : "Error"}: ${message}`,
        duration: Date.now() - start,
      };
    }
  }

  /** Execute multiple tools in sequence, stopping on first failure if `stopOnError` is true. */
  async executeBatch(
    calls: { tool: string; input: Record<string, unknown> }[],
    stopOnError = false,
  ): Promise<ToolResult[]> {
    const results: ToolResult[] = [];
    for (const call of calls) {
      const result = await this.execute(call.tool, call.input);
      results.push(result);
      if (stopOnError && !result.success) break;
    }
    return results;
  }
}
