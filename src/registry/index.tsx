/**
 * Component Registry
 *
 * Maps component names to their React implementations.
 * The Renderer uses this to look up components by name from config JSON.
 *
 * Two-Library Architecture:
 * - LAYOUT components (how things are arranged): Grid, Flex, Stack, Modal, Split, EntityGrid, KanbanBoard, ComparisonMatrix, Tabs, Profile, DataTable
 * - UI components (what things look like): Card, Avatar, Badge, Tag, ProgressBar, MetricCard, Button, EmptyState, Timeline, BarChart, LineChart, PieChart, StatCard
 */

import { ComponentType } from 'react'

// Layout components - define arrangement/structure
import {
  Grid,
  Flex,
  Stack,
  Modal,
  Split,
  EntityGrid,
  KanbanBoard,
  ComparisonMatrix,
  Tabs,
  Profile,
  DataTable,
} from '@/components/layout'

// UI components - visual elements
import {
  Card,
  Avatar,
  Badge,
  Tag,
  TagList,
  ProgressBar,
  ProgressBarLabeled,
  MetricCard,
  Button,
  EmptyState,
  Timeline,
  BarChart,
  LineChart,
  PieChart,
  StatCard,
} from '@/components/ui'

// Voice components
import {
  VoiceInput,
  VoiceIndicator,
} from '@/components/voice'

import type { BaseComponentProps } from '@/types/config'

// Simple Text component for rendering text content
function Text({ config }: { config?: { content?: string; className?: string } }) {
  return <span className={config?.className}>{config?.content}</span>
}

// Type for registry entries
type RegistryComponent = ComponentType<BaseComponentProps> | ComponentType<any>

/**
 * Component registry mapping names to implementations
 */
export const componentRegistry: Record<string, RegistryComponent> = {
  // ========== LAYOUT COMPONENTS ==========
  // Basic layouts
  Grid,
  Flex,
  Stack,
  Modal,
  Split,

  // Data layouts
  EntityGrid,
  KanbanBoard,
  ComparisonMatrix,
  Tabs,
  Profile,
  DataTable,

  // ========== UI COMPONENTS ==========
  // Core display
  Avatar,
  Badge,
  Tag,
  TagList,
  ProgressBar,
  ProgressBarLabeled,

  // Composite
  Card,
  MetricCard,
  StatCard,

  // Timeline
  Timeline,

  // Charts
  BarChart,
  LineChart,
  PieChart,

  // Actions
  Button,

  // States
  EmptyState,

  // ========== VOICE COMPONENTS ==========
  VoiceInput,
  VoiceIndicator,

  // ========== UTILITY ==========
  Text,
}

/**
 * Get a component from the registry
 * Returns null if not found
 */
export function getComponent(name: string): RegistryComponent | null {
  return componentRegistry[name] ?? null
}

/**
 * Check if a component exists in the registry
 */
export function hasComponent(name: string): boolean {
  return name in componentRegistry
}

/**
 * Get all registered component names
 */
export function getComponentNames(): string[] {
  return Object.keys(componentRegistry)
}

/**
 * Get component names by category
 */
export function getComponentsByCategory(): Record<string, string[]> {
  return {
    layout: ['Grid', 'Flex', 'Stack', 'Modal', 'Split', 'EntityGrid', 'KanbanBoard', 'ComparisonMatrix', 'Tabs', 'Profile', 'DataTable'],
    ui: ['Avatar', 'Badge', 'Tag', 'TagList', 'ProgressBar', 'ProgressBarLabeled', 'Card', 'MetricCard', 'StatCard', 'Button', 'EmptyState'],
    timeline: ['Timeline'],
    charts: ['BarChart', 'LineChart', 'PieChart'],
    voice: ['VoiceInput', 'VoiceIndicator'],
    utility: ['Text'],
  }
}

/**
 * Register a new component (for plugins or runtime additions)
 */
export function registerComponent(name: string, component: RegistryComponent): void {
  componentRegistry[name] = component
}
