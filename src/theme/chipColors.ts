import type { Severity, Status } from '../types'

export const severityChipColor: Record<
  Severity,
  'error' | 'warning' | 'info' | 'default'
> = {
  critical: 'error',
  high: 'warning',
  medium: 'info',
  low: 'default',
}

export const statusChipColor: Record<
  Status,
  'error' | 'warning' | 'info' | 'success'
> = {
  open: 'error',
  investigating: 'warning',
  identified: 'info',
  resolved: 'success',
}
