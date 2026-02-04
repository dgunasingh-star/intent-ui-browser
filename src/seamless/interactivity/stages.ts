/**
 * Seamless UX System - Interaction Stages
 *
 * Defines the staged progression of interaction capabilities.
 */

import type { InteractionStage, InteractionCapability } from '../types'

/**
 * Default stages for progressive interactivity
 *
 * Capabilities are enabled progressively after first content appears:
 * - click: Immediate (0ms) - basic selection
 * - hover: Quick (50ms) - hover states
 * - actions: Short (150ms) - action buttons
 * - drag: Medium (250ms) - drag and drop
 * - keyboard: Last (350ms) - keyboard shortcuts
 */
export const DEFAULT_STAGES: InteractionStage[] = [
  { capability: 'click', delayMs: 0 },
  { capability: 'hover', delayMs: 50 },
  { capability: 'actions', delayMs: 150 },
  { capability: 'drag', delayMs: 250 },
  { capability: 'keyboard', delayMs: 350 },
]

/**
 * Fast stages for quick interactions
 */
export const FAST_STAGES: InteractionStage[] = [
  { capability: 'click', delayMs: 0 },
  { capability: 'hover', delayMs: 0 },
  { capability: 'actions', delayMs: 50 },
  { capability: 'drag', delayMs: 100 },
  { capability: 'keyboard', delayMs: 150 },
]

/**
 * Immediate stages - all capabilities enabled at once
 */
export const IMMEDIATE_STAGES: InteractionStage[] = [
  { capability: 'click', delayMs: 0 },
  { capability: 'hover', delayMs: 0 },
  { capability: 'actions', delayMs: 0 },
  { capability: 'drag', delayMs: 0 },
  { capability: 'keyboard', delayMs: 0 },
]

/**
 * Get the delay for a specific capability
 */
export function getCapabilityDelay(
  capability: InteractionCapability,
  stages: InteractionStage[] = DEFAULT_STAGES
): number {
  const stage = stages.find((s) => s.capability === capability)
  return stage?.delayMs ?? 0
}

/**
 * Check if a capability should be enabled at a given elapsed time
 */
export function isCapabilityEnabled(
  capability: InteractionCapability,
  elapsedMs: number,
  stages: InteractionStage[] = DEFAULT_STAGES
): boolean {
  const delay = getCapabilityDelay(capability, stages)
  return elapsedMs >= delay
}
