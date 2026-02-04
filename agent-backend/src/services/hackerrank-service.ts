import { nanoid } from "nanoid";
import { BaseService, NotFoundError } from "./base-service.js";
import type {
  AssessmentTemplate,
  AssessmentResult,
  SentAssessment,
} from "../types.js";

// ── Data shape stored in hackerrank.json ─────────────────────────────
// The JSON stores `candidateName` on assessments and `assessmentId` on
// results, neither of which exist on the exported types.

interface StoredAssessment extends Omit<SentAssessment, "result"> {
  candidateName: string;
}

interface StoredResult extends AssessmentResult {
  assessmentId: string;
}

interface HackerRankData {
  templates: AssessmentTemplate[];
  assessments: StoredAssessment[];
  results: StoredResult[];
}

// ── Service ─────────────────────────────────────────────────────────

export class HackerRankService extends BaseService {
  protected readonly dataFile = "hackerrank.json";

  private get db(): HackerRankData {
    return this.getData() as unknown as HackerRankData;
  }

  // ── hr_list_templates ─────────────────────────────────────────────

  async listTemplates(
    category?: AssessmentTemplate["category"],
  ): Promise<AssessmentTemplate[]> {
    const start = Date.now();
    await this.delay();

    let templates = this.findAll(this.db.templates);
    if (category) {
      templates = this.findWhere(templates, (t) => t.category === category);
    }

    this.log("listTemplates", "hr_list_templates", { category }, templates, "success", undefined, Date.now() - start);
    return templates;
  }

  // ── hr_send_assessment ────────────────────────────────────────────

  async sendAssessment(
    candidateId: string,
    templateId: string,
    jobId: string,
    candidateName?: string,
  ): Promise<StoredAssessment> {
    const start = Date.now();
    await this.delay();

    const template = this.findById(this.db.templates, templateId);
    if (!template) {
      throw new NotFoundError("template", templateId);
    }

    const now = new Date();
    const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const assessment: StoredAssessment = {
      id: `ha-${nanoid(6)}`,
      templateId,
      candidateId,
      candidateName: candidateName ?? "Unknown",
      jobId,
      status: "invited",
      sentAt: now.toISOString(),
      expiresAt: expires.toISOString(),
    };

    this.createRecord(this.db.assessments, assessment);

    this.log("sendAssessment", "hr_send_assessment", { candidateId, templateId, jobId }, assessment, "success", undefined, Date.now() - start);
    return assessment;
  }

  // ── hr_get_result ─────────────────────────────────────────────────

  async getResult(
    assessmentId: string,
  ): Promise<{ assessment: StoredAssessment; result: StoredResult | null }> {
    const start = Date.now();
    await this.delay();

    const assessment = this.findById(this.db.assessments, assessmentId);
    if (!assessment) {
      throw new NotFoundError("assessment", assessmentId);
    }

    const result = this.db.results.find((r) => r.assessmentId === assessmentId) ?? null;

    const output = { assessment, result };
    this.log("getResult", "hr_get_result", { assessmentId }, output, "success", undefined, Date.now() - start);
    return output;
  }
}
