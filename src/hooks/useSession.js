import { useState, useCallback } from 'react'

const API = '/api'

// Helper: fetch JSON with proper error handling
async function fetchJSON(url, options = {}) {
  let res
  try {
    res = await fetch(url, options)
  } catch (networkErr) {
    throw new Error('Network error — check your connection.')
  }
  if (!res.ok) {
    let msg = 'Request failed (' + res.status + ')'
    try {
      const body = await res.json()
      if (body?.error) msg = body.error
    } catch {}
    throw new Error(msg)
  }
  return res.json()
}

// Helper: stream SSE response and accumulate text
async function streamResponse(url, body, onDelta) {
  let res
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch (networkErr) {
    throw new Error('Network error — check your connection.')
  }

  if (!res.ok) {
    let msg = 'Stream request failed (' + res.status + ')'
    try {
      const errBody = await res.json()
      if (errBody?.error) msg = errBody.error
    } catch {}
    throw new Error(msg)
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let fullText = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop()

    for (const line of lines) {
      if (!line.trim().startsWith('data:')) continue
      const data = line.trim().slice(5).trim()
      if (data === '[DONE]') continue

      try {
        const parsed = JSON.parse(data)
        if (parsed.type === 'delta') {
          fullText += parsed.text
          onDelta(fullText)
        } else if (parsed.type === 'error') {
          throw new Error(parsed.message || 'Stream error from server')
        }
      } catch (e) {
        // Re-throw real errors; ignore JSON parse noise from non-data lines
        if (e.message && !e.message.includes('JSON')) throw e
      }
    }
  }

  return fullText
}

export function useShift() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)

  const initUser = useCallback(async (existingId) => {
    const data = await fetchJSON(`${API}/user`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: existingId }),
    })
    setUser(data)
    return data
  }, [])

  const getUser = useCallback(async (userId) => {
    const data = await fetchJSON(`${API}/user/${userId}`)
    setUser(data)
    return data
  }, [])

  const updateUser = useCallback(async (userId, updates) => {
    return fetchJSON(`${API}/user/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    })
  }, [])

  // Scanner
  const getScannerQuestions = useCallback(async () => {
    return fetchJSON(`${API}/scanner/questions`)
  }, [])

  const submitScan = useCallback(async (userId, responses, onDelta) => {
    return streamResponse(`${API}/scanner/analyze`, { userId, responses }, onDelta)
  }, [])

  // Protocols
  const getProtocols = useCallback(async () => {
    return fetchJSON(`${API}/protocols`)
  }, [])

  const getProtocol = useCallback(async (id) => {
    return fetchJSON(`${API}/protocols/${id}`)
  }, [])

  const runProtocolStep = useCallback(async (userId, protocolId, stepId, context, onDelta) => {
    return streamResponse(`${API}/protocol/step`, { userId, protocolId, stepId, context }, onDelta)
  }, [])

  // Daily
  const generateDaily = useCallback(async (userId, type, reflection, onDelta) => {
    return streamResponse(`${API}/daily/generate`, { userId, type, reflection }, onDelta)
  }, [])

  // Journey
  const getJourney = useCallback(async (userId) => {
    return fetchJSON(`${API}/journey/${userId}`)
  }, [])

  const getBeliefs = useCallback(async (userId) => {
    return fetchJSON(`${API}/beliefs/${userId}`)
  }, [])

  return {
    user,
    loading,
    setLoading,
    initUser,
    getUser,
    updateUser,
    getScannerQuestions,
    submitScan,
    getProtocols,
    getProtocol,
    runProtocolStep,
    generateDaily,
    getJourney,
    getBeliefs,
  }
}
