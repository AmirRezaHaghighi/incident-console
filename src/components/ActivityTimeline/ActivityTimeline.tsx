import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import { useIncidents } from '../../hooks'
import { formatRelativeTime } from '../../utils'

export function ActivityTimeline() {
  const { selectedIncident } = useIncidents()

  if (!selectedIncident) {
    return (
      <Paper
        variant="outlined"
        component="aside"
        sx={{ p: 2.5, position: { lg: 'sticky' }, top: 16 }}
      >
        <Typography variant="h2" component="h2" gutterBottom>
          Activity Timeline
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Select an incident to view its change history.
        </Typography>
      </Paper>
    )
  }

  const activities = [...selectedIncident.activities].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  )

  return (
    <Paper
      variant="outlined"
      component="aside"
      sx={{
        p: 2.5,
        position: { lg: 'sticky' },
        top: 16,
        maxHeight: { lg: 'calc(100vh - 32px)' },
        overflow: 'auto',
      }}
    >
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
        <Typography variant="h2" component="h2">
          Activity Timeline
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
          {selectedIncident.id}
        </Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {selectedIncident.title}
      </Typography>

      <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {activities.map((entry, idx) => (
          <Box
            component="li"
            key={entry.id}
            sx={{
              position: 'relative',
              pl: 3,
              pb: 2.5,
              '&::before': {
                content: '""',
                position: 'absolute',
                left: 4,
                top: 6,
                width: 10,
                height: 10,
                borderRadius: '50%',
                bgcolor: 'primary.main',
                boxShadow: (t) => `0 0 0 2px ${t.palette.primary.main}`,
              },
              ...(idx < activities.length - 1 && {
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  left: 8,
                  top: 20,
                  bottom: 0,
                  width: 2,
                  bgcolor: 'divider',
                },
              }),
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {entry.action}
            </Typography>
            {entry.previousValue && entry.newValue && (
              <Typography
                variant="caption"
                color="primary.main"
                sx={{ fontFamily: 'monospace', display: 'block' }}
              >
                {entry.previousValue} → {entry.newValue}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary">
              {entry.user} · {formatRelativeTime(entry.timestamp)}
            </Typography>
          </Box>
        ))}
      </Box>
    </Paper>
  )
}
