import express from 'express'
import cors from 'cors'
import { store } from './session-store.js'
import { PRACTITIONER_SYSTEM_PROMPT } from './practitioner-prompt.js'
import { BELIEF_CATEGORIES, SCANNER_QUESTIONS, PROTOCOLS, DAILY_PRACTICES, DAILY_AI_PROMPTS } from './protocols.js'

const app = express()
const PORT = 5194

// ═══════════════════════════════════════════
// Security Headers
// ═══════════════════════════════════════════

app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-XSS-Protection', '1; mode=block')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  // CSP: allow same-origin for scripts, restrict everything else
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'"
  )
  next()
})

// ═══════════════════════════════════════════
// CORS — restricted to local dev origins only
// ═══════════════════════════════════════════

const ALLOWED_ORIGINS = [
  'http://localhost:5193',
  'http://127.0.0.1:5193',
]

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (same-origin, curl, etc.) and allowed origins
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  methods: ['GET', 'POST', 'PUT'],
  allowedHeaders: ['Content-Type'],
  credentials: false,
}))

app.use(express.json({ limit: '50kb' }))

// ═══════════════════════════════════════════
// Rate Limiting — simple in-memory per-IP
// ═══════════════════════════════════════════

const rateLimitStore = new Map()
const RATE_WINDOW_MS = 60 * 1000   // 1 minute window
const RATE_LIMIT_GENERAL = 60      // 60 requests/min for general routes
const RATE_LIMIT_AI = 10           // 10 AI-generation requests/min

function rateLimit(maxRequests) {
  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress || 'unknown'
    const key = ip + ':' + req.path
    const now = Date.now()
    const record = rateLimitStore.get(key)

    if (!record || now - record.windowStart > RATE_WINDOW_MS) {
      rateLimitStore.set(key, { count: 1, windowStart: now })
      return next()
    }

    if (record.count >= maxRequests) {
      return res.status(429).json({ error: 'Too many requests. Please slow down.' })
    }

    record.count++
    next()
  }
}

// Prune stale rate limit entries every 5 minutes
setInterval(() => {
  const now = Date.now()
  for (const [key, record] of rateLimitStore.entries()) {
    if (now - record.windowStart > RATE_WINDOW_MS * 2) {
      rateLimitStore.delete(key)
    }
  }
}, 5 * 60 * 1000)

// ═══════════════════════════════════════════
// Input Validation Helpers
// ═══════════════════════════════════════════

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const MAX_NAME_LEN = 100
const MAX_TEXT_LEN = 2000
const MAX_REFLECTION_LEN = 5000
const ALLOWED_DAILY_TYPES = new Set(['morning', 'evening'])
const ALLOWED_BELIEF_CATEGORIES = new Set([
  'self_worth', 'relationships', 'abundance', 'fear_safety', 'purpose', 'control'
])
const ALLOWED_ANSWER_TYPES = new Set(['scale', 'open', 'choice'])
const ALLOWED_PROTOCOL_IDS = new Set(PROTOCOLS.map(p => p.id))

function isValidUUID(val) {
  return typeof val === 'string' && UUID_RE.test(val)
}

function isValidName(val) {
  return val === null || val === undefined || (typeof val === 'string' && val.length <= MAX_NAME_LEN)
}

function sanitizeString(val, maxLen = MAX_TEXT_LEN) {
  if (typeof val !== 'string') return ''
  return val.slice(0, maxLen).trim()
}

// ═══════════════════════════════════════════
// Z.AI GLm-5 Configuration
// ═══════════════════════════════════════════

const ZAI_BASE_URL = process.env.ZAI_BASE_URL || 'https://api.z.ai/api/coding/paas/v4'
const ZAI_API_KEY = process.env.ZAI_API_KEY
const ZAI_MODEL = 'glm-5'
const AI_TIMEOUT_MS = 60000 // 60 second timeout on upstream AI calls

if (!ZAI_API_KEY) {
  console.error('  ✖ ZAI_API_KEY not found in environment.')
  process.exit(1)
}

console.log('\n  ✦ SHIFT server starting...')
console.log('  ✦ AI: Z.AI GLm-5 @ ' + ZAI_BASE_URL)
// Key presence confirmed — never log key material
console.log('  ✦ API key: configured\n')

