import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Chip from '@mui/material/Chip'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { useIncidents } from '../../hooks'
import { severityChipColor } from '../../theme'
import { ALL_SEVERITIES, ALL_STATUSES } from './type'

export function TableFilters() {
  const { filters, setFilters } = useIncidents()

  const toggleSeverity = (s: (typeof ALL_SEVERITIES)[number]) => {
    const next = filters.severities.includes(s)
      ? filters.severities.filter((x) => x !== s)
      : [...filters.severities, s]
    setFilters({ ...filters, severities: next })
  }

  const toggleStatus = (s: (typeof ALL_STATUSES)[number]) => {
    const next = filters.statuses.includes(s)
      ? filters.statuses.filter((x) => x !== s)
      : [...filters.statuses, s]
    setFilters({ ...filters, statuses: next })
  }

  const clearFilters = () => {
    setFilters({ search: '', severities: [], statuses: [] })
  }

  const hasActiveFilters =
    filters.search || filters.severities.length > 0 || filters.statuses.length > 0

  return (
    <Stack spacing={1.5} sx={{ mb: 1.5 }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <TextField
          fullWidth
          size="small"
          type="search"
          placeholder="Search by title, service, keywords…"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          aria-label="Search incidents"
        />
        {hasActiveFilters && (
          <Button
            size="small"
            onClick={clearFilters}
            sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
          >
            Clear filters
          </Button>
        )}
      </Stack>

      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mr: 0.5 }}>
          SEVERITY
        </Typography>
        {ALL_SEVERITIES.map((s) => (
          <Chip
            key={s}
            label={s}
            size="small"
            color={severityChipColor[s]}
            variant={filters.severities.includes(s) ? 'filled' : 'outlined'}
            onClick={() => toggleSeverity(s)}
            sx={{ textTransform: 'capitalize' }}
          />
        ))}

        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, ml: 1, mr: 0.5 }}>
          STATUS
        </Typography>
        {ALL_STATUSES.map((s) => (
          <Chip
            key={s}
            label={s}
            size="small"
            variant={filters.statuses.includes(s) ? 'filled' : 'outlined'}
            color={filters.statuses.includes(s) ? 'primary' : 'default'}
            onClick={() => toggleStatus(s)}
            sx={{ textTransform: 'capitalize' }}
          />
        ))}
      </Stack>
    </Stack>
  )
}
