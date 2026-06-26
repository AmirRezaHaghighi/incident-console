import { useMemo } from 'react'
import { useIncidentStore } from '../store'
import {
  computeDashboardStats,
  filterIncidents,
  sortIncidents,
  getUndoSecondsRemaining,
} from '../utils'

export function useIncidents() {
  const incidents = useIncidentStore((s) => s.incidents)
  const filters = useIncidentStore((s) => s.filters)
  const sort = useIncidentStore((s) => s.sort)
  const selectedIncidentId = useIncidentStore((s) => s.selectedIncidentId)
  const undoEntry = useIncidentStore((s) => s.undoEntry)
  const undoTick = useIncidentStore((s) => s.undoTick)
  const forceOffline = useIncidentStore((s) => s.forceOffline)
  const browserOnline = useIncidentStore((s) => s.browserOnline)

  const loading = useIncidentStore((s) => s.loading)
  const error = useIncidentStore((s) => s.error)
  const pendingQueueCount = useIncidentStore((s) => s.pendingQueueCount)
  const selectedIds = useIncidentStore((s) => s.selectedIds)
  const conflict = useIncidentStore((s) => s.conflict)
  const syncMessage = useIncidentStore((s) => s.syncMessage)

  const setFilters = useIncidentStore((s) => s.setFilters)
  const setSort = useIncidentStore((s) => s.setSort)
  const toggleSort = useIncidentStore((s) => s.toggleSort)
  const selectIncident = useIncidentStore((s) => s.selectIncident)
  const toggleSelection = useIncidentStore((s) => s.toggleSelection)
  const selectAll = useIncidentStore((s) => s.selectAll)
  const clearSelection = useIncidentStore((s) => s.clearSelection)
  const updateStatus = useIncidentStore((s) => s.updateStatus)
  const bulkUpdateStatus = useIncidentStore((s) => s.bulkUpdateStatus)
  const undoLastChange = useIncidentStore((s) => s.undoLastChange)
  const resolveConflict = useIncidentStore((s) => s.resolveConflict)
  const refreshIncidents = useIncidentStore((s) => s.loadData)
  const toggleOfflineMode = useIncidentStore((s) => s.toggleOfflineMode)
  const simulateServerConflict = useIncidentStore((s) => s.simulateServerConflict)

  const filteredIncidents = useMemo(
    () => sortIncidents(filterIncidents(incidents, filters), sort),
    [incidents, filters, sort],
  )

  const stats = useMemo(() => computeDashboardStats(incidents), [incidents])

  const selectedIncident = useMemo(
    () => incidents.find((i) => i.id === selectedIncidentId) ?? null,
    [incidents, selectedIncidentId],
  )

  const undoSecondsLeft = useMemo(() => {
    if (!undoEntry) return 0
    return getUndoSecondsRemaining(undoEntry.expiresAt)
  }, [undoEntry, undoTick])

  const isOnline = browserOnline && !forceOffline

  return {
    incidents,
    filteredIncidents,
    stats,
    loading,
    error,
    isOnline,
    pendingQueueCount,
    selectedIds,
    selectedIncident,
    filters,
    sort,
    undoEntry,
    undoSecondsLeft,
    conflict,
    syncMessage,
    setFilters,
    setSort,
    toggleSort,
    selectIncident,
    toggleSelection,
    selectAll,
    clearSelection,
    updateStatus,
    bulkUpdateStatus,
    undoLastChange,
    resolveConflict,
    refreshIncidents,
    toggleOfflineMode,
    simulateServerConflict,
  }
}