// ═══════════════════════════════════════════
// AI Generation — powers all protocol steps
// ═══════════════════════════════════════════

async function generateAI(systemPrompt, userPrompt, stream = false) {
  const chatEndpoint = ZAI_BASE_URL + '/chat/completions'

  const body = {
    model: ZAI_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    max_tokens: 1500,
    temperature: 0.8,
    stream,
  }

  // Enforce upstream AI call timeout
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), AI_TIMEOUT_MS)

  let response
  try {
    response = await fetch(chatEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + ZAI_API_KEY,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
  } finally {
    clearTimeout(timeoutId)
  }

  if (!response.ok) {
    const errText = await response.text()
    throw new Error('Z.AI API error ' + response.status + ': ' + errText)
  }

  if (stream) {
    return response // Return raw response for streaming
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content || ''
}

// Stream an AI response via SSE
async function streamAI(res, systemPrompt, userPrompt) {
  const response = await generateAI(systemPrompt, userPrompt, true)
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let fullText = ''

  // Detect client disconnect to abort streaming early
  let clientGone = false
  res.on('close', () => { clientGone = true })

  try {
    while (true) {
      if (clientGone) break

      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop()

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || !trimmed.startsWith('data:')) continue
        const data = trimmed.slice(5).trim()
        if (data === '[DONE]') continue

        try {
          const parsed = JSON.parse(data)
          const delta = parsed.choices?.[0]?.delta?.content
          if (delta) {
            fullText += delta
            if (!clientGone) {
              res.write('data: ' + JSON.stringify({ type: 'delta', text: delta }) + '\n\n')
            }
          }
        } catch (e) {
          // Log unparseable SSE chunks rather than silently dropping them
          console.warn('SSE parse warning (non-fatal):', e.message, '| chunk:', data.slice(0, 80))
        }
      }
    }

    // Process any remaining buffer content
    if (!clientGone && buffer.trim() && buffer.trim().startsWith('data:')) {
      const data = buffer.trim().slice(5).trim()
      if (data !== '[DONE]') {
        try {
          const parsed = JSON.parse(data)
          const delta = parsed.choices?.[0]?.delta?.content
          if (delta) {
            fullText += delta
            res.write('data: ' + JSON.stringify({ type: 'delta', text: delta }) + '\n\n')
          }
        } catch (e) {
          console.warn('SSE trailing chunk parse warning:', e.message)
        }
      }
    }
  } finally {
    // Always release the reader
    reader.cancel().catch(() => {})
  }

  return fullText
}

// Fill template variables in AI prompts
// NOTE: values are injected into prompts sent to the AI, not rendered as HTML.
// The AI output is what reaches the user — XSS is handled at the render layer (react-markdown).
// Template values are capped at MAX_TEXT_LEN by sanitizeString() before reaching here.
function fillTemplate(template, vars) {
  let result = template
  for (const [key, value] of Object.entries(vars)) {
    result = result.replace(new RegExp('\\{' + key + '\\}', 'g'), value ?? '')
  }
  return result
}

// ═══════════════════════════════════════════
// ROUTES — Static Data
// ═══════════════════════════════════════════

app.get('/api/protocols', rateLimit(RATE_LIMIT_GENERAL), (req, res) => {
  res.json(PROTOCOLS.map(p => ({
    id: p.id,
    name: p.name,
    icon: p.icon,
    duration: p.duration,
    description: p.description,
    category: p.category,
    stepCount: p.steps.length,
  })))
})

app.get('/api/protocols/:id', rateLimit(RATE_LIMIT_GENERAL), (req, res) => {
  const id = sanitizeString(req.params.id, 64)
  if (!ALLOWED_PROTOCOL_IDS.has(id)) {
    return res.status(404).json({ error: 'Protocol not found' })
  }
  const protocol = PROTOCOLS.find(p => p.id === id)
  res.json(protocol)
})

app.get('/api/scanner/questions', rateLimit(RATE_LIMIT_GENERAL), (req, res) => {
  res.json({ categories: BELIEF_CATEGORIES, questions: SCANNER_QUESTIONS })
})

app.get('/api/daily', rateLimit(RATE_LIMIT_GENERAL), (req, res) => {
  res.json(DAILY_PRACTICES)
})

