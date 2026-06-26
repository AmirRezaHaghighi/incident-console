import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#58a6ff' },
    secondary: { main: '#8b949e' },
    error: { main: '#f85149' },
    warning: { main: '#d29922' },
    info: { main: '#58a6ff' },
    success: { main: '#3fb950' },
    background: {
      default: '#0f1117',
      paper: '#161b22',
    },
    divider: '#2d3748',
    text: {
      primary: '#f0f6fc',
      secondary: '#8b949e',
    },
  },
  typography: {
    fontFamily: '"Segoe UI", system-ui, -apple-system, sans-serif',
    h1: { fontSize: '1.375rem', fontWeight: 600 },
    h2: { fontSize: '1rem', fontWeight: 600 },
    h3: { fontSize: '0.875rem', fontWeight: 600 },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#0f1117',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&.Mui-selected': {
            backgroundColor: 'rgba(88, 166, 255, 0.08)',
          },
          '&.Mui-selected:hover': {
            backgroundColor: 'rgba(88, 166, 255, 0.12)',
          },
        },
      },
    },
  },
})
