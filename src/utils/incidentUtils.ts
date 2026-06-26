import type { Incident, SortConfig, TableFilters } from '../types'

const SEVERITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 }
const STATUS_ORDER = { open: 0, investigating: 1, identified: 2, resolved: 3 }

function compareByField(a: Incident, b: Incident, field: SortConfig['field']): number {
  switch (field) {
    case 'title':
      return a.title.localeCompare(b.title)
    case 'severity':
      return SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]
    case 'status':
      return STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
    case 'createdAt':
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    case 'updatedAt':
      return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
  }
}

export function computeDashboardStats(incidents: Incident[]) {
  const openIncidents = incidents.filter((i) => i.status !== 'resolved')
  const criticalIncidents = incidents.filter(
    (i) => i.severity === 'critical' && i.status !== 'resolved',
  )

  const responded = incidents.filter((i) => i.responseStartedAt !== null)
  let avgResponseMinutes = 0
  if (responded.length > 0) {
    const totalMs = responded.reduce((sum, i) => {
      const start = new Date(i.createdAt).getTime()
      const response = new Date(i.responseStartedAt!).getTime()
      return sum + (response - start)
    }, 0)
    avgResponseMinutes = Math.round(totalMs / responded.length / 60000)
  }

  return {
    totalOpen: openIncidents.length,
    totalCritical: criticalIncidents.length,
    avgResponseMinutes,
  }
}

export function filterIncidents(incidents: Incident[], filters: TableFilters): Incident[] {
  const searchLower = filters.search.toLowerCase().trim()
  const keywords = searchLower.split(/\s+/).filter(Boolean)

  return incidents.filter((incident) => {
    if (filters.severities.length > 0 && !filters.severities.includes(incident.severity)) {
      return false
    }
    if (filters.statuses.length > 0 && !filters.statuses.includes(incident.status)) {
      return false
    }
    if (keywords.length > 0) {
      const haystack = `${incident.title} ${incident.description} ${incident.service}`.toLowerCase()
      if (!keywords.every((kw) => haystack.includes(kw))) return false
    }
    return true
  })
}

export function sortIncidents(incidents: Incident[], sortStack: SortConfig[]): Incident[] {
  if (sortStack.length === 0) return [...incidents]

  const sorted = [...incidents]
  sorted.sort((a, b) => {
    for (const { field, direction } of sortStack) {
      const cmp = compareByField(a, b, field)
      if (cmp !== 0) {
        return direction === 'asc' ? cmp : -cmp
      }
    }
    return 0
  })

  return sorted
}

export function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export const CURRENT_USER = 'current-user'

export const UNDO_WINDOW_MS = 5000

export const DEFAULT_SORT: SortConfig[] = [{ field: 'updatedAt', direction: 'desc' }]

export function getUndoSecondsRemaining(expiresAt: number): number {
  const msLeft = expiresAt - Date.now()
  if (msLeft <= 0) return 0
  return Math.ceil(msLeft / 1000)
}
