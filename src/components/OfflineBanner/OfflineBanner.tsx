import Stack from '@mui/material/Stack'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Paper from '@mui/material/Paper'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useIncidents } from '../../hooks'
import { DEFAULT_CONFLICT_TITLE } from './type'

export function OfflineBanner() {
  const {
    isOnline,
    pendingQueueCount,
    toggleOfflineMode,
    simulateServerConflict,
    undoEntry,
    undoSecondsLeft,
    syncMessage,
    error,
  } = useIncidents()

  const conflictReady = Boolean(undoEntry)

  return (
    <Stack spacing={1.5} sx={{ mb: 2.5 }}>
      {!isOnline && (
        <Alert severity="warning">
          You are offline. Changes will be queued locally
          {pendingQueueCount > 0 && ` (${pendingQueueCount} pending)`}.
        </Alert>
      )}
      {syncMessage && <Alert severity="info">{syncMessage}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}

      <Paper
        variant="outlined"
        sx={{
          px: 1.5,
          py: 1,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 1,
          borderStyle: 'dashed',
        }}
      >
        <Button
          size="small"
          variant={isOnline ? 'outlined' : 'contained'}
          color={isOnline ? 'inherit' : 'error'}
          onClick={toggleOfflineMode}
        >
          {isOnline ? 'Simulate Offline' : 'Go Online'}
        </Button>
        <Button
          size="small"
          variant={conflictReady ? 'contained' : 'outlined'}
          color="warning"
          onClick={() => void simulateServerConflict()}
          disabled={!conflictReady}
          title={
            conflictReady && undoSecondsLeft > 0
              ? `Trigger conflict for ${undoEntry!.incidentId} (${undoSecondsLeft}s left)`
              : DEFAULT_CONFLICT_TITLE
          }
        >
          Simulate Server Conflict
          {conflictReady && undoSecondsLeft > 0 && ` (${undoSecondsLeft}s)`}
        </Button>

        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: isOnline ? 'success.main' : 'error.main',
            }}
          />
          <Typography variant="caption" color="text.secondary">
            {isOnline ? 'Online' : 'Offline'}
          </Typography>
        </Stack>

        {pendingQueueCount > 0 && (
          <Chip
            label={`${pendingQueueCount} queued`}
            size="small"
            color="warning"
            sx={{ ml: 'auto' }}
          />
        )}
      </Paper>
    </Stack>
  )
}
