import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Grid from '@mui/material/Grid'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import BoltIcon from '@mui/icons-material/Bolt'
import { IncidentStoreProvider } from './store'
import {
  DashboardOverview,
  TableFilters,
  IncidentTable,
  ActivityTimeline,
  UndoToast,
  ConflictModal,
  OfflineBanner,
} from './components'

function App() {
  return (
    <IncidentStoreProvider>
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: 6 }}>
        <Container maxWidth="xl" sx={{ pt: 3 }}>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: 'center', pb: 2, borderBottom: 1, borderColor: 'divider', mb: 2.5 }}
          >
            <BoltIcon color="primary" sx={{ fontSize: 32 }} />
            <Box>
              <Typography variant="h1" component="h1">
                Incident Command
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Operations Dashboard
              </Typography>
            </Box>
          </Stack>

          <OfflineBanner />
          <DashboardOverview />

          <Grid container spacing={3} component="main">
            <Grid size={{ xs: 12, lg: 8 }}>
              <Typography variant="h2" component="h2" sx={{ mb: 1.5 }}>
                Incidents
              </Typography>
              <TableFilters />
              <IncidentTable />
            </Grid>
            <Grid size={{ xs: 12, lg: 4 }}>
              <ActivityTimeline />
            </Grid>
          </Grid>

          <UndoToast />
          <ConflictModal />
        </Container>
      </Box>
    </IncidentStoreProvider>
  )
}

export default App
