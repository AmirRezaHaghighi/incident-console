import { useEffect, type ReactNode } from 'react'
import { useIncidentStore } from './incidentStore'
import { SERVER_STATE_KEY } from '../services'
import { useOnlineStatus } from '../hooks'

export function IncidentStoreProvider({ children }: { children: ReactNode }) {
  const loadData = useIncidentStore((s) => s.loadData)
  const silentRefresh = useIncidentStore((s) => s.silentRefresh)
  const syncOfflineQueue = useIncidentStore((s) => s.syncOfflineQueue)
  const setBrowserOnline = useIncidentStore((s) => s.setBrowserOnline)
  const undoEntry = useIncidentStore((s) => s.undoEntry)
  const tickUndo = useIncidentStore((s) => s.tickUndo)

  const browserOnline = useOnlineStatus(() => {
    void syncOfflineQueue()
  })

  useEffect(() => {
    setBrowserOnline(browserOnline)
  }, [browserOnline, setBrowserOnline])

  useEffect(() => {
    void loadData()
  }, [loadData])

  useEffect(() => {
    if (!undoEntry) return
    const id = setInterval(() => tickUndo(), 250)
    return () => clearInterval(id)
  }, [undoEntry?.id, tickUndo])

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === SERVER_STATE_KEY) {
        void silentRefresh()
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [silentRefresh])

  return children
}
