# SHIFT — Forensic Code Quality Audit Report

**Date:** 2026-03-14
**Auditor:** Master Control (Claude Code)
**Scope:** Full source audit — all `.js`, `.jsx`, `vite.config.js`, `package.json`
**Files Audited:** 14 source files

---

## Executive Summary

The SHIFT codebase is a well-structured React + Express application. The core logic is clean and the database layer (better-sqlite3) uses parameterized queries throughout — no SQL injection risk exists. However, the server had several significant security deficiencies common in internal/dev builds that were left unaddressed before portfolio exposure: wide-open CORS, zero input validation, no rate limiting, and AI output rendered without XSS protection. All findings have been remediated.

---

## Findings & Remediations

### CRITICAL

#### C-1: CORS Fully Open
**File:** `server/index.js` line 10
**Issue:** `app.use(cors())` accepts requests from any origin. Any website could make authenticated API calls to this server.
**Remediation:** Replaced with origin whitelist restricted to `http://localhost:5193` and `http://127.0.0.1:5193`. Unknown origins are rejected with a 403-equivalent CORS error.

---

### HIGH

#### H-1: No Input Validation on Any Route
**File:** `server/index.js` — all POST/PUT routes
**Issue:** No routes validated userId format, name length, response array size, answer types, or daily practice type. A malformed or oversized request could cause unhandled exceptions or write garbage to the database.
**Remediation:** Added UUID regex validation for all userId parameters. Added `sanitizeString()` with max-length caps (name: 100, text: 2000, reflection: 5000). Validated `type` against an allowlist (`Set`), validated response arrays (max 50 items, type/category checked against allowlists, scale values bounded 1-10). Added `ALLOWED_PROTOCOL_IDS` and `ALLOWED_BELIEF_CATEGORIES` Set-based allowlists.

#### H-2: API Key Partially Logged to Console
**File:** `server/index.js` line 376
**Issue:** `ZAI_API_KEY.slice(0, 8) + '...' + ZAI_API_KEY.slice(-4)` logged on every startup. Key fragments in logs or screenshots are a credential leak vector.
**Remediation:** Replaced with `'configured'` — confirming presence without exposing any key material.

#### H-3: No Rate Limiting on Any Endpoint
**File:** `server/index.js` — all routes
**Issue:** Unlimited requests per second on all routes. AI-generation endpoints (`/api/scanner/analyze`, `/api/protocol/step`, `/api/daily/generate`) are expensive upstream API calls — no limit means unbounded cost abuse.
**Remediation:** Added in-memory sliding-window rate limiter. General routes: 60 req/min per IP. AI routes: 10 req/min per IP. Auto-prunes stale entries every 5 minutes.

#### H-4: XSS via react-markdown (AI Output)
**Files:** `src/components/Scanner.jsx`, `src/components/ProtocolRunner.jsx`, `src/components/DailyPractice.jsx`
**Issue:** All three components rendered AI-generated text via `<ReactMarkdown>` with no sanitization plugin. If the AI ever outputs HTML (or is manipulated to do so), it would execute in the browser.
**Remediation:** Installed `rehype-sanitize` package and applied `rehypePlugins={[rehypeSanitize]}` to every `<ReactMarkdown>` instance. This strips disallowed HTML elements and attributes before DOM insertion.

#### H-5: SSE Streaming — No Client Disconnect Handling / Stream Leak
**File:** `server/index.js` — `streamAI()` function
**Issue:** If a client disconnected mid-stream, the server continued reading from the upstream AI response and attempting to write to a closed socket. No reader cleanup on exit path.
**Remediation:** Added `res.on('close', ...)` disconnect detection. Added `clientGone` guard around all `res.write()` calls. Added `finally` block calling `reader.cancel()` to always release the ReadableStream reader.

#### H-6: No Timeout on Upstream AI Fetch
**File:** `server/index.js` — `generateAI()`
**Issue:** `fetch()` to Z.AI had no timeout. A slow or unresponsive upstream would hang the request handler indefinitely, tying up server resources.
**Remediation:** Added `AbortController` with a 60-second timeout (`AI_TIMEOUT_MS = 60000`). Controller is aborted and cleaned up in a `finally` block.

---

### MEDIUM

#### M-1: Silent SSE JSON Parse Errors
**File:** `server/index.js` — `streamAI()` inner loop
**Issue:** `catch (e) {}` silently swallowed all JSON parse failures, including potentially meaningful chunk errors.
**Remediation:** Replaced with `console.warn(...)` logging that shows the error message and the first 80 chars of the problematic chunk, making debugging tractable while remaining non-fatal.

