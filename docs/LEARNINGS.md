# Learnings

## SSE Streaming Pattern
The AI streaming pattern using Server-Sent Events works well for real-time text generation. The pattern: set headers (`text/event-stream`, `no-cache`, `keep-alive`), read chunks from the upstream API response, parse SSE `data:` lines, forward deltas to the client, then send a `done` event.

## SQLite for Local State
Using `better-sqlite3` (synchronous API) simplifies the backend significantly. No need for an ORM or async database driver for a single-user local application.

## React View-Based Routing
Instead of react-router, SHIFT uses a simple `view` state variable in App.jsx to switch between screens. This keeps the routing logic co-located with the state management and avoids URL concerns for a single-page tool.

## JSON Extraction from AI Output
AI models sometimes wrap JSON in markdown code blocks. The server uses `fullText.match(/\{[\s\S]*\}/)` to extract JSON regardless of surrounding text. This is fragile but works for the current use case.

## Template Variable Injection
The `fillTemplate()` function uses regex replacement to inject context variables into AI prompt templates. Simple but effective for the current protocol system.
