import type { PendingAction } from '../types'

const QUEUE_KEY = 'incident-offline-queue'

export function loadOfflineQueue(): PendingAction[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY)
    return raw ? (JSON.parse(raw) as PendingAction[]) : []
  } catch {
    return []
  }
}

export function saveOfflineQueue(queue: PendingAction[]): void {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue))
}

export function enqueueAction(action: PendingAction): void {
  const queue = loadOfflineQueue()
  queue.push(action)
  saveOfflineQueue(queue)
}

export function removeFromQueue(actionId: string): void {
  const queue = loadOfflineQueue().filter((a) => a.id !== actionId)
  saveOfflineQueue(queue)
}

export function clearQueue(): void {
  localStorage.removeItem(QUEUE_KEY)
}

export function getQueueCount(): number {
  return loadOfflineQueue().length
}
