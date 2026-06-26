import type { Incident, Status } from '../types'
import { mockIncidents } from '../data'

export const SERVER_STATE_KEY = 'incident-mock-server-state'

export class ApiError extends Error {
  code: 'NETWORK' | 'CONFLICT' | 'NOT_FOUND' | 'SERVER'
  serverIncident?: Incident

  constructor(
    message: string,
    code: 'NETWORK' | 'CONFLICT' | 'NOT_FOUND' | 'SERVER',
    serverIncident?: Incident,
  ) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.serverIncident = serverIncident
  }
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))
const randomDelay = () => delay(300 + Math.random() * 700)

/** Simulate ~8% random API failures for rollback testing */
const shouldSimulateFailure = () => Math.random() < 0.08

function readServerState(): Incident[] {
  try {
    const raw = localStorage.getItem(SERVER_STATE_KEY)
    if (raw) return JSON.parse(raw) as Incident[]
  } catch {
    /* fall through */
  }
  const initial = structuredClone(mockIncidents)
  writeServerState(initial)
  return initial
}

function writeServerState(state: Incident[]): void {
  localStorage.setItem(SERVER_STATE_KEY, JSON.stringify(state))
}

export function resetServerState() {
  writeServerState(structuredClone(mockIncidents))
}

export async function fetchIncidents(): Promise<Incident[]> {
  await randomDelay()
  return structuredClone(readServerState())
}

export async function fetchIncident(id: string): Promise<Incident> {
  await randomDelay()
  const incident = readServerState().find((i) => i.id === id)
  if (!incident) throw new ApiError('Incident not found', 'NOT_FOUND')
  return structuredClone(incident)
}

export interface UpdateStatusPayload {
  incidentId: string
  newStatus: Status
  expectedVersion: number
}

export async function updateIncidentStatus(
  payload: UpdateStatusPayload,
  options?: { skipRandomFailure?: boolean },
): Promise<Incident> {
  await randomDelay()

  if (!options?.skipRandomFailure && shouldSimulateFailure()) {
    throw new ApiError('Server error – please retry', 'SERVER')
  }

  const serverState = readServerState()
  const index = serverState.findIndex((i) => i.id === payload.incidentId)
  if (index === -1) throw new ApiError('Incident not found', 'NOT_FOUND')

  const current = serverState[index]

  if (current.version !== payload.expectedVersion) {
    throw new ApiError('Version conflict', 'CONFLICT', structuredClone(current))
  }

  const now = new Date().toISOString()
  const updated: Incident = {
    ...current,
    status: payload.newStatus,
    updatedAt: now,
    version: current.version + 1,
    responseStartedAt:
      current.responseStartedAt ??
      (payload.newStatus !== 'open' ? now : null),
    activities: [
      ...current.activities,
      {
        id: `srv-${Date.now()}`,
        incidentId: current.id,
        action: 'Status changed (server)',
        timestamp: now,
        user: 'current-user',
        previousValue: current.status,
        newValue: payload.newStatus,
      },
    ],
  }

  serverState[index] = updated
  writeServerState(serverState)
  return structuredClone(updated)
}

/** Bump server version as if another client edited this incident (conflict demo). */
export async function simulateExternalUpdate(incidentId: string): Promise<Incident> {
  await delay(150)
  const serverState = readServerState()
  const index = serverState.findIndex((i) => i.id === incidentId)
  if (index === -1) throw new ApiError('Incident not found', 'NOT_FOUND')

  const current = serverState[index]
  const now = new Date().toISOString()
  const updated: Incident = {
    ...current,
    version: current.version + 1,
    updatedAt: now,
    description: current.description + ' [Updated externally]',
    activities: [
      ...current.activities,
      {
        id: `ext-${Date.now()}`,
        incidentId: current.id,
        action: 'Updated by another operator',
        timestamp: now,
        user: 'external-system',
      },
    ],
  }

  serverState[index] = updated
  writeServerState(serverState)
  return structuredClone(updated)
}

export function getServerState(): Incident[] {
  return structuredClone(readServerState())
}
