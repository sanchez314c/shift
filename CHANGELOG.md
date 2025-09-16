# SHIFT — Changelog

## [2.0.0] — 2026-02-18 @ Protocol-Driven Rebuild

### Architecture Overhaul
Complete rebuild from chat-based to **protocol-driven transformation tool**. The app now guides users through structured NLP & Hypnotherapy protocols instead of freeform conversation.

### Added
- **Belief Scanner** — 16-question structured assessment across 6 life categories (Self-Worth, Relationships, Abundance, Fear & Safety, Purpose, Control & Power). Uses open-ended, scale, and multiple-choice questions designed to surface limiting beliefs without jargon
- **AI Analysis Engine** — Scanner responses analyzed by Z.AI GLm-5 to identify 2-4 core limiting beliefs with intensity ratings and category mapping
- **Belief Rewrite Protocol** (8 steps, 15-20 min) — Surface belief → Feel it → Trace origin → Reframe → Choose new belief → Guided installation → Anchor → Integration
- **Pattern Interrupt Protocol** (6 steps, 10-12 min) — Name pattern → Rate intensity → Scramble visualization → Install new response → Re-test intensity → Integration
- **Identity Shift Protocol** (6 steps, 20-25 min) — Current self → Future self → Gap insight → Guided future-self meeting visualization → One action commitment → Anchor
- **Quick State Change** (4 steps, 3-5 min) — Select current emotion → Select desired state → Guided shift exercise → Check-in
- **Dashboard** — Central hub with greeting, active belief focus, daily practice cards, and protocol grid
- **Daily Practice** — Morning Intention (AI-generated) and Evening Reflection (user input → AI response)
- **Journey Tracking** — Protocols completed, beliefs mapped, daily streak, breakthroughs, belief status progression (identified → transforming → transformed)
- **Protocol Run Tracking** — Database records every protocol execution with full context

### Changed
- **AI Backend**: Switched from Anthropic Claude API to **Z.AI GLm-5** via OpenAI-compatible streaming endpoint
- **No more chat**: Removed all conversation/chatbot components. AI now powers protocol steps behind the scenes
- **Onboarding**: Welcome → Name → Belief Scanner Assessment → AI Analysis → Dashboard (not freeform intention)
- **Database schema**: Added `protocol_runs`, `daily_log` tables; beliefs now have `category` and `intensity` fields

### Removed
- Freeform chat interface (MessageBubble, ChatInput, Session, Sidebar components)
- Anthropic SDK dependency
- Conversation message storage

### Technical
- Vite + React 19 frontend (port 5193)
- Express backend with Z.AI GLm-5 API (port 5194)
- SQLite via better-sqlite3 with WAL mode
- SSE streaming for all AI-generated content
- Template-based AI prompt system with variable interpolation
- Protocol step engine with context accumulation across steps

---

## [1.0.0] — 2026-02-18 @ Initial Release (Superseded)

Chat-based prototype. Replaced by v2.0 protocol-driven architecture.

---

## [2.0.1] — 2026-03-14 @ Documentation Standardization

### Added
- Full 27-file documentation standard applied
- `docs/` directory with complete documentation suite
- `.github/ISSUE_TEMPLATE/` with bug report and feature request templates
- `.github/PULL_REQUEST_TEMPLATE.md`
- `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CLAUDE.md`, `AGENTS.md`, `VERSION_MAP.md`
- `LICENSE` file (MIT)

### Changed
- Renamed `changelog.md` → `CHANGELOG.md`


## Documentation Standardization - 2026-03-14

- Standardized documentation to 27-file portfolio standard
- Created missing standard files (CODE_OF_CONDUCT.md, SECURITY.md, CLAUDE.md, AGENTS.md, VERSION_MAP.md, GitHub templates, 15 docs/ files)
- All documentation derived from actual source code analysis

---

## [2.0.3] — 2026-04-10 @ Pipeline Completion

### Fixed
- Version sync: `package.json` updated from 1.0.0 to 2.0.2 to match CHANGELOG
- `VERSION_MAP.md` updated with full version history (1.0.0 → 2.0.0 → 2.0.1 → 2.0.2)
- Added `test` script to `package.json` (`node --test tests/*.test.js`)

### Added
- `.env.example` — template for required/optional environment variables
- `tests/session-store.test.js` — 17 tests covering protocol data integrity and fillTemplate utility
- `tests/store-integration.test.js` — 21 tests covering full SQLite store CRUD (users, beliefs, sessions, breakthroughs, protocol runs, daily log, journey summary)
- Total: 38 tests, all passing
- `dist/` excluded from git via existing `.gitignore`
- Git repository initialized

### Verified
- Production build succeeds (340KB JS + 24KB CSS)
- 0 npm audit vulnerabilities

---

## [2.0.2] — 2026-03-14 @ Security & Quality Hardening

### Security
- **CORS**: Replaced open `cors()` with origin whitelist (localhost:5193 only)
- **Security headers**: Added `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `X-XSS-Protection`, `Referrer-Policy`, and `Content-Security-Policy` middleware
- **Rate limiting**: Added in-memory sliding-window rate limiter — 60 req/min general, 10 req/min AI endpoints
- **Input validation**: Full validation on all POST/PUT routes — UUID format check, name length cap, response array size limit, type/category allowlists, scale value bounds
- **XSS prevention**: Applied `rehype-sanitize` to all three `<ReactMarkdown>` render sites (Scanner, ProtocolRunner, DailyPractice)
- **API key exposure**: Removed partial API key logging from startup output
- **Context sanitization**: All user-controlled context values sanitized before AI prompt template injection (string length cap, type whitelist)

### Reliability
- **AI timeout**: Added 60-second `AbortController` timeout on upstream Z.AI fetch calls
- **SSE stream cleanup**: Added client disconnect detection, `clientGone` guard on `res.write()`, and `reader.cancel()` in finally block to prevent stream leaks
- **SSE error logging**: Replaced silent `catch (e) {}` with `console.warn()` for SSE chunk parse failures
- **profile_data safety**: Wrapped `JSON.parse()` in session-store `getUser()` with try/catch — returns `{}` on corrupted data instead of throwing
- **Client error handling**: Replaced all raw `fetch()` calls in `useSession.js` with `fetchJSON()` helper that handles network errors, non-OK responses, and error body extraction
- **App init safety**: Wrapped `App.jsx` initialization `useEffect` in try/catch with graceful fallback to welcome screen

### Dependencies
- `rehype-sanitize` added for react-markdown XSS protection
- `rollup` patched via `npm audit fix --force` — resolves GHSA-mw96-cpmx-2vgc (Arbitrary File Write, HIGH)
- `npm audit`: 0 vulnerabilities

### Documentation
- `AUDIT_REPORT.md` — full forensic audit report with all findings and remediations