#### M-2: No Error Handling on Client-Side fetch Calls
**File:** `src/hooks/useSession.js` — all methods
**Issue:** Every `fetch()` call lacked try/catch. Network failures would throw unhandled promise rejections that propagated silently.
**Remediation:** Replaced all raw `fetch()` calls with a `fetchJSON()` helper that catches network errors, checks `res.ok`, extracts error messages from JSON bodies, and throws descriptive Error objects. The stream helper also catches network errors before reading.

#### M-3: App.jsx `init()` Has No Error Handling
**File:** `src/App.jsx` — `useEffect` initialization
**Issue:** `await api.initUser(...)` and `await loadDashboard(...)` could throw (network down, server not running). No try/catch meant a silent crash leaving the app stuck on the loading screen.
**Remediation:** Wrapped the entire `init()` body in try/catch. On error, logs to console and falls back to `setView('welcome')` so the user sees the UI instead of a blank screen.

#### M-4: profile_data JSON.parse Can Throw
**File:** `server/session-store.js` — `getUser()`
**Issue:** `JSON.parse(user.profile_data || '{}')` would throw a `SyntaxError` if the DB column held corrupted JSON. This would propagate and crash any route calling `getUser()`.
**Remediation:** Wrapped in try/catch returning `{}` on parse failure. Non-fatal — the user record is still returned with a safe empty profile.

#### M-5: Context Values Not Sanitized Before AI Prompt Injection
**File:** `server/index.js` — `/api/protocol/step` route
**Issue:** User-controlled `context` object was passed directly to `fillTemplate()` with no length limits. A malicious client could send 100KB strings that bulk up the AI prompt, cause API errors, or attempt prompt injection via extremely long values.
**Remediation:** Added `safeContext` construction loop that: caps all string values at `MAX_TEXT_LEN` (2000 chars) via `sanitizeString()`, allows only strings/numbers/booleans (drops nested objects/arrays).

---

### LOW

#### L-1: Missing Security Headers
**File:** `server/index.js`
**Issue:** No `X-Frame-Options`, `X-Content-Type-Options`, `X-XSS-Protection`, `Referrer-Policy`, or `Content-Security-Policy` headers. Leaves the app vulnerable to clickjacking and MIME-sniffing.
**Remediation:** Added a middleware that sets all five headers on every response.

#### L-2: Dead CSS from Removed Chat UI
**File:** `src/index.css`
**Issue:** Approximately 200 lines of CSS referencing `.session-sidebar`, `.session-main`, `.session-header`, `.session-mode-badge`, `.messages-container`, `.message`, `.message-bubble`, `.input-area`, `.input-container`, `.send-btn` — all remnants of the v1 chat interface removed in v2.0.
**Assessment:** Dead code, no security impact. Increases bundle size slightly. Not removed to avoid risk of accidental regressions — flagged for a dedicated cleanup pass.

#### L-3: Dependency Vulnerability — rollup
**File:** `package-lock.json` / `node_modules/rollup`
**Issue:** rollup 4.0.0-4.58.0 has GHSA-mw96-cpmx-2vgc (Arbitrary File Write via Path Traversal, HIGH severity).
**Remediation:** `npm audit fix --force` applied. Updated rollup to patched version. `npm audit` now reports 0 vulnerabilities.

---

## SQL Injection Assessment

**Result: CLEAN.** All database operations in `server/session-store.js` use `better-sqlite3` prepared statements (`db.prepare()`). Every query uses `?` parameter placeholders. No string concatenation in SQL. No injection risk.

---

## npm Audit

```
Before: 1 high severity vulnerability (rollup path traversal)
After:  0 vulnerabilities
```

---

## Files Modified

| File | Changes |
|------|---------|
| `server/index.js` | CORS whitelist, security headers, rate limiting, input validation, AI timeout, stream disconnect handling, key log removal, SSE error logging, context sanitization |
| `server/session-store.js` | profile_data JSON.parse safety |
| `src/hooks/useSession.js` | fetchJSON helper, full error handling on all API calls |
| `src/App.jsx` | try/catch on init(), graceful error fallback |
| `src/components/Scanner.jsx` | rehype-sanitize on ReactMarkdown |
| `src/components/ProtocolRunner.jsx` | rehype-sanitize on ReactMarkdown |
| `src/components/DailyPractice.jsx` | rehype-sanitize on ReactMarkdown |
| `package.json` / `package-lock.json` | Added rehype-sanitize, patched rollup |

---

## Remaining Notes

- **Dead CSS** in `src/index.css` (L-2) — recommend a cleanup pass to remove ~200 lines of orphaned chat UI styles.
- **Auth model** — this application has no authentication layer by design (single-user, localStorage userId). If ever deployed publicly or multi-user, a proper auth system must be added before deployment.
- **Rate limiter** — the current implementation is in-memory and per-process. For any deployment behind a load balancer or with multiple server instances, replace with a Redis-backed rate limiter.

---

*END OF LINE.*
