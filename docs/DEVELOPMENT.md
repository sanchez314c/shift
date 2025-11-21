# Development

## Dev Environment

```bash
npm run dev      # Start frontend + backend concurrently
npm run client   # Vite dev server only
npm run server   # Express server only (port 5194)
```

## Project Structure

```
shift/
├── src/                    # React frontend
│   ├── App.jsx             # Root component, view routing
│   ├── main.jsx            # Entry point
│   ├── index.css           # Global styles
│   ├── components/         # UI components
│   │   ├── AmbientBackground.jsx
│   │   ├── Dashboard.jsx
│   │   ├── DailyPractice.jsx
│   │   ├── Journey.jsx
│   │   ├── ProtocolRunner.jsx
│   │   ├── Scanner.jsx
│   │   └── Welcome.jsx
│   └── hooks/
│       └── useSession.js   # API client hook
├── server/                 # Express backend
│   ├── index.js            # Routes, AI streaming
│   ├── session-store.js    # SQLite operations
│   ├── protocols.js        # Protocol/question data
│   └── practitioner-prompt.js
├── public/                 # Static assets
├── package.json
└── vite.config.js
```

## Adding a New View

1. Create component in `src/components/`
2. Add state and handler in `App.jsx`
3. Add view rendering block in the return section

## Adding an API Endpoint

1. Add route in `server/index.js`
2. Add database method in `server/session-store.js` if needed
3. Add client method in `src/hooks/useSession.js`

## Code Style

- React functional components with hooks
- ESM imports throughout (type: "module" in package.json)
- No TypeScript (plain JSX)
- CSS in single global stylesheet
