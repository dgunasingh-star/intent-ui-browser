// Intent UI Agent Backend — Type Definitions

// ─── Candidate ───────────────────────────────────────────────────

export interface Experience {
  company: string;
  title: string;
  startDate: string; // ISO 8601
  endDate?: string;
  current: boolean;
  description: string;
  location?: string;
}

export interface Education {
  institution: string;
  degree: string;
  field: string;
  graduationYear: number;
  gpa?: number;
}

export interface CandidateNote {
  id: string;
  authorId: string;
  content: string;
  createdAt: string;
  visibility: "private" | "team";
}

export interface CandidateActivity {
  type: "stage_change" | "note_added" | "email_sent" | "interview_scheduled" | "score_submitted";
  timestamp: string;
  description: string;
  actorId?: string;
}

export interface Candidate {
  id: string; // cand-XXX
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  location: string;
  currentTitle: string;
  currentCompany: string;
  yearsOfExperience: number;
  skills: string[];
  experience: Experience[];
  education: Education[];
  resumeUrl?: string;
  avatarUrl?: string;
  source: "linkedin" | "referral" | "careers_page" | "agency" | "direct";
  appliedAt: string;
  notes: CandidateNote[];
  activities: CandidateActivity[];
  tags: string[];
  linkedin_profile_id?: string;
  assessment_id?: string;
  interview_ids?: string[];
  offer_id?: string;
}

// ─── Job ─────────────────────────────────────────────────────────

export interface Compensation {
  salaryMin: number;
  salaryMax: number;
  currency: string;
  equityMin?: number;
  equityMax?: number;
  bonus?: string;
}

export interface JobRequirements {
  required: string[];
  preferred: string[];
  yearsExperience: number;
  education?: string;
}

export interface Job {
  id: string; // job-XXX
  title: string;
  department: string;
  team?: string;
  location: string;
  type: "full_time" | "part_time" | "contract";
  remote: "remote" | "hybrid" | "onsite";
  compensation: Compensation;
  requirements: JobRequirements;
  description: string;
  hiringManagerId: string;
  recruiterId: string;
  status: "open" | "closed" | "paused" | "draft";
  openedAt: string;
  closedAt?: string;
  targetHireDate?: string;
  headcount: number;
  filled: number;
}

// ─── Pipeline ────────────────────────────────────────────────────

export type PipelineStageId =
  | "sourced"
  | "applied"
  | "screening"
  | "phone_screen"
  | "technical"
  | "onsite"
  | "offer"
  | "hired"
  | "rejected";

export interface PipelineStageConfig {
  id: PipelineStageId;
  label: string;
  order: number;
  color: string;
  autoActions?: string[];
}

export interface StageTransition {
  from: PipelineStageId;
  to: PipelineStageId;
  timestamp: string;
  actorId: string;
  notes?: string;
}

export interface PipelineEntry {
  id: string; // pe-XXX
  candidateId: string;
  jobId: string;
  currentStage: PipelineStageId;
  status: "active" | "completed" | "rejected";
  matchScore: number; // 0–100
  stageHistory: StageTransition[];
  rejectionReason?: string;
  appliedAt: string;
  lastActivityAt: string;
}

// ─── Interview ───────────────────────────────────────────────────

export interface InterviewFeedback {
  interviewerId: string;
  rating: number; // 1–5
  strengths: string[];
  concerns: string[];
  recommendation: "strong_yes" | "yes" | "neutral" | "no" | "strong_no";
  notes: string;
  submittedAt: string;
}

export interface Interview {
  id: string;
  candidateId: string;
  jobId: string;
  type: "phone_screen" | "technical" | "behavioral" | "onsite" | "hiring_manager";
  scheduledAt: string;
  duration: number; // minutes
  interviewerIds: string[];
  status: "scheduled" | "completed" | "cancelled" | "no_show";
  feedback?: InterviewFeedback[];
  location?: string;
  meetingLink?: string;
}

// ─── Team ────────────────────────────────────────────────────────

export interface TeamMember {
  id: string; // tm-XXX
  name: string;
  email: string;
  role: "recruiter" | "hiring_manager" | "interviewer" | "coordinator" | "admin";
  department: string;
  title: string;
  avatarUrl?: string;
  activeJobIds: string[];
}

// ─── Analytics ───────────────────────────────────────────────────

export interface PipelineFunnel {
  jobId: string;
  stages: { stage: PipelineStageId; count: number; avgDaysInStage: number }[];
  totalCandidates: number;
  conversionRate: number;
}

export interface ConversionMetrics {
  period: string;
  applicationToScreen: number;
  screenToInterview: number;
  interviewToOffer: number;
  offerToHire: number;
  overallConversion: number;
}

export interface SourceEffectiveness {
  source: string;
  candidateCount: number;
  hireCount: number;
  avgTimeToHire: number;
  conversionRate: number;
  qualityScore: number;
}

// ─── Agent ───────────────────────────────────────────────────────

export type IntentType =
  | "search_candidates"
  | "view_candidate"
  | "compare_candidates"
  | "schedule_interview"
  | "send_assessment"
  | "move_stage"
  | "send_offer"
  | "send_inmail"
  | "view_pipeline"
  | "view_analytics"
  | "general_question"
  | "unknown";

export interface Entity {
  type: "candidate" | "job" | "stage" | "date" | "skill" | "number";
  value: string;
  raw: string;
  confidence: number;
}

