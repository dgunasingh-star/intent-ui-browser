import { nanoid } from "nanoid";
import { BaseService, NotFoundError, ValidationError } from "./base-service.js";
import type {
  Candidate,
  CandidateNote,
  CandidateActivity,
  Job,
  PipelineEntry,
  PipelineStageConfig,
  PipelineStageId,
  StageTransition,
  TeamMember,
  PaginatedResult,
  PipelineFunnel,
  ConversionMetrics,
  SourceEffectiveness,
} from "../types.js";

// ── Data shape stored in greenhouse.json ────────────────────────────

interface GreenhouseData {
  pipelineStages: Record<string, PipelineStageConfig>;
  team: TeamMember[];
  jobs: Job[];
  candidates: Candidate[];
  pipelineEntries: PipelineEntry[];
}

// ── Service ─────────────────────────────────────────────────────────

export class GreenhouseService extends BaseService {
  protected readonly dataFile = "greenhouse.json";

  private get db(): GreenhouseData {
    return this.getData() as unknown as GreenhouseData;
  }

  // ── Candidates ──────────────────────────────────────────────────

  async searchCandidates(
    query: string,
    filters?: {
      stage?: string;
      jobId?: string;
      skills?: string[];
      location?: string;
    },
    limit = 20,
  ): Promise<Candidate[]> {
    const start = Date.now();
    await this.delay();

    let results = this.multiFieldSearch<Candidate>(
      this.db.candidates,
      query,
      ["firstName", "lastName", "currentTitle", "currentCompany", "skills", "tags", "location"],
    );

    if (filters) {
      if (filters.stage) {
        const idsInStage = new Set(
          this.findWhere(this.db.pipelineEntries, (pe) =>
            pe.currentStage === filters.stage && pe.status === "active",
          ).map((pe) => pe.candidateId),
        );
        results = results.filter((c) => idsInStage.has(c.id));
      }

      if (filters.jobId) {
        const idsForJob = new Set(
          this.findWhere(this.db.pipelineEntries, (pe) =>
            pe.jobId === filters.jobId && pe.status === "active",
          ).map((pe) => pe.candidateId),
        );
        results = results.filter((c) => idsForJob.has(c.id));
      }

      if (filters.skills?.length) {
        const lower = filters.skills.map((s) => s.toLowerCase());
        results = results.filter((c) =>
          lower.every((sk) =>
            c.skills.some((cs) => cs.toLowerCase().includes(sk)),
          ),
        );
      }

      if (filters.location) {
        results = results.filter((c) =>
          this.textMatch(c.location, filters.location!),
        );
      }
    }

    results = results.slice(0, limit);

    this.log("searchCandidates", "gh_search_candidates", { query, filters, limit }, results, "success", undefined, Date.now() - start);
    return results;
  }

  async getCandidate(candidateId: string): Promise<Candidate> {
    const start = Date.now();
    await this.delay();

    const candidate = this.findById(this.db.candidates, candidateId);
    if (!candidate) {
      this.log("getCandidate", "gh_get_candidate", { candidateId }, undefined, "failure", `Candidate ${candidateId} not found`, Date.now() - start);
      throw new NotFoundError("Candidate", candidateId);
    }

    this.log("getCandidate", "gh_get_candidate", { candidateId }, candidate, "success", undefined, Date.now() - start);
    return candidate;
  }

  async listCandidatesByStage(
    jobId: string,
    stage: string,
  ): Promise<Candidate[]> {
    const start = Date.now();
    await this.delay();

    const entries = this.findWhere(this.db.pipelineEntries, (pe) =>
      pe.jobId === jobId && pe.currentStage === stage && pe.status === "active",
    );

    const candidateIds = new Set(entries.map((e) => e.candidateId));
    const candidates = this.findWhere(this.db.candidates, (c) =>
      candidateIds.has(c.id),
    );

    this.log("listCandidatesByStage", "gh_list_candidates_by_stage", { jobId, stage }, candidates, "success", undefined, Date.now() - start);
    return candidates;
  }

  // ── Jobs ────────────────────────────────────────────────────────