// ═══════════════════════════════════════════
// ROUTES — User
// ═══════════════════════════════════════════

app.post('/api/user', rateLimit(RATE_LIMIT_GENERAL), (req, res) => {
  const { userId, name } = req.body

  // Attempt to load existing user by UUID
  if (userId) {
    if (!isValidUUID(userId)) {
      return res.status(400).json({ error: 'Invalid userId format' })
    }
    const user = store.getUser(userId)
    if (user) return res.json(user)
  }

  // Validate name if provided
  const cleanName = name !== undefined ? sanitizeString(name, MAX_NAME_LEN) || null : null
  if (name !== undefined && name !== null && !isValidName(cleanName)) {
    return res.status(400).json({ error: 'Name too long' })
  }

  const user = store.createUser(cleanName)
  res.json(user)
})

app.get('/api/user/:userId', rateLimit(RATE_LIMIT_GENERAL), (req, res) => {
  if (!isValidUUID(req.params.userId)) {
    return res.status(400).json({ error: 'Invalid userId format' })
  }
  const user = store.getUser(req.params.userId)
  if (!user) return res.status(404).json({ error: 'User not found' })
  const journey = store.getJourneySummary(req.params.userId)
  res.json({ ...user, journey })
})

app.put('/api/user/:userId', rateLimit(RATE_LIMIT_GENERAL), (req, res) => {
  if (!isValidUUID(req.params.userId)) {
    return res.status(400).json({ error: 'Invalid userId format' })
  }
  const { name, onboarding_complete, initial_intention, profile_data } = req.body

  // Validate and sanitize allowed update fields
  const updates = {}
  if (name !== undefined) {
    updates.name = sanitizeString(name, MAX_NAME_LEN) || null
  }
  if (onboarding_complete !== undefined) {
    updates.onboarding_complete = onboarding_complete ? 1 : 0
  }
  if (initial_intention !== undefined) {
    updates.initial_intention = sanitizeString(initial_intention, MAX_TEXT_LEN)
  }
  if (profile_data !== undefined) {
    // Must be an object
    updates.profile_data = typeof profile_data === 'object' && profile_data !== null ? profile_data : {}
  }

  const user = store.updateUser(req.params.userId, updates)
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.json(user)
})

// ═══════════════════════════════════════════
// ROUTES — Scanner (Belief Assessment)
// ═══════════════════════════════════════════

