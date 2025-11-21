# Deployment

## Distribution
SHIFT is a web application distributed as source code. No pre-built packages.

## Production Deployment

1. Build the frontend: `npm run build`
2. Serve the `dist/` directory via a static file server or integrate with Express
3. Run the Express server: `node server/index.js`
4. Set the `ZAI_API_KEY` environment variable

## Environment Variables
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| ZAI_API_KEY | Yes | - | Z.AI API key |
| ZAI_BASE_URL | No | https://api.z.ai/api/coding/paas/v4 | API base URL |

## Reverse Proxy
For production, place behind nginx or Caddy with HTTPS. The Express server listens on port 5194.

## Database
SQLite database is created automatically by `better-sqlite3` on first run. Location depends on `session-store.js` configuration. Back up the `.db` file for data persistence.
