# Installation

## Prerequisites

- Node.js 18+ (uses ESM modules)
- npm 9+
- A Z.AI API key (set as `ZAI_API_KEY` environment variable)

## Setup

```bash
git clone https://github.com/sanchez314c/shift.git
cd shift
npm install
```

## Environment

Create a `.env` file or export the variable:

```bash
export ZAI_API_KEY="your-zai-api-key-here"
# Optional: override the API base URL
# export ZAI_BASE_URL="https://api.z.ai/api/coding/paas/v4"
```

## Running

```bash
npm run dev
```

This starts both the Vite dev server (frontend) and Express server (port 5194) via `concurrently`.

## Verification

1. Open the URL shown by Vite (typically http://localhost:5193)
2. You should see the SHIFT loading screen with "Transform from within"
3. Click through the Welcome flow to verify AI connectivity