app.post('/api/scanner/analyze', rateLimit(RATE_LIMIT_AI), async (req, res) => {
  const { userId, responses } = req.body

  if (!userId || !isValidUUID(userId)) {
    return res.status(400).json({ error: 'Valid userId is required' })
  }
  if (!Array.isArray(responses) || responses.length === 0 || responses.length > 50) {
    return res.status(400).json({ error: 'responses must be a non-empty array of up to 50 items' })
  }

  // Validate each response object
  for (const r of responses) {
    if (typeof r !== 'object' || r === null) {
      return res.status(400).json({ error: 'Each response must be an object' })
    }
    if (typeof r.questionIndex !== 'number') {
      return res.status(400).json({ error: 'questionIndex must be a number' })
    }
    if (!ALLOWED_BELIEF_CATEGORIES.has(r.category)) {
      return res.status(400).json({ error: 'Invalid response category: ' + r.category })
    }
    if (!ALLOWED_ANSWER_TYPES.has(r.type)) {
      return res.status(400).json({ error: 'Invalid response type: ' + r.type })
    }
    // Sanitize answer value
    if (r.type === 'scale') {
      const n = Number(r.answer)
      if (!Number.isInteger(n) || n < 1 || n > 10) {
        return res.status(400).json({ error: 'Scale answer must be integer 1-10' })
      }
    } else {
      if (typeof r.answer !== 'string' || r.answer.length > MAX_TEXT_LEN) {
        return res.status(400).json({ error: 'Text answer must be a string under 2000 chars' })
      }
    }
  }

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')

  try {
    // Build analysis prompt from validated responses
    let analysisInput = 'Here are the user\'s assessment responses across life categories:\n\n'

    for (const r of responses) {
      const cat = BELIEF_CATEGORIES.find(c => c.id === r.category)
      analysisInput += '**' + (cat?.label || r.category) + '**: '
      if (r.type === 'scale') {
        analysisInput += r.answer + '/7\n'
      } else {
        // Sanitize text answers before inserting into prompt
        analysisInput += '"' + sanitizeString(String(r.answer), MAX_TEXT_LEN) + '"\n'
      }
    }

    const systemPrompt = `You are an expert in NLP and hypnotherapy analysis. You are analyzing a user's belief assessment to identify their core limiting beliefs and patterns.

IMPORTANT: Never use therapy jargon, never mention NLP, never mention hypnotherapy. Speak like a wise, warm human who sees patterns others miss.

Your analysis must be structured as JSON with this exact format:
{
  "summary": "2-3 sentence overall insight about this person — what you see beneath the surface",
  "beliefs": [
    {
      "belief": "The limiting belief stated clearly (e.g., 'I am not enough as I am')",
      "category": "self_worth|relationships|abundance|fear_safety|purpose|control",
      "intensity": 1-10,
      "evidence": "Which specific response(s) revealed this"
    }
  ],
  "primary_focus": "The single most impactful area to work on first",
  "strengths": ["1-2 areas where they show existing resilience or awareness"]
}

Identify 2-4 core limiting beliefs. Be specific, not generic. Base every belief on their actual responses.`

    const fullText = await streamAI(res, systemPrompt, analysisInput)

    // Try to parse and store beliefs
    try {
      const jsonMatch = fullText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const analysis = JSON.parse(jsonMatch[0])

        if (Array.isArray(analysis.beliefs)) {
          for (const b of analysis.beliefs) {
            const belief = sanitizeString(String(b.belief || ''), MAX_TEXT_LEN)
            const category = ALLOWED_BELIEF_CATEGORIES.has(b.category) ? b.category : null
            const intensity = Number.isInteger(b.intensity) && b.intensity >= 1 && b.intensity <= 10
              ? b.intensity : 5
            if (belief) {
              store.addBelief(userId, belief, 'limiting', category, intensity)
            }
          }
        }

        store.updateUser(userId, {
          onboarding_complete: 1,
          initial_intention: sanitizeString(String(analysis.primary_focus || ''), MAX_TEXT_LEN),
          profile_data: { analysis, scanCompleted: new Date().toISOString() }
        })
      }
    } catch (parseErr) {
      console.error('Analysis parse error (non-fatal):', parseErr.message)
    }

    res.write('data: ' + JSON.stringify({ type: 'done' }) + '\n\n')
    res.end()
  } catch (error) {
    console.error('Scanner analysis error:', error.message)
    if (!res.writableEnded) {
      res.write('data: ' + JSON.stringify({ type: 'error', message: 'Analysis failed. Please try again.' }) + '\n\n')
      res.end()
    }
  }
})

// ═══════════════════════════════════════════
// ROUTES — Protocol Execution
// ═══════════════════════════════════════════