  async getJob(jobId: string): Promise<Job> {
    const start = Date.now();
    await this.delay();

    const job = this.findById(this.db.jobs, jobId);
    if (!job) {
      this.log("getJob", "gh_get_job", { jobId }, undefined, "failure", `Job ${jobId} not found`, Date.now() - start);
      throw new NotFoundError("Job", jobId);
    }

    this.log("getJob", "gh_get_job", { jobId }, job, "success", undefined, Date.now() - start);
    return job;
  }

  async listJobs(filters?: {
    status?: Job["status"];
    department?: string;
  }): Promise<Job[]> {
    const start = Date.now();
    await this.delay();

    let jobs = this.findAll(this.db.jobs);

    if (filters?.status) {
      jobs = jobs.filter((j) => j.status === filters.status);
    }
    if (filters?.department) {
      jobs = jobs.filter((j) =>
        this.textMatch(j.department, filters.department!),
      );
    }

    this.log("listJobs", "gh_list_jobs", { filters }, jobs, "success", undefined, Date.now() - start);
    return jobs;
  }

  // ── Pipeline ────────────────────────────────────────────────────

  async getPipeline(jobId: string): Promise<{
    jobId: string;
    stages: {
      stage: PipelineStageConfig;
      candidates: (Candidate & { pipelineEntry: PipelineEntry })[];
    }[];
  }> {
    const start = Date.now();
    await this.delay();

    const job = this.findById(this.db.jobs, jobId);
    if (!job) {
      throw new NotFoundError("Job", jobId);
    }

    const entries = this.findWhere(this.db.pipelineEntries, (pe) =>
      pe.jobId === jobId && pe.status === "active",
    );

    const stageConfigs = Object.values(this.db.pipelineStages)
      .filter((s) => s.id !== "rejected")
      .sort((a, b) => a.order - b.order);

    const stages = stageConfigs.map((stageConfig) => {
      const stageEntries = entries.filter((e) => e.currentStage === stageConfig.id);
      const candidates = stageEntries.map((entry) => {
        const candidate = this.findById(this.db.candidates, entry.candidateId);
        return { ...candidate!, pipelineEntry: entry };
      });
      return { stage: stageConfig, candidates };
    });

    const result = { jobId, stages };
    this.log("getPipeline", "gh_get_pipeline", { jobId }, result, "success", undefined, Date.now() - start);
    return result;
  }

  // ── Stage Movement ──────────────────────────────────────────────

  async moveStage(
    candidateId: string,
    jobId: string,
    toStage: PipelineStageId,
    reason?: string,
  ): Promise<PipelineEntry> {
    const start = Date.now();
    await this.delay();

    // Validate the stage exists
    if (!this.db.pipelineStages[toStage]) {
      throw new ValidationError(`Invalid pipeline stage: ${toStage}`);
    }

    const entry = this.findWhere(this.db.pipelineEntries, (pe) =>
      pe.candidateId === candidateId && pe.jobId === jobId,
    )[0];

    if (!entry) {
      this.log("moveStage", "gh_move_stage", { candidateId, jobId, toStage, reason }, undefined, "failure", `No pipeline entry for candidate ${candidateId} on job ${jobId}`, Date.now() - start);
      throw new NotFoundError("PipelineEntry", `${candidateId}/${jobId}`);
    }

    const fromStage = entry.currentStage;
    const transition: StageTransition = {
      from: fromStage,
      to: toStage,
      timestamp: new Date().toISOString(),
      actorId: "tm-001", // default to recruiter
      notes: reason,
    };

    entry.currentStage = toStage;
    entry.stageHistory.push(transition);
    entry.lastActivityAt = transition.timestamp;

    // Add activity to candidate
    const candidate = this.findById(this.db.candidates, candidateId);
    if (candidate) {
      const activity: CandidateActivity = {
        type: "stage_change",
        timestamp: transition.timestamp,
        description: `Moved from ${fromStage} to ${toStage}${reason ? `: ${reason}` : ""}`,
        actorId: "tm-001",
      };
      candidate.activities.push(activity);
    }

    this.persistData();

    this.log("moveStage", "gh_move_stage", { candidateId, jobId, toStage, reason }, entry, "success", undefined, Date.now() - start);
    return entry;
  }

  // ── Notes ───────────────────────────────────────────────────────

