import { create } from 'zustand'
import type {
  ConflictInfo,
  Incident,
  PendingAction,
  SortConfig,
  Status,
  TableFilters,
  UndoEntry,
} from '../types'
import {
  fetchIncidents,
  fetchIncident,
  updateIncidentStatus,
  simulateExternalUpdate,
  ApiError,
} from '../services'
import {
  enqueueAction,
  loadOfflineQueue,
  removeFromQueue,
} from '../services'
import {
  CURRENT_USER,
  UNDO_WINDOW_MS,
  generateId,
  DEFAULT_SORT,
} from '../utils'

const defaultFilters: TableFilters = { search: '', severities: [], statuses: [] }

let undoRef: UndoEntry | null = null
let syncingRef = false

function isEffectivelyOnline(get: () => IncidentStore): boolean {
  return get().browserOnline && !get().forceOffline
}

interface IncidentStore {
  forceOffline: boolean
  browserOnline: boolean
  incidents: Incident[]
  loading: boolean
  error: string | null
  filters: TableFilters
  sort: SortConfig[]
  selectedIds: Set<string>
  selectedIncidentId: string | null
  undoEntry: UndoEntry | null
  undoTick: number
  conflict: ConflictInfo | null
  pendingQueueCount: number
  syncMessage: string | null

  setBrowserOnline: (online: boolean) => void
  setFilters: (filters: TableFilters) => void
  setSort: (sort: SortConfig[]) => void
  tickUndo: () => void
  loadData: () => Promise<void>
  silentRefresh: () => Promise<void>
  revertOptimisticUpdate: (incidentId: string, previousStatus: Status, activityId: string) => void
  commitToServer: (
    action: PendingAction,
    options?: { fromQueue?: boolean; skipRandomFailure?: boolean },
  ) => Promise<boolean>
  syncOfflineQueue: () => Promise<void>
  applyOptimisticUpdate: (
    incidentId: string,
    newStatus: Status,
  ) => { previousStatus: Status; activityId: string; previousVersion: number } | null
  clearUndo: () => void
  scheduleUndoAndCommit: (
    incidentId: string,
    newStatus: Status,
    meta: { previousStatus: Status; activityId: string; previousVersion: number },
  ) => void
  updateStatus: (incidentId: string, newStatus: Status) => void
  bulkUpdateStatus: (newStatus: Status) => void
  undoLastChange: () => void
  resolveConflict: (choice: 'local' | 'server') => Promise<void>
  toggleOfflineMode: () => void
  simulateServerConflict: () => Promise<void>
  toggleSort: (field: SortConfig['field']) => void
  selectIncident: (id: string | null) => void
  toggleSelection: (id: string) => void
  selectAll: (ids: string[]) => void
  clearSelection: () => void
}

