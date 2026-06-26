import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import { useIncidents } from '../../hooks'
import type { ConflictSideProps } from './type'

function ConflictSide({ title, status, version, updated, description }: ConflictSideProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
      <Typography variant="h3" component="h3" gutterBottom>
        {title}
      </Typography>
      <Stack spacing={0.5}>
        <Typography variant="body2">
          <Typography component="span" color="text.secondary">
            Status:{' '}
          </Typography>
          <Typography component="span" sx={{ textTransform: 'capitalize' }}>
            {status}
          </Typography>
        </Typography>
        <Typography variant="body2">
          <Typography component="span" color="text.secondary">
            Version:{' '}
          </Typography>
          v{version}
        </Typography>
        <Typography variant="body2">
          <Typography component="span" color="text.secondary">
            Updated:{' '}
          </Typography>
          {new Date(updated).toLocaleString()}
        </Typography>
        {description && (
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            {description}
          </Typography>
        )}
      </Stack>
    </Paper>
  )
}

export function ConflictModal() {
  const { conflict, resolveConflict } = useIncidents()

  if (!conflict) return null

  const { localIncident, serverIncident } = conflict

  return (
    <Dialog open maxWidth="md" fullWidth aria-labelledby="conflict-title">
      <DialogTitle id="conflict-title">Sync Conflict Detected</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          The server has a newer version of <strong>{localIncident.id}</strong>. Choose which
          data to keep.
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <ConflictSide
              title="Your Local Changes"
              status={localIncident.status}
              version={localIncident.version}
              updated={localIncident.updatedAt}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <ConflictSide
              title="Server Version"
              status={serverIncident.status}
              version={serverIncident.version}
              updated={serverIncident.updatedAt}
              description={serverIncident.description}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="outlined" onClick={() => resolveConflict('server')}>
          Use Server Version
        </Button>
        <Button variant="contained" onClick={() => resolveConflict('local')}>
          Keep My Changes
        </Button>
      </DialogActions>
    </Dialog>
  )
}
