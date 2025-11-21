# Architecture

## System Overview

SHIFT uses a client-server architecture with AI integration:

```
Browser (React SPA)
    |
    | HTTP/SSE (port 5194)
    v
Express Server
    |
    +-- SQLite (better-sqlite3) -- local database
    |
    +-- Z.AI GLm-5 API -- AI generation via streaming
```

## Components

### Frontend (`src/`)
- **App.jsx** - Root component with view-based routing (loading, welcome, scanner, dashboard, protocol, daily, journey)
- **Components**: Welcome, Scanner, Dashboard, ProtocolRunner, DailyPractice, Journey, AmbientBackground
- **Hooks**: `useSession.js` - All API communication via fetch, SSE handling

### Backend (`server/`)
- **index.js** - Express server, route handlers, AI streaming logic
- **session-store.js** - SQLite database operations (users, beliefs, sessions, breakthroughs)
- **protocols.js** - Static data: protocol definitions, scanner questions, daily practices, belief categories
- **practitioner-prompt.js** - System prompt for AI generation

## Data Flow

1. User completes Welcome -> Scanner assessment
2. Scanner responses sent to `/api/scanner/analyze` (SSE)
3. AI analyzes responses, identifies beliefs, stores in SQLite
4. Dashboard shows beliefs, available protocols, journey progress
5. Protocol execution: each step generates AI content via `/api/protocol/step` (SSE)
6. Daily practices generate personalized content via `/api/daily/generate` (SSE)

## Database Schema

Tables managed by `session-store.js`:
- **users** - id, name, onboarding_complete, initial_intention, profile_data
- **beliefs** - id, user_id, belief, type (limiting/empowering), category, intensity, status
- **sessions** - id, user_id, protocol_id, started_at, completed_at
- **breakthroughs** - id, user_id, session_id, description, belief_before, belief_after
- **protocol_runs** - id, user_id, session_id, protocol_id, context_data, completed_at
- **daily_log** - id, user_id, type, content, created_at
