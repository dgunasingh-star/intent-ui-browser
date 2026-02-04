import { nanoid } from "nanoid";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { BaseService, NotFoundError, ValidationError } from "./base-service.js";
import type {
  LinkedInProfile,
  Candidate,
  PipelineEntry,
  CandidateActivity,
} from "../types.js";

// ── Data shapes in linkedin.json ────────────────────────────────────

/** InMail as stored in the JSON file (differs from types.ts InMail) */
interface StoredInMail {
  id: string;
  toProfileId: string;
  toName: string;
  fromTeamMemberId: string;
  fromName: string;
  subject: string;
  body: string;
  sentAt: string;
  status: "sent" | "delivered" | "read" | "replied" | "bounced";
  reply: { body: string; repliedAt: string } | null;
}

interface LinkedInData {
  profiles: LinkedInProfile[];
  inmails: StoredInMail[];
}

// ── Greenhouse data shape (for cross-service import) ────────────────

interface GreenhouseData {
  pipelineStages: Record<string, unknown>;
  team: unknown[];
  jobs: { id: string }[];
  candidates: Candidate[];
  pipelineEntries: PipelineEntry[];
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ── Service ─────────────────────────────────────────────────────────

export class LinkedInService extends BaseService {
  protected readonly dataFile = "linkedin.json";

  private get db(): LinkedInData {
    return this.getData() as unknown as LinkedInData;
  }

  // ── Profile Search ──────────────────────────────────────────────

  async searchProfiles(
    query: string,
    filters?: {
      skills?: string[];
      location?: string;
      company?: string;
    },
  ): Promise<LinkedInProfile[]> {
    const start = Date.now();
    await this.delay();

    let results = this.multiFieldSearch<LinkedInProfile>(
      this.db.profiles,
      query,
      ["firstName", "lastName", "headline", "skills", "location"],
    );

    if (filters) {
      if (filters.skills?.length) {
        const lower = filters.skills.map((s) => s.toLowerCase());
        results = results.filter((p) =>
          lower.every((sk) =>
            p.skills.some((ps) => ps.toLowerCase().includes(sk)),
          ),
        );
      }

      if (filters.location) {
        results = results.filter((p) =>
          this.textMatch(p.location, filters.location!),
        );
      }

      if (filters.company) {
        const companyLower = filters.company.toLowerCase();
        results = results.filter((p) =>
          p.experience.some((e) =>
            e.company.toLowerCase().includes(companyLower),
          ),
        );
      }
    }

    this.log("searchProfiles", "li_search_profiles", { query, filters }, results, "success", undefined, Date.now() - start);
    return results;
  }

  // ── Get Profile ─────────────────────────────────────────────────

  async getProfile(profileId: string): Promise<LinkedInProfile> {
    const start = Date.now();
    await this.delay();

    const profile = this.findById(this.db.profiles, profileId);
    if (!profile) {
      this.log("getProfile", "li_get_profile", { profileId }, undefined, "failure", `Profile ${profileId} not found`, Date.now() - start);
      throw new NotFoundError("LinkedInProfile", profileId);
    }

    this.log("getProfile", "li_get_profile", { profileId }, profile, "success", undefined, Date.now() - start);
    return profile;
  }

  // ── Send InMail ─────────────────────────────────────────────────

  async sendInMail(
    profileId: string,
    subject: string,
    body: string,
  ): Promise<StoredInMail> {
    const start = Date.now();
    await this.delay();

    const profile = this.findById(this.db.profiles, profileId);
    if (!profile) {
      this.log("sendInMail", "li_send_inmail", { profileId, subject }, undefined, "failure", `Profile ${profileId} not found`, Date.now() - start);
      throw new NotFoundError("LinkedInProfile", profileId);
    }

    const inmail: StoredInMail = {
      id: `im-${nanoid(6)}`,
      toProfileId: profileId,
      toName: `${profile.firstName} ${profile.lastName}`,
      fromTeamMemberId: "tm-001",
      fromName: "Sarah Chen",
      subject,
      body,
      sentAt: new Date().toISOString(),
      status: "sent",
      reply: null,
    };

    this.db.inmails.push(inmail);
    this.persistData();

    this.log("sendInMail", "li_send_inmail", { profileId, subject, body }, inmail, "success", undefined, Date.now() - start);
    return inmail;
  }

