## What Changed

Brief description of what this PR does and why.

## Type of Change

- [ ] Bug fix (non-breaking change that fixes an issue)
- [ ] New feature (non-breaking change that adds functionality)
- [ ] New protocol or protocol step type
- [ ] AI prompt change (system prompt, protocol prompts, daily prompts)
- [ ] Database schema change
- [ ] Refactor (no behavior change)
- [ ] Documentation
- [ ] Other

## How I Tested This

Describe what you did to verify the change works:

- [ ] Ran full onboarding flow (Welcome -> Scanner -> AI Analysis -> Dashboard)
- [ ] Completed at least one protocol end-to-end
- [ ] Tested on mobile viewport
- [ ] Verified SSE streaming works for AI-generated content
- [ ] Checked SQLite data is stored correctly

## Areas Affected

- [ ] `server/index.js` (routes, API logic)
- [ ] `server/protocols.js` (protocol definitions, questions, prompts)
- [ ] `server/practitioner-prompt.js` (AI persona)
- [ ] `server/session-store.js` (database schema or queries)
- [ ] `src/App.jsx` (view state machine)
- [ ] `src/components/` (UI components)
- [ ] `src/hooks/useSession.js` (API client)
- [ ] `src/index.css` (styles)

## Breaking Changes

Does this PR break backward compatibility? If yes, describe what breaks and how to migrate.

## Screenshots

If this changes the UI, include before/after screenshots.
