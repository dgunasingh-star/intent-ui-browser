import { nanoid } from "nanoid";
import { BaseService, NotFoundError, ValidationError } from "./base-service.js";
import type { GoodTimeSchedule, TimeSlot } from "../types.js";

// ── Data shape stored in goodtime.json ──────────────────────────────
// The JSON has extra fields (candidateName, teamMemberId, name, role)
// that don't exist on the exported types, so we use local interfaces.

interface StoredSchedule extends GoodTimeSchedule {
  candidateName: string;
}

interface StoredAvailability {
  teamMemberId: string;
  name: string;
  role: string;
  slots: TimeSlot[];
}

interface GoodTimeData {
  schedules: StoredSchedule[];
  availability: StoredAvailability[];
}

// ── Service ─────────────────────────────────────────────────────────

export class GoodTimeService extends BaseService {
  protected readonly dataFile = "goodtime.json";

  private get db(): GoodTimeData {
    return this.getData() as unknown as GoodTimeData;
  }

  // ── gt_get_interview ──────────────────────────────────────────────

  async getInterview(scheduleId: string): Promise<StoredSchedule> {
    const start = Date.now();
    await this.delay();

    const schedule = this.findById(this.db.schedules, scheduleId);
    if (!schedule) {
      throw new NotFoundError("schedule", scheduleId);
    }

    this.log("getInterview", "gt_get_interview", { scheduleId }, schedule, "success", undefined, Date.now() - start);
    return schedule;
  }

  // ── gt_get_available_slots ────────────────────────────────────────

  async getAvailableSlots(
    interviewerIds: string[],
    duration: number,
    dateRange: { start: string; end: string },
  ): Promise<TimeSlot[]> {
    const start = Date.now();
    await this.delay();

    const rangeStart = new Date(dateRange.start).getTime();
    const rangeEnd = new Date(dateRange.end).getTime();
    const durationMs = duration * 60 * 1000;

    // Collect availability slots for each requested interviewer, clipped to date range
    const perInterviewer: TimeSlot[][] = interviewerIds.map((id) => {
      const avail = this.db.availability.find((a) => a.teamMemberId === id);
      if (!avail) return [];

      return avail.slots
        .map((slot) => {
          const s = Math.max(new Date(slot.start).getTime(), rangeStart);
          const e = Math.min(new Date(slot.end).getTime(), rangeEnd);
          if (s >= e) return null;
          return { start: new Date(s).toISOString(), end: new Date(e).toISOString() };
        })
        .filter((s): s is TimeSlot => s !== null);
    });

    // If any interviewer has no availability, there are no common slots
    if (perInterviewer.some((slots) => slots.length === 0)) {
      this.log("getAvailableSlots", "gt_get_available_slots", { interviewerIds, duration, dateRange }, [], "success", undefined, Date.now() - start);
      return [];
    }

    // Compute intersection across all interviewers
    let overlaps = perInterviewer[0];
    for (let i = 1; i < perInterviewer.length; i++) {
      overlaps = this.intersectSlotArrays(overlaps, perInterviewer[i]);
    }

    // Break overlapping windows into duration-sized chunks
    const result: TimeSlot[] = [];
    for (const window of overlaps) {
      const wStart = new Date(window.start).getTime();
      const wEnd = new Date(window.end).getTime();
      let cursor = wStart;
      while (cursor + durationMs <= wEnd) {
        result.push({
          start: new Date(cursor).toISOString(),
          end: new Date(cursor + durationMs).toISOString(),
        });
        cursor += durationMs;
      }
    }

    this.log("getAvailableSlots", "gt_get_available_slots", { interviewerIds, duration, dateRange }, result, "success", undefined, Date.now() - start);
    return result;
  }

  /** Compute pairwise intersection of two slot arrays. */
  private intersectSlotArrays(a: TimeSlot[], b: TimeSlot[]): TimeSlot[] {
    const result: TimeSlot[] = [];
    for (const sa of a) {
      const aStart = new Date(sa.start).getTime();
      const aEnd = new Date(sa.end).getTime();
      for (const sb of b) {
        const bStart = new Date(sb.start).getTime();
        const bEnd = new Date(sb.end).getTime();
        if (aStart < bEnd && bStart < aEnd) {
          result.push({
            start: new Date(Math.max(aStart, bStart)).toISOString(),
            end: new Date(Math.min(aEnd, bEnd)).toISOString(),
          });
        }
      }
    }
    return result;
  }

  // ── gt_schedule_interview ─────────────────────────────────────────

  async scheduleInterview(
    candidateId: string,
    jobId: string,
    interviewerIds: string[],
    slot: TimeSlot,
    type: GoodTimeSchedule["type"],
    candidateName?: string,
  ): Promise<StoredSchedule> {
    const start = Date.now();
    await this.delay();

    const durationMs = new Date(slot.end).getTime() - new Date(slot.start).getTime();
    const duration = Math.round(durationMs / 60000);

    const schedule: StoredSchedule = {
      id: `gt-${nanoid(6)}`,
      candidateName: candidateName ?? "Unknown",
      candidateId,
      jobId,
      type,
      status: "scheduled",
      scheduledAt: slot.start,
      duration,
      interviewerIds,
      meetingLink: `https://meet.google.com/${nanoid(3)}-${nanoid(4)}-${nanoid(3)}`,
    };

    this.createRecord(this.db.schedules, schedule);

    this.log("scheduleInterview", "gt_schedule_interview", { candidateId, jobId, interviewerIds, slot, type }, schedule, "success", undefined, Date.now() - start);
    return schedule;
  }

  // ── gt_reschedule_interview ───────────────────────────────────────

  async rescheduleInterview(
    scheduleId: string,
    newSlot: TimeSlot,
  ): Promise<StoredSchedule> {
    const start = Date.now();
    await this.delay();

    const schedule = this.findById(this.db.schedules, scheduleId);
    if (!schedule) {
      throw new NotFoundError("schedule", scheduleId);
    }

    if (schedule.status !== "scheduled") {
      throw new ValidationError(
        `Cannot reschedule interview "${scheduleId}" — status is "${schedule.status}" (must be "scheduled")`,
      );
    }

    const durationMs = new Date(newSlot.end).getTime() - new Date(newSlot.start).getTime();
    const duration = Math.round(durationMs / 60000);

    const updated = this.updateRecord(this.db.schedules, scheduleId, {
      scheduledAt: newSlot.start,
      duration,
    } as Partial<StoredSchedule>);

    this.log("rescheduleInterview", "gt_reschedule_interview", { scheduleId, newSlot }, updated, "success", undefined, Date.now() - start);
    return updated;
  }
}
