import type { SortConfig, Status, Severity } from '../../types'

export interface SortHeaderProps {
  field: SortConfig['field']
  label: string
}

export const STATUS_OPTIONS: Status[] = ['open', 'investigating', 'identified', 'resolved']

export const ALL_SEVERITIES: Severity[] = ['critical', 'high', 'medium', 'low']

export const ALL_STATUSES: Status[] = ['open', 'investigating', 'identified', 'resolved']

export type IncidentTableProps = Record<string, never>

export type TableFiltersProps = Record<string, never>
