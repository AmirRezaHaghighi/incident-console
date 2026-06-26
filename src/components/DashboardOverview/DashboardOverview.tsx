import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import { useIncidents } from '../../hooks'
import type { StatCardConfig } from './type'

export function DashboardOverview() {
  const { stats } = useIncidents()

  const cards: StatCardConfig[] = [
    {
      label: 'Open Incidents',
      value: stats.totalOpen,
      hint: 'Active & unresolved',
      critical: false,
    },
    {
      label: 'Critical',
      value: stats.totalCritical,
      hint: 'Requires immediate attention',
      critical: true,
    },
    {
      label: 'Avg Response Time',
      value: stats.avgResponseMinutes,
      unit: 'min',
      hint: 'Creation → first response',
      critical: false,
    },
  ]

  return (
    <Grid container spacing={2} component="section" aria-label="Dashboard overview" sx={{ mb: 3.5 }}>
      {cards.map((card) => (
        <Grid key={card.label} size={{ xs: 12, md: 4 }}>
          <Card
            variant="outlined"
            sx={{
              height: '100%',
              ...(card.critical && {
                borderColor: 'error.main',
                bgcolor: 'rgba(248, 81, 73, 0.06)',
              }),
            }}
          >
            <CardContent>
              <Typography
                variant="overline"
                color="text.secondary"
                sx={{ fontWeight: 600, letterSpacing: '0.08em' }}
              >
                {card.label}
              </Typography>
              <Typography
                variant="h3"
                component="p"
                sx={{
                  fontSize: '2.25rem',
                  fontWeight: 700,
                  lineHeight: 1.1,
                  my: 0.5,
                  color: card.critical ? 'error.main' : 'text.primary',
                }}
              >
                {card.value}
                {card.unit && (
                  <Typography
                    component="span"
                    sx={{ fontSize: '1.125rem', fontWeight: 500, ml: 0.5, color: 'text.secondary' }}
                  >
                    {card.unit}
                  </Typography>
                )}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {card.hint}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  )
}