export const useIncidentStore = create<IncidentStore>((set, get) => ({
  forceOffline: false,
  browserOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  incidents: [],
  loading: true,
  error: null,
  filters: defaultFilters,
  sort: DEFAULT_SORT,
  selectedIds: new Set(),
  selectedIncidentId: null,
  undoEntry: null,
  undoTick: 0,
  conflict: null,
  pendingQueueCount: loadOfflineQueue().length,
  syncMessage: null,

  setBrowserOnline: (online) => set({ browserOnline: online }),

  setFilters: (filters) => set({ filters }),

  setSort: (sort) => set({ sort }),

  tickUndo: () => set((s) => ({ undoTick: s.undoTick + 1 })),

  loadData: async () => {
    set({ loading: true, error: null })
    try {
      const data = await fetchIncidents()
      set({ incidents: data })
    } catch {
      set({ error: 'Failed to load incidents' })
    } finally {
      set({ loading: false })
    }
  },

  silentRefresh: async () => {
    try {
      const data = await fetchIncidents()
      set({ incidents: data })
    } catch {
      /* ignore */
    }
  },

  revertOptimisticUpdate: (incidentId, previousStatus, activityId) => {
    set((s) => ({
      incidents: s.incidents.map((i) =>
        i.id === incidentId
          ? {
              ...i,
              status: previousStatus,
              activities: i.activities.filter((a) => a.id !== activityId),
            }
          : i,
      ),
    }))
  },

  commitToServer: async (action, options) => {
    const { revertOptimisticUpdate } = get()
    try {
      let expectedVersion = action.previousVersion
      if (options?.fromQueue) {
        const serverIncident = await fetchIncident(action.incidentId)
        expectedVersion = serverIncident.version
      }

      const updated = await updateIncidentStatus(
        {
          incidentId: action.incidentId,
          newStatus: action.newStatus,
          expectedVersion,
        },
        { skipRandomFailure: options?.skipRandomFailure },
      )
      set((s) => ({
        incidents: s.incidents.map((i) => (i.id === updated.id ? updated : i)),
      }))
      removeFromQueue(action.id)
      set({ pendingQueueCount: loadOfflineQueue().length })
      return true
    } catch (err) {
      if (err instanceof ApiError && err.code === 'CONFLICT' && err.serverIncident) {
        const local = get().incidents.find((i) => i.id === action.incidentId)
        if (local) {
          set({
            conflict: {
              incidentId: action.incidentId,
              localIncident: local,
              serverIncident: err.serverIncident,
              pendingAction: action,
            },
          })
        }
        removeFromQueue(action.id)
        set({ pendingQueueCount: loadOfflineQueue().length })
        return false
      }

      if (options?.fromQueue) {
        set({
          error: err instanceof Error ? err.message : 'Sync failed – will retry when online',
        })
        setTimeout(() => set({ error: null }), 4000)
        return false
      }

      revertOptimisticUpdate(action.incidentId, action.previousStatus, action.activityId)
      set({
        error: err instanceof Error ? err.message : 'Update failed – changes rolled back',
      })
      setTimeout(() => set({ error: null }), 4000)
      removeFromQueue(action.id)
      set({ pendingQueueCount: loadOfflineQueue().length })
      return false
    }
  },

  syncOfflineQueue: async () => {
    if (syncingRef || !isEffectivelyOnline(get)) return

    let queue = loadOfflineQueue()
    if (queue.length === 0) return

    syncingRef = true
    set({ syncMessage: `Syncing ${queue.length} queued change(s)…` })

    const { commitToServer } = get()
    let synced = 0
    while (queue.length > 0) {
      const success = await commitToServer(queue[0], { fromQueue: true })
      if (!success) break
      synced++
      queue = loadOfflineQueue()
    }

    const remaining = loadOfflineQueue().length
    set({ pendingQueueCount: remaining })
    if (remaining === 0 && synced > 0) {
      set({ syncMessage: 'All queued changes synced' })
    } else if (synced > 0) {
      set({ syncMessage: `${synced} change(s) synced, ${remaining} still pending` })
    }
    setTimeout(() => set({ syncMessage: null }), 3000)
    syncingRef = false
  },

  applyOptimisticUpdate: (incidentId, newStatus) => {
    const incident = get().incidents.find((i) => i.id === incidentId)
    if (!incident || incident.status === newStatus) return null

    const previousStatus = incident.status
    const previousVersion = incident.version
    const activityId = generateId('act')
    const now = new Date().toISOString()

    set((s) => ({
      incidents: s.incidents.map((i) =>
        i.id === incidentId
          ? {
              ...i,
              status: newStatus,
              updatedAt: now,
              responseStartedAt:
                i.responseStartedAt ?? (newStatus !== 'open' ? now : i.responseStartedAt),
              activities: [
                ...i.activities,
                {
                  id: activityId,
                  incidentId,
                  action: 'Status changed',
                  timestamp: now,
                  user: CURRENT_USER,
                  previousValue: previousStatus,
                  newValue: newStatus,
                },
              ],
            }
          : i,
      ),
    }))

    return { previousStatus, activityId, previousVersion }
  },

  clearUndo: () => {
    const entry = undoRef
    if (entry) {
      clearTimeout(entry.apiTimeoutId)
      undoRef = null
      set({ undoEntry: null })
    }
  },

  scheduleUndoAndCommit: (incidentId, newStatus, meta) => {
    get().clearUndo()

    const undoId = generateId('undo')
    const expiresAt = Date.now() + UNDO_WINDOW_MS

    const action: PendingAction = {
      id: generateId('pending'),
      incidentId,
      type: 'status_change',
      previousStatus: meta.previousStatus,
      newStatus,
      previousVersion: meta.previousVersion,
      timestamp: new Date().toISOString(),
      activityId: meta.activityId,
    }

    const flushCommit = () => {
      undoRef = null
      set({ undoEntry: null })

      if (isEffectivelyOnline(get)) {
        void get().commitToServer(action)
      } else {
        enqueueAction(action)
        set({
          pendingQueueCount: loadOfflineQueue().length,
          syncMessage: 'Change saved locally – will sync when online',
        })
        setTimeout(() => set({ syncMessage: null }), 3000)
      }
    }

    const apiTimeoutId = setTimeout(flushCommit, UNDO_WINDOW_MS)

    const entry: UndoEntry = {
      id: undoId,
      incidentId,
      previousStatus: meta.previousStatus,
      newStatus,
      activityId: meta.activityId,
      pendingAction: action,
      expiresAt,
      apiTimeoutId,
    }

    undoRef = entry
    set({ undoEntry: entry })
  },

  updateStatus: (incidentId, newStatus) => {
    set({ selectedIncidentId: incidentId })
    const meta = get().applyOptimisticUpdate(incidentId, newStatus)
    if (!meta) return
    get().scheduleUndoAndCommit(incidentId, newStatus, meta)
  },

  bulkUpdateStatus: (newStatus) => {
    const ids = [...get().selectedIds]
    const { applyOptimisticUpdate, commitToServer } = get()

    ids.forEach((id) => {
      const meta = applyOptimisticUpdate(id, newStatus)
      if (meta) {
        const action: PendingAction = {
          id: generateId('pending'),
          incidentId: id,
          type: 'status_change',
          previousStatus: meta.previousStatus,
          newStatus,
          previousVersion: meta.previousVersion,
          timestamp: new Date().toISOString(),
          activityId: meta.activityId,
        }
        if (isEffectivelyOnline(get)) {
          void commitToServer(action)
        } else {
          enqueueAction(action)
        }
      }
    })

    if (!isEffectivelyOnline(get)) {
      set({
        pendingQueueCount: loadOfflineQueue().length,
        syncMessage: `${ids.length} changes queued for sync`,
      })
      setTimeout(() => set({ syncMessage: null }), 3000)
    }
    set({ selectedIds: new Set() })
  },

  undoLastChange: () => {
    const entry = undoRef
    if (!entry) return
    clearTimeout(entry.apiTimeoutId)
    get().revertOptimisticUpdate(entry.incidentId, entry.previousStatus, entry.activityId)
    get().clearUndo()
  },

  resolveConflict: async (choice) => {
    const conflict = get().conflict
    if (!conflict) return

    const { incidentId, serverIncident, pendingAction, localIncident } = conflict

    if (choice === 'server') {
      set((s) => ({
        incidents: s.incidents.map((i) => (i.id === incidentId ? serverIncident : i)),
        conflict: null,
      }))
    } else {
      try {
        const updated = await updateIncidentStatus({
          incidentId,
          newStatus: pendingAction.newStatus,
          expectedVersion: serverIncident.version,
        })
        set((s) => ({
          incidents: s.incidents.map((i) => (i.id === updated.id ? updated : i)),
          conflict: null,
        }))
      } catch {
        set((s) => ({
          incidents: s.incidents.map((i) => (i.id === incidentId ? localIncident : i)),
          error: 'Failed to apply local changes',
          conflict: null,
        }))
      }
    }

    removeFromQueue(pendingAction.id)
    set({ pendingQueueCount: loadOfflineQueue().length })
  },

  toggleOfflineMode: () => {
    const next = !get().forceOffline
    set({ forceOffline: next })
    if (!next) {
      queueMicrotask(() => void get().syncOfflineQueue())
    }
  },

  simulateServerConflict: async () => {
    const entry = undoRef
    if (!entry) return

    const targetId = entry.incidentId
    try {
      await simulateExternalUpdate(targetId)
      clearTimeout(entry.apiTimeoutId)
      undoRef = null
      set({ undoEntry: null })
      await get().commitToServer(entry.pendingAction, { skipRandomFailure: true })
    } catch {
      set({ error: 'Failed to simulate server conflict' })
      setTimeout(() => set({ error: null }), 3000)
    }
  },

  toggleSort: (field) => {
    set((s) => {
      const idx = s.sort.findIndex((item) => item.field === field)
      if (idx === -1) {
        return { sort: [...s.sort, { field, direction: 'asc' as const }] }
      }
      const current = s.sort[idx]
      if (current.direction === 'asc') {
        const next = [...s.sort]
        next[idx] = { field, direction: 'desc' }
        return { sort: next }
      }
      const next = s.sort.filter((_, i) => i !== idx)
      return { sort: next.length > 0 ? next : DEFAULT_SORT }
    })
  },

  selectIncident: (id) => set({ selectedIncidentId: id }),

  toggleSelection: (id) => {
    set((s) => {
      const next = new Set(s.selectedIds)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return { selectedIds: next }
    })
  },

  selectAll: (ids) => set({ selectedIds: new Set(ids) }),

  clearSelection: () => set({ selectedIds: new Set() }),
}))