  // ── Import to Greenhouse ────────────────────────────────────────

  async importToGreenhouse(
    profileId: string,
    jobId: string,
  ): Promise<{ candidate: Candidate; pipelineEntry: PipelineEntry }> {
    const start = Date.now();
    await this.delay();

    const profile = this.findById(this.db.profiles, profileId);
    if (!profile) {
      this.log("importToGreenhouse", "li_import_to_greenhouse", { profileId, jobId }, undefined, "failure", `Profile ${profileId} not found`, Date.now() - start);
      throw new NotFoundError("LinkedInProfile", profileId);
    }

    // Check if already imported
    if (profile.candidateId) {
      throw new ValidationError(
        `Profile ${profileId} is already linked to candidate ${profile.candidateId}`,
      );
    }

    // Load greenhouse data directly
    const ghPath = join(__dirname, "..", "data", "greenhouse.json");
    const ghRaw = readFileSync(ghPath, "utf-8");
    const ghData = JSON.parse(ghRaw) as GreenhouseData;

    // Verify job exists
    const job = ghData.jobs.find((j) => j.id === jobId);
    if (!job) {
      this.log("importToGreenhouse", "li_import_to_greenhouse", { profileId, jobId }, undefined, "failure", `Job ${jobId} not found`, Date.now() - start);
      throw new NotFoundError("Job", jobId);
    }

    // Build candidate from profile
    const now = new Date().toISOString();
    const candidateId = `cand-${nanoid(6)}`;

    const candidate: Candidate = {
      id: candidateId,
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: `${profile.firstName.toLowerCase()}.${profile.lastName.toLowerCase()}@email.com`,
      location: profile.location,
      currentTitle: profile.experience[0]?.title ?? "",
      currentCompany: profile.experience[0]?.company ?? "",
      yearsOfExperience: this.estimateYearsOfExperience(profile),
      skills: [...profile.skills],
      experience: profile.experience.map((e) => ({
        company: e.company,
        title: e.title,
        startDate: e.startDate,
        endDate: e.endDate ?? undefined,
        current: e.current,
        description: e.description ?? "",
      })),
      education: profile.education.map((e) => ({
        institution: e.institution,
        degree: e.degree,
        field: e.field ?? e.degree,
        graduationYear: e.graduationYear,
      })),
      source: "linkedin",
      appliedAt: now,
      notes: [],
      activities: [
        {
          type: "stage_change",
          timestamp: now,
          description: `Imported from LinkedIn profile ${profileId}`,
          actorId: "tm-001",
        } satisfies CandidateActivity,
      ],
      tags: ["imported-from-linkedin"],
      linkedin_profile_id: profileId,
    };

    // Create pipeline entry
    const pipelineEntry: PipelineEntry = {
      id: `pe-${nanoid(6)}`,
      candidateId,
      jobId,
      currentStage: "sourced",
      status: "active",
      matchScore: 0,
      stageHistory: [
        {
          from: "sourced",
          to: "sourced",
          timestamp: now,
          actorId: "tm-001",
          notes: `Imported from LinkedIn — ${profile.headline}`,
        },
      ],
      appliedAt: now,
      lastActivityAt: now,
    };

    // Write to greenhouse
    ghData.candidates.push(candidate);
    ghData.pipelineEntries.push(pipelineEntry);
    writeFileSync(ghPath, JSON.stringify(ghData, null, 2) + "\n", "utf-8");

    // Link profile to candidate
    profile.candidateId = candidateId;
    this.persistData();

    const result = { candidate, pipelineEntry };
    this.log("importToGreenhouse", "li_import_to_greenhouse", { profileId, jobId }, result, "success", undefined, Date.now() - start);
    return result;
  }

  // ── Helpers ─────────────────────────────────────────────────────

  private estimateYearsOfExperience(profile: LinkedInProfile): number {
    if (profile.experience.length === 0) return 0;
    const earliest = profile.experience
      .map((e) => new Date(e.startDate).getTime())
      .reduce((min, t) => Math.min(min, t), Infinity);
    return Math.round(
      (Date.now() - earliest) / (1000 * 60 * 60 * 24 * 365),
    );
  }
}
