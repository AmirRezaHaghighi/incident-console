# Incident Command

Operations dashboard for monitoring and managing SaaS incidents. Built with React, TypeScript, Vite, and MUI.

## Features

- **Dashboard overview** — open incidents, critical count, and average response time (client-side)
- **Advanced data table** — search, multi-criteria filters, multi-column sorting, bulk actions
- **Optimistic updates** — instant UI changes with background sync and rollback on failure
- **Undo** — 5-second window to revert a status change before it syncs
- **Activity timeline** — per-incident change history
- **Offline support** — queue changes locally and sync when back online
- **Conflict resolution** — modal to choose local vs server version on sync conflicts

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with HMR |
| `npm run build` | Type-check and production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Project structure

```
src/
├── components/          # UI (table, timeline, modals, banners)
├── store/               # Zustand store and provider (side effects)
├── data/                # Mock incident seed data
├── hooks/               # useIncidents, useOnlineStatus
├── services/            # Mock API and offline queue
├── types/               # TypeScript domain types
├── utils/               # Filter, sort, stats helpers
├── theme.ts             # MUI dark theme
└── App.tsx
```

## Testing dev tools

The dashed toolbar below the header includes:

- **Simulate Offline** — queue status changes without syncing
- **Simulate Server Conflict** — enabled for 5 seconds after a status change; bumps server version and triggers the conflict modal

**Conflict test flow:** change an incident status → click **Simulate Server Conflict** before the undo countdown ends.

**Offline test flow:** **Simulate Offline** → change statuses → **Go Online** → queued changes sync automatically.

## Tech stack

- React 19 + TypeScript
- Vite 8
- MUI 9 (Material UI + Emotion)
- Zustand (state management)
- Mock API with `localStorage` persistence (shared across browser tabs)

## License

Private — not for distribution.