  async addNote(
    candidateId: string,
    content: string,
    visibility: "private" | "team",
  ): Promise<CandidateNote> {
    const start = Date.now();
    await this.delay();

    const candidate = this.findById(this.db.candidates, candidateId);
    if (!candidate) {
      this.log("addNote", "gh_add_note", { candidateId, content, visibility }, undefined, "failure", `Candidate ${candidateId} not found`, Date.now() - start);
      throw new NotFoundError("Candidate", candidateId);
    }

    const note: CandidateNote = {
      id: `note-${nanoid(8)}`,
      authorId: "tm-001",
      content,
      createdAt: new Date().toISOString(),
      visibility,
    };

    candidate.notes.push(note);

    const activity: CandidateActivity = {
      type: "note_added",
      timestamp: note.createdAt,
      description: `Note added (${visibility})`,
      actorId: "tm-001",
    };
    candidate.activities.push(activity);

    this.persistData();

    this.log("addNote", "gh_add_note", { candidateId, content, visibility }, note, "success", undefined, Date.now() - start);
    return note;
  }

  // ── Rejection ───────────────────────────────────────────────────

  async rejectCandidate(
    candidateId: string,
    jobId: string,
    reason: string,
  ): Promise<PipelineEntry> {
    const start = Date.now();
    await this.delay();

    const entry = this.findWhere(this.db.pipelineEntries, (pe) =>
      pe.candidateId === candidateId && pe.jobId === jobId,
    )[0];

    if (!entry) {
      this.log("rejectCandidate", "gh_reject_candidate", { candidateId, jobId, reason }, undefined, "failure", `No pipeline entry for candidate ${candidateId} on job ${jobId}`, Date.now() - start);
      throw new NotFoundError("PipelineEntry", `${candidateId}/${jobId}`);
    }

    const fromStage = entry.currentStage;
    const now = new Date().toISOString();

    const transition: StageTransition = {
      from: fromStage,
      to: "rejected",
      timestamp: now,
      actorId: "tm-001",
      notes: reason,
    };

    entry.currentStage = "rejected";
    entry.status = "rejected";
    entry.rejectionReason = reason;
    entry.stageHistory.push(transition);
    entry.lastActivityAt = now;

    const candidate = this.findById(this.db.candidates, candidateId);
    if (candidate) {
      const activity: CandidateActivity = {
        type: "stage_change",
        timestamp: now,
        description: `Rejected from ${fromStage}: ${reason}`,
        actorId: "tm-001",
      };
      candidate.activities.push(activity);
    }

    this.persistData();

    this.log("rejectCandidate", "gh_reject_candidate", { candidateId, jobId, reason }, entry, "success", undefined, Date.now() - start);
    return entry;
  }

  // ── Offer Creation ──────────────────────────────────────────────

  async createOffer(
    candidateId: string,
    jobId: string,
    compensation: {
      baseSalary: number;
      currency?: string;
      equityPercent?: number;
      signingBonus?: number;
      annualBonus?: string;
      benefits?: string[];
    },
  ): Promise<{ candidateId: string; jobId: string; offerId: string; compensation: typeof compensation }> {
    const start = Date.now();
    await this.delay();

    const candidate = this.findById(this.db.candidates, candidateId);
    if (!candidate) {
      throw new NotFoundError("Candidate", candidateId);
    }

    const job = this.findById(this.db.jobs, jobId);
    if (!job) {
      throw new NotFoundError("Job", jobId);
    }

    // Move candidate to offer stage if not already there
    const entry = this.findWhere(this.db.pipelineEntries, (pe) =>
      pe.candidateId === candidateId && pe.jobId === jobId,
    )[0];

    if (entry && entry.currentStage !== "offer") {
      const now = new Date().toISOString();
      const transition: StageTransition = {
        from: entry.currentStage,
        to: "offer",
        timestamp: now,
        actorId: "tm-001",
        notes: "Moved to offer stage — offer created",
      };
      entry.currentStage = "offer";
      entry.stageHistory.push(transition);
      entry.lastActivityAt = now;
    }

    // Generate an offer ID and link to candidate
    const offerId = `as-${nanoid(6)}`;
    candidate.offer_id = offerId;

    this.persistData();

    const result = {
      candidateId,
      jobId,
      offerId,
      compensation: {
        ...compensation,
        currency: compensation.currency ?? "USD",
        benefits: compensation.benefits ?? [],
      },
    };

    this.log("createOffer", "gh_create_offer", { candidateId, jobId, compensation }, result, "success", undefined, Date.now() - start);
    return result;
  }

