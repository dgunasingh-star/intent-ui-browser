/**
 * Layout Components
 *
 * Arrangement/structure primitives for the Intent UI system.
 * These define HOW things are arranged - the LLM picks a layout first,
 * then fills it with UI components.
 */

// Basic layouts
export { Grid } from './Grid'
export type { GridProps } from './Grid'

export { Flex } from './Flex'
export type { FlexProps } from './Flex'

export { Stack } from './Stack'
export type { StackProps } from './Stack'

export { Split } from './Split'
export type { SplitProps } from './Split'

export { Modal } from './Modal'
export type { ModalProps } from './Modal'

// Data layouts
export { EntityGrid } from './EntityGrid'
export type { EntityGridProps } from './EntityGrid'

export { KanbanBoard } from './KanbanBoard'
export type { KanbanBoardProps, KanbanColumn } from './KanbanBoard'

export { ComparisonMatrix } from './ComparisonMatrix'
export type { ComparisonMatrixProps, ComparisonColumn, ComparisonRow, ComparisonCell, HighlightColor } from './ComparisonMatrix'

export { Tabs } from './Tabs'
export type { TabsProps, TabItem } from './Tabs'

export { Profile } from './Profile'
export type { ProfileProps, ProfileConfig, ProfileSection, ProfileHeaderConfig } from './Profile'

export { DataTable } from './DataTable'
export type { DataTableProps, DataTableColumn } from './DataTable'
