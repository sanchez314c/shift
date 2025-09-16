# Contributing to SHIFT

Thanks for your interest in contributing. This document covers how to get set up, what the code conventions are, and how the PR process works.

## Prerequisites

- Node.js 18+
- A Z.AI API key with GLm-5 access
- npm

## Setup

```bash
git clone https://github.com/sanchez314c/shift.git
cd shift
cp .env.example .env
# Set ZAI_API_KEY in .env
npm install
./run-source-linux.sh
```

The app runs at http://localhost:5193. The backend runs at http://localhost:5194. Vite proxies all `/api` calls from the frontend to the backend.

## Project Layout

```
server/index.js          — Express API, all routes
server/protocols.js      — Protocol definitions, scanner questions, AI prompt templates
server/session-store.js  — SQLite data layer via better-sqlite3
server/practitioner-prompt.js — AI system prompt and onboarding prompt
src/App.jsx              — Root, view state machine (loading/welcome/scanner/dashboard/protocol/daily/journey)
src/hooks/useSession.js  — useShift() hook, all fetch/SSE calls
src/components/          — One component per view
```

## Code Conventions

- ESM throughout (`import/export`, `"type": "module"` in package.json)
- No TypeScript — plain JS/JSX
- React functional components only, no class components
- No state management library — useState/useCallback/useEffect in hooks
- All AI content streams via SSE. The pattern is: `res.setHeader('Content-Type', 'text/event-stream')` on the server, `streamResponse()` in `useSession.js` on the client
- Protocol context accumulates as a plain object across steps in `ProtocolRunner.jsx`. Each step writes to `context[step.id]` and named aliases (`context.belief`, `context.origin`, etc.)
- SQLite is accessed only through the `store` object in `session-store.js`. Do not import `better-sqlite3` anywhere else

## Adding a Protocol

Protocols are defined in `server/protocols.js` inside the `PROTOCOLS` array. Each protocol has:

```js
{
  id: 'unique_id',
  name: 'Display Name',
  icon: '⟲',
  duration: '15-20 min',
  description: '...',
  category: 'core' | 'quick',
  steps: [/* step objects */]
}
```

Step types: `belief_select`, `body_scan`, `open_response`, `ai_guided`, `guided_experience`, `scale`, `emotion_select`, `structured_input`, `anchor_set`

Steps with `ai_prompt` get AI generation. Use `{variable}` placeholders — they are filled from the accumulated context object in `fillTemplate()` in `server/index.js`.

`ProtocolRunner.jsx` handles all step types. If you add a new step type, add rendering logic there.

## Database Changes

Schema lives in the `db.exec()` call at the top of `session-store.js`. Use `CREATE TABLE IF NOT EXISTS` so the schema is always safe to re-run. Add corresponding prepared statements to the `stmts` object and methods to the `store` export.

## Pull Request Process

1. Fork the repo and create a branch: `git checkout -b feature/your-feature`
2. Make your changes
3. Test manually — run through the full onboarding flow and at least one complete protocol
4. Submit a PR against `main`
5. PR description should include: what changed, why, and how you tested it

## What Makes a Good PR

- One thing per PR — don't mix features with refactors
- If you're changing the AI system prompt in `practitioner-prompt.js`, explain the change and what behavior it addresses
- If you're adding a protocol step type, include both the server-side `ai_prompt` template and the `ProtocolRunner.jsx` rendering logic

## Questions

Open an issue or reach out via GitHub: https://github.com/sanchez314c
