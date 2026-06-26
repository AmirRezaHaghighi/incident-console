import Snackbar from '@mui/material/Snackbar'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { useIncidents } from '../../hooks'

export function UndoToast() {
  const { undoEntry, undoSecondsLeft, undoLastChange } = useIncidents()

  return (
    <Snackbar
      open={Boolean(undoEntry)}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      message={
        <Typography variant="body2">
          Status changed to <strong>{undoEntry?.newStatus}</strong>
        </Typography>
      }
      action={
        undoSecondsLeft > 0 ? (
          <Button color="primary" size="small" onClick={undoLastChange}>
            Undo ({undoSecondsLeft}s)
          </Button>
        ) : undefined
      }
    />
  )
}
