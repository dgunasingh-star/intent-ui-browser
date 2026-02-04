/**
 * UI Components
 *
 * Visual elements that can be composed within layouts.
 * These are the building blocks for displaying data.
 */

// Core display
export { Avatar } from './Avatar'
export type { AvatarProps } from './Avatar'

export { Badge } from './Badge'
export type { BadgeProps } from './Badge'

export { Tag, TagList } from './Tag'
export type { TagProps, TagListProps } from './Tag'

export { ProgressBar, ProgressBarLabeled } from './ProgressBar'
export type { ProgressBarProps, ProgressBarLabeledProps } from './ProgressBar'

// Composite
export { Card } from './Card'
export type { CardProps, CardConfig, AvatarConfig, FieldConfig, BadgeConfig, TagsConfig, MetricConfig } from './Card'

export { MetricCard } from './MetricCard'
export type { MetricCardProps } from './MetricCard'

// Actions
export { Button } from './Button'
export type { ButtonProps } from './Button'

// States
export { EmptyState } from './EmptyState'
export type { EmptyStateProps } from './EmptyState'

// Enhanced metrics
export { StatCard } from './StatCard'
export type { StatCardProps } from './StatCard'

// Timeline
export { Timeline } from './Timeline'
export type { TimelineProps, TimelineConfig, TimelineEvent } from './Timeline'

// Charts
export { BarChart } from './BarChart'
export type { BarChartProps, BarChartData } from './BarChart'

export { LineChart } from './LineChart'
export type { LineChartProps, LineChartData } from './LineChart'

export { PieChart } from './PieChart'
export type { PieChartProps, PieChartData } from './PieChart'
