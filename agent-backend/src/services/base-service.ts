import { nanoid } from "nanoid";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import type { PaginatedResult, OperationLog } from "../types.js";

export class NotFoundError extends Error {
  constructor(entity: string, id: string) {
    super(`${entity} with id "${id}" not found`);
    this.name = "NotFoundError";
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export abstract class BaseService {
  protected abstract readonly dataFile: string;
  protected data: Record<string, unknown> | null = null;
  protected operationLog: OperationLog[] = [];
  private latencyEnabled: boolean;

  constructor(options?: { latency?: boolean }) {
    this.latencyEnabled = options?.latency ?? true;
  }

  // ── Data Loading ──────────────────────────────────────────────────

  protected loadData(): Record<string, unknown> {
    const filePath = join(__dirname, "..", "data", this.dataFile);
    const raw = readFileSync(filePath, "utf-8");
    this.data = JSON.parse(raw) as Record<string, unknown>;
    return this.data;
  }

  protected getData(): Record<string, unknown> {
    if (this.data === null) {
      return this.loadData();
    }
    return this.data;
  }

  protected persistData(): void {
    if (this.data === null) return;
    const filePath = join(__dirname, "..", "data", this.dataFile);
    writeFileSync(filePath, JSON.stringify(this.data, null, 2) + "\n", "utf-8");
  }

  // ── CRUD Helpers ──────────────────────────────────────────────────

  protected findById<T extends { id: string }>(
    collection: T[],
    id: string,
  ): T | undefined {
    return collection.find((item) => item.id === id);
  }

  protected findAll<T>(collection: T[]): T[] {
    return [...collection];
  }

  protected findWhere<T>(
    collection: T[],
    predicate: (item: T) => boolean,
  ): T[] {
    return collection.filter(predicate);
  }

  protected createRecord<T extends { id: string }>(
    collection: T[],
    record: T,
  ): T {
    collection.push(record);
    this.persistData();
    return record;
  }

  protected updateRecord<T extends { id: string }>(
    collection: T[],
    id: string,
    updates: Partial<T>,
  ): T {
    const index = collection.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundError(this.dataFile.replace(".json", ""), id);
    }
    Object.assign(collection[index], updates);
    this.persistData();
    return collection[index];
  }

  protected deleteRecord<T extends { id: string }>(
    collection: T[],
    id: string,
  ): void {
    const index = collection.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundError(this.dataFile.replace(".json", ""), id);
    }
    collection.splice(index, 1);
    this.persistData();
  }

  // ── Simulated Latency ─────────────────────────────────────────────

  protected async delay(min = 50, max = 150): Promise<void> {
    if (!this.latencyEnabled) return;
    const ms = Math.floor(Math.random() * (max - min + 1)) + min;
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // ── Pagination ────────────────────────────────────────────────────

  protected paginate<T>(
    items: T[],
    page: number,
    pageSize: number,
  ): PaginatedResult<T> {
    const total = items.length;
    const totalPages = Math.ceil(total / pageSize);
    const start = (page - 1) * pageSize;
    const paged = items.slice(start, start + pageSize);

    return {
      items: paged,
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  // ── Operation Logging ─────────────────────────────────────────────

  protected log(
    operation: string,
    tool: string,
    input: Record<string, unknown>,
    output?: unknown,
    status: "success" | "failure" = "success",
    error?: string,
    duration?: number,
  ): void {
    const entry: OperationLog = {
      id: nanoid(),
      operation,
      tool,
      input,
      output,
      status,
      timestamp: new Date().toISOString(),
      duration,
      error,
    };
    this.operationLog.push(entry);
  }

  public getOperationLog(): OperationLog[] {
    return this.operationLog;
  }

  // ── Text Search Helpers ───────────────────────────────────────────

  protected textMatch(haystack: string, needle: string): boolean {
    return haystack.toLowerCase().includes(needle.toLowerCase());
  }

  protected multiFieldSearch<T>(
    items: T[],
    query: string,
    fields: (keyof T)[],
  ): T[] {
    const lower = query.toLowerCase();
    return items.filter((item) =>
      fields.some((field) => {
        const value = item[field];
        if (typeof value === "string") {
          return value.toLowerCase().includes(lower);
        }
        if (Array.isArray(value)) {
          return value.some(
            (v) => typeof v === "string" && v.toLowerCase().includes(lower),
          );
        }
        return false;
      }),
    );
  }
}
