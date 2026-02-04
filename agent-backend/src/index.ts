// Intent UI Agent Backend — Entry Point

export { GreenhouseService } from "./services/greenhouse-service.js";
export { LinkedInService } from "./services/linkedin-service.js";
export { GoodTimeService } from "./services/goodtime-service.js";
export { HackerRankService } from "./services/hackerrank-service.js";
export { AdobeSignService } from "./services/adobesign-service.js";
export { BaseService, NotFoundError, ValidationError } from "./services/base-service.js";

export { ToolExecutor } from "./tools/tool-executor.js";
export type { ServiceMap } from "./tools/tool-executor.js";
export { toolRegistry, toolDefinitions, toolSchemas, getToolDefinition, getToolSchema, getToolsByService, getToolsByRisk } from "./tools/tool-registry.js";

export type * from "./types.js";

// ── Factory ─────────────────────────────────────────────────────────

import { GreenhouseService } from "./services/greenhouse-service.js";
import { LinkedInService } from "./services/linkedin-service.js";
import { GoodTimeService } from "./services/goodtime-service.js";
import { HackerRankService } from "./services/hackerrank-service.js";
import { AdobeSignService } from "./services/adobesign-service.js";
import { ToolExecutor, type ServiceMap } from "./tools/tool-executor.js";

export function createAgent(options?: { latency?: boolean }): {
  services: ServiceMap;
  executor: ToolExecutor;
} {
  const services: ServiceMap = {
    greenhouse: new GreenhouseService(options),
    linkedin: new LinkedInService(options),
    goodtime: new GoodTimeService(options),
    hackerrank: new HackerRankService(options),
    adobesign: new AdobeSignService(options),
  };

  const executor = new ToolExecutor(services);

  return { services, executor };
}
