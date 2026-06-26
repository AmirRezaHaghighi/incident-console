import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableSortLabel from '@mui/material/TableSortLabel'
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import Button from '@mui/material/Button'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import LinearProgress from '@mui/material/LinearProgress'
import { useIncidents } from '../../hooks'
import { severityChipColor } from '../../theme'
import type { Status } from '../../types'
import { formatRelativeTime } from '../../utils'
import type { SortHeaderProps } from './type'
import { STATUS_OPTIONS } from './type'

function SortHeader({ field, label }: SortHeaderProps) {
  const { sort, toggleSort } = useIncidents()
  const sortIndex = sort.findIndex((s) => s.field === field)
  const active = sortIndex !== -1
  const config = active ? sort[sortIndex] : null

  return (
    <TableCell sortDirection={active ? config!.direction : false}>
      <TableSortLabel
        active={active}
        direction={active ? config!.direction : 'asc'}
        onClick={() => toggleSort(field)}
      >
        {label}
        {active && sort.length > 1 && (
          <Box
            component="span"
            sx={{
              ml: 0.5,
              fontSize: '0.65rem',
              fontWeight: 700,
              color: 'primary.main',
            }}
          >
            {sortIndex + 1}
          </Box>
        )}
      </TableSortLabel>
    </TableCell>
  )
}

export function IncidentTable() {
  const {
    filteredIncidents,
    loading,
    selectedIds,
    toggleSelection,
    selectAll,
    clearSelection,
    updateStatus,
    bulkUpdateStatus,
    selectIncident,
    selectedIncident,
  } = useIncidents()

  const allSelected =
    filteredIncidents.length > 0 &&
    filteredIncidents.every((i) => selectedIds.has(i.id))

  const someSelected = selectedIds.size > 0 && !allSelected

  const handleSelectAll = () => {
    if (allSelected) clearSelection()
    else selectAll(filteredIncidents.map((i) => i.id))
  }

  if (loading) {
    return (
      <Box sx={{ py: 4 }}>
        <LinearProgress />
        <Typography align="center" color="text.secondary" sx={{ mt: 2 }}>
          Loading incidents…
        </Typography>
      </Box>
    )
  }

  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      {selectedIds.size > 0 && (
        <Toolbar
          sx={{
            pl: { sm: 2 },
            pr: { xs: 1, sm: 2 },
            bgcolor: 'rgba(88, 166, 255, 0.08)',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Typography sx={{ flex: 1 }} variant="subtitle2" component="div">
            {selectedIds.size} selected
          </Typography>
          <Button size="small" variant="outlined" onClick={() => bulkUpdateStatus('investigating')}>
            Mark Investigating
          </Button>
          <Button size="small" variant="contained" onClick={() => bulkUpdateStatus('resolved')}>
            Mark Resolved
          </Button>
          <Button size="small" onClick={clearSelection}>
            Clear
          </Button>
        </Toolbar>
      )}

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={someSelected}
                  checked={allSelected}
                  onChange={handleSelectAll}
                  slotProps={{ input: { 'aria-label': 'Select all incidents' } }}
                />
              </TableCell>
              <SortHeader field="title" label="Title" />
              <SortHeader field="severity" label="Severity" />
              <SortHeader field="status" label="Status" />
              <TableCell>Service</TableCell>
              <SortHeader field="createdAt" label="Created" />
              <SortHeader field="updatedAt" label="Updated" />
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredIncidents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                  No incidents match your filters
                </TableCell>
              </TableRow>
            ) : (
              filteredIncidents.map((incident) => {
                const isSelected = selectedIncident?.id === incident.id
                return (
                  <TableRow
                    key={incident.id}
                    hover
                    selected={isSelected}
                    onClick={() => selectIncident(incident.id)}
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={selectedIds.has(incident.id)}
                        onChange={() => toggleSelection(incident.id)}
                        slotProps={{ input: { 'aria-label': `Select ${incident.title}` } }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: 'block', fontFamily: 'monospace' }}
                      >
                        {incident.id}
                      </Typography>
                      <Typography variant="body2">{incident.title}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={incident.severity}
                        size="small"
                        color={severityChipColor[incident.severity]}
                        sx={{ textTransform: 'capitalize' }}
                      />
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Select
                        size="small"
                        value={incident.status}
                        onChange={(e) => updateStatus(incident.id, e.target.value as Status)}
                        sx={{ minWidth: 130, textTransform: 'capitalize' }}
                        aria-label={`Status for ${incident.title}`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <MenuItem key={s} value={s} sx={{ textTransform: 'capitalize' }}>
                            {s}
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                        {incident.service}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {formatRelativeTime(incident.createdAt)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {formatRelativeTime(incident.updatedAt)}
                      </Typography>
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      {incident.status !== 'resolved' && (
                        <Button
                          size="small"
                          color="success"
                          variant="outlined"
                          onClick={() => updateStatus(incident.id, 'resolved')}
                        >
                          Resolve
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  )
}
