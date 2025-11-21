# TODO

## Known Issues
- No input validation on API endpoints (userId, responses)
- CORS is fully open (no origin restriction)
- No error boundary in React frontend
- SSE connections have no heartbeat/keepalive

## Planned Features
- [ ] Authentication system (user accounts)
- [ ] More protocol types
- [ ] Progress analytics and charts
- [ ] Export/import user data
- [ ] Custom protocol builder

## Technical Debt
- No test coverage (no test framework configured)
- No TypeScript (plain JSX throughout)
- Single CSS file for all styles (no CSS modules or styled-components)
- AI response JSON parsing is fragile (regex-based)
- No database migrations (schema defined in session-store.js)