app.post('/api/protocol/step', rateLimit(RATE_LIMIT_AI), async (req, res) => {
  const { userId, protocolId, stepId, context } = req.body

  if (!userId || !isValidUUID(userId)) {
    return res.status(400).json({ error: 'Valid userId is required' })
  }
  if (!protocolId || typeof protocolId !== 'string') {
    return res.status(400).json({ error: 'protocolId is required' })
  }
  if (!stepId || typeof stepId !== 'string') {
    return res.status(400).json({ error: 'stepId is required' })
  }

  const cleanProtocolId = sanitizeString(protocolId, 64)
  if (!ALLOWED_PROTOCOL_IDS.has(cleanProtocolId)) {
    return res.status(404).json({ error: 'Protocol not found' })
  }

  const protocol = PROTOCOLS.find(p => p.id === cleanProtocolId)
  const cleanStepId = sanitizeString(stepId, 64)
  const step = protocol.steps.find(s => s.id === cleanStepId)
  if (!step || !step.ai_prompt) {
    return res.status(400).json({ error: 'Step has no AI generation' })
  }

  // Sanitize all context values to prevent prompt injection via oversized inputs
  const safeContext = {}
  if (context && typeof context === 'object') {
    for (const [key, val] of Object.entries(context)) {
      if (typeof val === 'string') {
        safeContext[key] = sanitizeString(val, MAX_TEXT_LEN)
      } else if (typeof val === 'number' || typeof val === 'boolean') {
        safeContext[key] = val
      }
      // Drop nested objects/arrays from context
    }
  }

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')

  try {
    const userPrompt = fillTemplate(step.ai_prompt, safeContext)
    const fullText = await streamAI(res, PRACTITIONER_SYSTEM_PROMPT, userPrompt)

    // Record completion if this is the final step
    if (step.id === 'complete' && safeContext) {
      const sessionId = safeContext.sessionId
      if (sessionId && isValidUUID(String(sessionId)) && safeContext.belief && safeContext.new_belief) {
        store.addBreakthrough(
          userId,
          sessionId,
          cleanProtocolId + ': ' + safeContext.belief + ' → ' + safeContext.new_belief,
          safeContext.belief,
          safeContext.new_belief
        )
      }
      if (safeContext.belief) {
        const beliefs = store.getUserBeliefs(userId)
        const match = beliefs.find(b => b.belief === safeContext.belief)
        if (match) store.transformBelief(match.id, 'transforming')
      }
    }

    if (!res.writableEnded) {
      res.write('data: ' + JSON.stringify({ type: 'done' }) + '\n\n')
      res.end()
    }
  } catch (error) {
    console.error('Protocol step error:', error.message)
    if (!res.writableEnded) {
      res.write('data: ' + JSON.stringify({ type: 'error', message: 'Something went wrong.' }) + '\n\n')
      res.end()
    }
  }
})

// ═══════════════════════════════════════════
// ROUTES — Daily Practice
// ═══════════════════════════════════════════

app.post('/api/daily/generate', rateLimit(RATE_LIMIT_AI), async (req, res) => {
  const { userId, type, reflection } = req.body

  if (!userId || !isValidUUID(userId)) {
    return res.status(400).json({ error: 'Valid userId is required' })
  }
  if (!type || !ALLOWED_DAILY_TYPES.has(type)) {
    return res.status(400).json({ error: 'type must be "morning" or "evening"' })
  }

  const cleanReflection = reflection ? sanitizeString(String(reflection), MAX_REFLECTION_LEN) : ''

  const user = store.getUser(userId)
  if (!user) return res.status(404).json({ error: 'User not found' })

  const beliefs = store.getUserBeliefs(userId)
  const activeBelief = beliefs.find(b => b.status === 'transforming') || beliefs[0]

  const template = DAILY_AI_PROMPTS[type]
  if (!template) return res.status(400).json({ error: 'Invalid practice type' })

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')

  try {
    const vars = {
      focus: sanitizeString(user.initial_intention || 'personal transformation', MAX_TEXT_LEN),
      new_belief: sanitizeString(activeBelief?.belief || 'I am becoming who I truly am', MAX_TEXT_LEN),
      reflection: cleanReflection,
    }
    const userPrompt = fillTemplate(template, vars)
    await streamAI(res, PRACTITIONER_SYSTEM_PROMPT, userPrompt)

    if (!res.writableEnded) {
      res.write('data: ' + JSON.stringify({ type: 'done' }) + '\n\n')
      res.end()
    }
  } catch (error) {
    console.error('Daily practice error:', error.message)
    if (!res.writableEnded) {
      res.write('data: ' + JSON.stringify({ type: 'error', message: 'Generation failed.' }) + '\n\n')
      res.end()
    }
  }
})

// ═══════════════════════════════════════════
// ROUTES — Journey / Progress
// ═══════════════════════════════════════════

app.get('/api/journey/:userId', rateLimit(RATE_LIMIT_GENERAL), (req, res) => {
  if (!isValidUUID(req.params.userId)) {
    return res.status(400).json({ error: 'Invalid userId format' })
  }
  const journey = store.getJourneySummary(req.params.userId)
  res.json(journey)
})

app.get('/api/beliefs/:userId', rateLimit(RATE_LIMIT_GENERAL), (req, res) => {
  if (!isValidUUID(req.params.userId)) {
    return res.status(400).json({ error: 'Invalid userId format' })
  }
  const beliefs = store.getUserBeliefs(req.params.userId)
  res.json(beliefs)
})

// ═══════════════════════════════════════════

app.listen(PORT, () => {
  console.log('  ✦ SHIFT server running on port ' + PORT + '\n')
})
