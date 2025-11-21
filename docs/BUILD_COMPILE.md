# Build & Compile

## Build System
SHIFT uses Vite for frontend bundling. There is no Electron or native compilation step.

## Commands
```bash
npm run build     # Production build (Vite)
npm run preview   # Preview production build
```

## Build Output
- `dist/` - Vite production build output (static HTML/JS/CSS)

## Production Setup
The Express server (`server/index.js`) must be run separately in production. The Vite build produces static assets that can be served by the Express server or any static file server.

## Dependencies
- `vite` v6.1.0 with `@vitejs/plugin-react`
- No TypeScript compilation (plain JSX)
- `concurrently` for parallel dev server execution
