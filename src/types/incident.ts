export type Severity = 'critical' | 'high' | 'medium' | 'low'
export type Status = 'open' | 'investigating' | 'identified' | 'resolved'

export interface ActivityEntry {
  id: string
  incidentId: string
  action: string
  timestamp: string
  user: string
  previousValue?: string
  newValue?: string
}

export interface Incident {
  id: string
  title: string
  description: string
  severity: Severity
  status: Status
  service: string
  createdAt: string
  updatedAt: string
  responseStartedAt: string | null
  version: number
  activities: ActivityEntry[]
}

export interface PendingAction {
  id: string
  incidentId: string
  type: 'status_change'
  previousStatus: Status
  newStatus: Status
  previousVersion: number
  timestamp: string
  activityId: string
}

export interface ConflictInfo {
  incidentId: string
  localIncident: Incident
  serverIncident: Incident
  pendingAction: PendingAction
}

export type SortField = 'title' | 'severity' | 'status' | 'createdAt' | 'updatedAt'
export type SortDirection = 'asc' | 'desc'

export interface TableFilters {
  search: string
  severities: Severity[]
  statuses: Status[]
}

export interface SortConfig {
  field: SortField
  direction: SortDirection
}

export interface UndoEntry {
  id: string
  incidentId: string
  previousStatus: Status
  newStatus: Status
  activityId: string
  pendingAction: PendingAction
  expiresAt: number
  apiTimeoutId: ReturnType<typeof setTimeout>
}