export interface ParsedIntent {
  type: IntentType;
  confidence: number;
  entities: Entity[];
  rawText: string;
}

export interface ConversationTurn {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  intent?: ParsedIntent;
  uiDirective?: UIDirective;
}

export interface AgentContext {
  conversationHistory: ConversationTurn[];
  currentView?: UIDirective;
  selectedCandidates: string[];
  activeJobId?: string;
  userPreferences: Record<string, unknown>;
}

export interface PlanStep {
  tool: string;
  params: Record<string, unknown>;
  description: string;
  requiresApproval: boolean;
}

export interface AgentPlan {
  intent: ParsedIntent;
  steps: PlanStep[];
  explanation: string;
  estimatedActions: number;
}

export interface ApprovalRequest {
  planId: string;
  plan: AgentPlan;
  message: string;
}

export interface ApprovalResponse {
  planId: string;
  approved: boolean;
  modifications?: string;
}

export interface UIDirective {
  component: string;
  config: Record<string, unknown>;
  data?: {
    source?: "tool" | "static";
    query?: Record<string, unknown>;
    static?: unknown;
  };
  children?: UIDirective[];
  key?: string;
  transition?: "fade" | "slide" | "morph" | "none";
}

// ─── Tool ────────────────────────────────────────────────────────

export type ToolActionType = "read" | "create" | "update" | "delete" | "communicate";
export type ApprovalMode = "never" | "first_time" | "always";
export type RiskLevel = "low" | "medium" | "high";

export interface ToolPermission {
  action: ToolActionType;
  approvalRequired: ApprovalMode;
  riskLevel: RiskLevel;
}

export interface ToolParameter {
  type: "string" | "number" | "boolean" | "array" | "object";
  description: string;
  required: boolean;
  enum?: string[];
  default?: unknown;
  items?: { type: string };
}

export interface ToolDefinition {
  name: string;
  description: string;
  service: "greenhouse" | "linkedin" | "goodtime" | "hackerrank" | "adobesign";
  permission: ToolPermission;
  parameters: Record<string, ToolParameter>;
}

export interface ToolResult {
  tool: string;
  success: boolean;
  data?: unknown;
  error?: string;
  duration: number; // ms
}

// ─── External Systems ───────────────────────────────────────────

export interface LinkedInExperience {
  company: string;
  title: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description?: string;
}

export interface LinkedInEducation {
  institution: string;
  degree: string;
  field: string;
  graduationYear: number;
}

export interface LinkedInProfile {
  id: string; // li-XXX
  firstName: string;
  lastName: string;
  headline: string;
  location: string;
  profileUrl: string;
  connections: number;
  experience: LinkedInExperience[];
  education: LinkedInEducation[];
  skills: string[];
  candidateId?: string; // cross-ref to greenhouse
}

export interface InMailReply {
  content: string;
  repliedAt: string;
}

export interface InMail {
  id: string;
  profileId: string;
  subject: string;
  body: string;
  sentAt: string;
  sentBy: string;
  status: "sent" | "delivered" | "read" | "replied" | "bounced";
  reply?: InMailReply;
}

export interface TimeSlot {
  start: string;
  end: string;
}

export interface InterviewerAvailability {
  interviewerId: string;
  slots: TimeSlot[];
}

export interface GoodTimeSchedule {
  id: string; // gt-XXX
  candidateId: string;
  jobId: string;
  type: "phone_screen" | "technical" | "onsite" | "behavioral" | "hiring_manager";
  status: "pending" | "scheduled" | "completed" | "cancelled";
  scheduledAt?: string;
  duration: number; // minutes
  interviewerIds: string[];
  meetingLink?: string;
  location?: string;
  cancelReason?: string;
}

export interface AssessmentTemplate {
  id: string; // tpl-XXX
  name: string;
  category: "frontend" | "backend" | "fullstack" | "data" | "general";
  duration: number; // minutes
  questionCount: number;
  skills: string[];
}

export interface AssessmentResult {
  overallScore: number; // 0–100
  sectionScores: { section: string; score: number; maxScore: number }[];
  completedAt: string;
  timeSpent: number; // minutes
}

export interface SentAssessment {
  id: string; // ha-XXX
  templateId: string;
  candidateId: string;
  jobId: string;
  status: "invited" | "in_progress" | "completed" | "expired";
  sentAt: string;
  expiresAt: string;
  completedAt?: string;
  result?: AssessmentResult;
}

export interface OfferCompensation {
  baseSalary: number;
  currency: string;
  equityPercent?: number;
  signingBonus?: number;
  annualBonus?: string;
  benefits: string[];
}

export interface OfferLetter {
  id: string; // as-XXX
  candidateId: string;
  jobId: string;
  status: "draft" | "sent" | "viewed" | "signed" | "declined" | "expired";
  compensation: OfferCompensation;
  startDate: string;
  expiresAt: string;
  sentAt?: string;
  signedAt?: string;
  declinedAt?: string;
  documentUrl?: string;
}

// ─── Utility ─────────────────────────────────────────────────────

export interface PaginationParams {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface SearchQuery {
  text?: string;
  filters: Record<string, unknown>;
  pagination?: PaginationParams;
}

export interface OperationLog {
  id: string;
  operation: string;
  tool: string;
  input: Record<string, unknown>;
  output?: unknown;
  status: "success" | "failure" | "pending";
  timestamp: string;
  duration?: number;
  error?: string;
}
