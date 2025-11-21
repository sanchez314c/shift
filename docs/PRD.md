# Product Requirements Document

## What SHIFT Is
SHIFT is a web-based AI-powered personal transformation tool. Users take a structured 16-question Belief Scanner, AI identifies limiting beliefs, then guides them through protocol-driven transformation sessions. The AI never speaks freely — it generates personalized content within fixed protocol steps using NLP and hypnotherapy techniques hidden behind natural language.

## Target Users
Individuals interested in personal growth, self-improvement, and understanding/reprogramming their belief patterns. No therapy background needed.

## Core Features

### 1. Belief Scanner
- 16 questions across 6 life categories: Self-Worth, Relationships, Abundance, Fear & Safety, Purpose, Control & Power
- Three question types: open-ended, scale (1-7), multiple choice
- Questions designed with embedded presuppositions and clean language patterns
- AI analysis returns structured JSON: 2-4 core limiting beliefs with intensity ratings (1-10), category classification, primary focus recommendation

### 2. Transformation Protocols
Four structured multi-step protocols:
- **Belief Rewrite** (8 steps, 15-20 min) — Surface belief, feel it, trace origin, reframe, choose new belief, guided installation, anchor, integration
- **Pattern Interrupt** (6 steps, 10-12 min) — Name pattern, rate intensity, scramble visualization, install new response, re-test, integration
- **Identity Shift** (6 steps, 20-25 min) — Current self, future self, gap insight, guided future-self meeting, one action, anchor
- **Quick State Change** (4 steps, 3-5 min) — Select current emotion, select desired state, guided shift, check-in

### 3. Daily Practice
- **Morning Intention** — AI-generated based on active belief focus
- **Evening Reflection** — User reflection input, then AI-generated response

### 4. Journey Tracking
- Protocols completed count
- Beliefs mapped (identified, transforming, transformed statuses)
- Daily streak counter
- Breakthrough log with before/after belief records

## Technical Architecture
- **Frontend**: React 19 SPA, Vite 6, react-markdown with rehype-sanitize
- **Backend**: Express 4, Node.js ESM
- **Database**: SQLite via better-sqlite3 (WAL mode), 6 tables
- **AI**: Z.AI GLm-5 via OpenAI-compatible streaming endpoint
- **Streaming**: Server-Sent Events (SSE) for all AI-generated content
- **Security**: CORS whitelist, CSP headers, rate limiting, input validation, XSS protection

## View Flow
Loading → Welcome (name) → Scanner (16 questions) → AI Analysis (streaming) → Dashboard → Protocol/Daily/Journey views

## Non-Goals
- Not a therapy replacement or medical tool
- No multi-user/team features
- No social/sharing features
- No mobile native app (web only)
- No freeform chat/conversation mode

## Success Criteria
- Users complete the scanner flow and receive personalized belief insights
- Protocol steps generate contextually relevant AI content using their specific beliefs
- Daily practices incorporate user-specific beliefs and progress
- Journey view shows meaningful progress tracking
- All AI content streams in real-time via SSE
- Security: no XSS, no prompt injection, rate limited, input validated

## Data Model
- **users**: id, name, onboarding_complete, initial_intention, profile_data
- **sessions**: id, user_id, session_type, protocol_id, summary
- **beliefs**: id, user_id, belief, belief_type, category, intensity, status
- **breakthroughs**: id, user_id, session_id, description, belief_before, belief_after
- **protocol_runs**: id, user_id, session_id, protocol_id, context_data
- **daily_log**: id, user_id, type, content
