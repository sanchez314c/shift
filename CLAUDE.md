# SHIFT - AI Assistant Context

## What This Project Is
SHIFT is a web application for personal development and self-improvement. It uses AI (Z.AI GLm-5) to guide users through structured belief assessment, transformation protocols, and daily practices. Built with React (Vite) frontend and Express/SQLite backend.

## Tech Stack
- **Frontend**: React 19, Vite 6, react-markdown
- **Backend**: Express 4, better-sqlite3, Node.js (ESM)
- **AI Provider**: Z.AI GLm-5 via OpenAI-compatible chat completions API
- **Styling**: Plain CSS (src/index.css)

## Key Files
- `src/App.jsx` - Main app component, view routing (welcome, scanner, dashboard, protocol, daily, journey)
- `src/hooks/useSession.js` - API client hook for all backend calls
- `server/index.js` - Express server, all API routes, AI streaming
- `server/session-store.js` - SQLite database operations
- `server/protocols.js` - Protocol definitions, scanner questions, daily practices
- `server/practitioner-prompt.js` - System prompt for AI generation
- `vite.config.js` - Vite configuration

## Architecture
- Client-server architecture: React SPA communicates with Express API
- AI responses stream via Server-Sent Events (SSE)
- SQLite stores users, beliefs, sessions, and breakthroughs
- Views: Loading -> Welcome -> Scanner -> Dashboard -> Protocol/Daily/Journey

## Running
```bash
npm run dev        # Start both client (Vite) and server concurrently
npm run client     # Vite dev server only
npm run server     # Express server only (port 5194)
npm run build      # Production build
```

## Environment
- `ZAI_API_KEY` - Required. Z.AI API key for AI generation.
- `ZAI_BASE_URL` - Optional. Defaults to https://api.z.ai/api/coding/paas/v4

## Important Notes
- Server runs on port 5194
- All AI content streams through SSE with `data: {type: "delta", text: "..."}` format
- User ID persisted in localStorage under `shift_user_id`
- Scanner responses trigger AI analysis that identifies limiting beliefs and stores them in SQLite
