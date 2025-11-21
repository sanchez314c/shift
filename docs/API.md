# API Reference

Base URL: `http://localhost:5194`

## Static Data

### GET /api/protocols
Returns array of protocol summaries (id, name, icon, duration, description, category, stepCount).

### GET /api/protocols/:id
Returns full protocol with steps array.

### GET /api/scanner/questions
Returns `{ categories: [...], questions: [...] }`.

### GET /api/daily
Returns daily practice definitions.

## User Management

### POST /api/user
Create or retrieve a user.
- Body: `{ userId?: string, name?: string }`
- Returns: User object

### GET /api/user/:userId
Get user profile with journey summary.

### PUT /api/user/:userId
Update user fields.
- Body: Partial user fields

## AI Streaming Endpoints (SSE)

All SSE endpoints return `text/event-stream` with events:
- `data: {"type":"delta","text":"..."}` - Content chunk
- `data: {"type":"done"}` - Stream complete
- `data: {"type":"error","message":"..."}` - Error

### POST /api/scanner/analyze
Analyze scanner responses with AI.
- Body: `{ userId: string, responses: Array<{questionIndex, category, type, answer}> }`

### POST /api/protocol/step
Generate AI content for a protocol step.
- Body: `{ userId: string, protocolId: string, stepId: string, context: object }`

### POST /api/daily/generate
Generate daily practice content.
- Body: `{ userId: string, type: "morning"|"evening", reflection?: string }`

## Data Endpoints

### GET /api/journey/:userId
Returns journey summary with session history.

### GET /api/beliefs/:userId
Returns array of user beliefs with status (limiting, transforming, transformed).