  // ── Team ────────────────────────────────────────────────────────

  async getTeam(): Promise<TeamMember[]> {
    const start = Date.now();
    await this.delay();

    const team = this.findAll(this.db.team);

    this.log("getTeam", "gh_get_team", {}, team, "success", undefined, Date.now() - start);
    return team;
  }

  // ── Analytics ───────────────────────────────────────────────────

  async getAnalytics(jobId?: string): Promise<{
    funnel: PipelineFunnel;
    conversions: ConversionMetrics;
    sourceEffectiveness: SourceEffectiveness[];
  }> {
    const start = Date.now();
    await this.delay();

    const entries = jobId
      ? this.findWhere(this.db.pipelineEntries, (pe) => pe.jobId === jobId)
      : this.findAll(this.db.pipelineEntries);

    const candidateIds = new Set(entries.map((e) => e.candidateId));
    const candidates = this.findWhere(this.db.candidates, (c) =>
      candidateIds.has(c.id),
    );

    // ── Funnel ──
    const stageOrder: PipelineStageId[] = [
      "sourced", "applied", "screening", "phone_screen",
      "technical", "onsite", "offer", "hired",
    ];

    const stageCounts = new Map<string, number>();
    for (const stage of stageOrder) {
      stageCounts.set(stage, 0);
    }
    for (const entry of entries) {
      // Count candidates who reached each stage (current + all history)
      const reached = new Set<string>();
      reached.add(entry.currentStage);
      for (const t of entry.stageHistory) {
        reached.add(t.to);
      }
      for (const stage of reached) {
        stageCounts.set(stage, (stageCounts.get(stage) ?? 0) + 1);
      }
    }

    const funnelStages = stageOrder.map((stage) => ({
      stage,
      count: stageCounts.get(stage) ?? 0,
      avgDaysInStage: Math.round(Math.random() * 5 + 2), // simulated
    }));

    const totalCandidates = entries.length;
    const hiredCount = entries.filter((e) => e.currentStage === "hired").length;
    const conversionRate = totalCandidates > 0
      ? Math.round((hiredCount / totalCandidates) * 100)
      : 0;

    const funnel: PipelineFunnel = {
      jobId: jobId ?? "all",
      stages: funnelStages,
      totalCandidates,
      conversionRate,
    };

    // ── Conversions ──
    const countAt = (stage: string) => stageCounts.get(stage) ?? 0;
    const safeRate = (from: number, to: number) =>
      from > 0 ? Math.round((to / from) * 100) : 0;

    const conversions: ConversionMetrics = {
      period: "last_30_days",
      applicationToScreen: safeRate(countAt("applied"), countAt("screening")),
      screenToInterview: safeRate(countAt("screening"), countAt("phone_screen") + countAt("technical")),
      interviewToOffer: safeRate(countAt("phone_screen") + countAt("technical") + countAt("onsite"), countAt("offer")),
      offerToHire: safeRate(countAt("offer"), countAt("hired")),
      overallConversion: conversionRate,
    };

    // ── Source effectiveness ──
    const sourceMap = new Map<string, { total: number; hired: number }>();
    for (const c of candidates) {
      const entry = sourceMap.get(c.source) ?? { total: 0, hired: 0 };
      entry.total++;
      const pe = entries.find((e) => e.candidateId === c.id);
      if (pe?.currentStage === "hired") {
        entry.hired++;
      }
      sourceMap.set(c.source, entry);
    }

    const sourceEffectiveness: SourceEffectiveness[] = Array.from(
      sourceMap.entries(),
    ).map(([source, { total, hired }]) => ({
      source,
      candidateCount: total,
      hireCount: hired,
      avgTimeToHire: Math.round(Math.random() * 20 + 15), // simulated
      conversionRate: safeRate(total, hired),
      qualityScore: Math.round(Math.random() * 30 + 60), // simulated 60-90
    }));

    const result = { funnel, conversions, sourceEffectiveness };
    this.log("getAnalytics", "gh_get_analytics", { jobId }, result, "success", undefined, Date.now() - start);
    return result;
  }
}
