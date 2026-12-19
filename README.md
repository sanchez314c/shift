> **IN PROGRESS. USE AT YOUR OWN RISK.**
> This project is unfinished and changes without notice.

# SHIFT — Transform From Within

SHIFT is an AI-powered personal transformation tool built on structured NLP and hypnotherapy protocols. Users go through a 16-question Belief Scanner that maps limiting beliefs across 6 life categories, then work through protocol-driven transformation sessions guided in real time by an AI practitioner powered by Z.AI GLm-5.

This is not a chatbot. The AI never speaks freely — it generates personalized content within fixed protocol steps. Users experience transformation without ever encountering therapy jargon.

## What It Does

1. **Belief Scanner** — 16 questions across Self-Worth, Relationships, Abundance, Fear & Safety, Purpose, and Control & Power. Open-ended, scale (1–7), and multiple-choice question types designed with clean language and embedded presuppositions to surface limiting beliefs without direct interrogation.

2. **AI Analysis** — Scanner responses are sent to GLm-5, which returns a structured JSON belief map: 2–4 core limiting beliefs with intensity ratings (1–10), category classification, and a primary focus recommendation.

3. **Transformation Protocols** — Four structured protocols the user works through step-by-step:
   - **Belief Rewrite** (8 steps, 15–20 min) — Surface → Feel → Trace origin → Reframe → Choose new belief → Guided installation → Anchor → Integration
   - **Pattern Interrupt** (6 steps, 10–12 min) — Name pattern → Rate intensity → Scramble visualization → Install new response → Re-test → Integration
   - **Identity Shift** (6 steps, 20–25 min) — Current self → Future self → Gap insight → Guided future-self visualization → One action → Anchor
   - **Quick State Change** (4 steps, 3–5 min) — Select current emotion → Select desired state → Guided shift → Check-in

4. **Daily Practice** — AI-generated Morning Intention and Evening Reflection personalized to the user's active belief focus.

5. **Journey Tracking** — Protocols completed, beliefs mapped, day streak, and breakthrough log with before/after belief records.

## Quick Start

```bash
git clone https://github.com/sanchez314c/shift.git
cd shift
cp .env.example .env   # add ZAI_API_KEY
npm install
./run-source-linux.sh
```

Open http://localhost:5193 in your browser.

## Tech Stack

- **Frontend**: React 19, Vite 6, react-markdown
- **Backend**: Express 4, Node.js (ESM)
- **Database**: SQLite via better-sqlite3 (WAL mode)
- **AI**: Z.AI GLm-5 via OpenAI-compatible streaming endpoint
- **Streaming**: Server-Sent Events (SSE) for all AI content

## Project Structure

```
shift/
├── server/
│   ├── index.js              # Express API server (port 5194)
│   ├── protocols.js          # All protocol definitions, scanner questions, AI prompts
│   ├── session-store.js      # SQLite database layer (better-sqlite3)
│   └── practitioner-prompt.js # AI system prompt and practitioner persona
├── src/
│   ├── App.jsx               # Root component, view state machine
│   ├── main.jsx              # React entry point
│   ├── index.css             # All styles
│   ├── hooks/
│   │   └── useSession.js     # API client hook (useShift)
│   └── components/
│       ├── AmbientBackground.jsx
│       ├── Welcome.jsx
│       ├── Scanner.jsx
│       ├── Dashboard.jsx
│       ├── ProtocolRunner.jsx
│       ├── DailyPractice.jsx
│       └── Journey.jsx
├── data/
│   └── shift.db              # SQLite database (auto-created)
├── vite.config.js            # Vite config, proxy /api → port 5194
└── run-source-linux.sh       # Dev startup script
```

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `ZAI_API_KEY` | Yes | Z.AI API key for GLm-5 access |
| `ZAI_BASE_URL` | No | Defaults to `https://api.z.ai/api/coding/paas/v4` |

## License

MIT License — Copyright (c) 2026 Jason Paul Michaels

See [docs/INSTALLATION.md](docs/INSTALLATION.md) for full setup and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for system design.
