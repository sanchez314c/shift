# Troubleshooting

## "ZAI_API_KEY not found in environment"
The server requires the `ZAI_API_KEY` environment variable. Export it before running:
```bash
export ZAI_API_KEY="your-key-here"
npm run dev
```

## "Z.AI API error 401"
Your API key is invalid or expired. Check the key value.

## "Z.AI API error 429"
Rate limited. Wait and retry, or check your Z.AI usage limits.

## Frontend shows "Transform from within" and never loads
The backend server is not running or not reachable on port 5194. Check that `npm run server` is running.

## Scanner analysis returns no beliefs
The AI response may not have been valid JSON. Check server console for "Analysis parse error" messages. The AI is prompted to return structured JSON but may occasionally return malformed output.

## SSE connection drops
Browser EventSource connections can timeout. The server does not implement heartbeat/keepalive. Refresh the page if a long AI generation disconnects.

## Port 5194 already in use
Another instance of SHIFT or another service is using the port. Kill the process or change the port in `server/index.js`.
