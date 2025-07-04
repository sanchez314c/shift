import React, { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeSanitize from 'rehype-sanitize'

export default function DailyPractice({ type, userId, onGenerate, onBack }) {
  const isMorning = type === 'morning'
  const [reflection, setReflection] = useState('')
  const [aiText, setAiText] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [phase, setPhase] = useState(isMorning ? 'generate' : 'input')
  // Morning: generate immediately. Evening: ask for reflection first.

  useEffect(() => {
    if (isMorning) {
      generate()
    }
  }, [])

  const generate = async (ref) => {
    setLoading(true)
    setPhase('generate')
    try {
      await onGenerate(type, ref || reflection, (text) => {
        setAiText(text)
      })
      setDone(true)
    } catch (err) {
      setAiText('Could not generate your practice right now.')
      setDone(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="daily-practice-view">
      <button className="back-btn" onClick={onBack}>← Back</button>

      <div className="daily-practice-header">
        <span className="daily-practice-icon">{isMorning ? '☀' : '☽'}</span>
        <h2>{isMorning ? 'Morning Intention' : 'Evening Reflection'}</h2>
      </div>

      {phase === 'input' && !isMorning && (
        <div className="daily-practice-input">
          <p>Take a moment to reflect on your day. What did you notice? Did anything feel different? Even small observations matter.</p>
          <textarea
            className="intention-textarea"
            value={reflection}
            onChange={e => setReflection(e.target.value)}
            placeholder="Today I noticed..."
            autoFocus
          />
          <button
            className="begin-btn"
            style={{ maxWidth: 280, marginTop: '1rem' }}
            onClick={() => generate(reflection)}
            disabled={!reflection.trim()}
          >
            Reflect
          </button>
        </div>
      )}

      {loading && !aiText && (
        <div className="protocol-loading" style={{ padding: '3rem 0' }}>
          <div className="typing-dot" />
          <div className="typing-dot" />
          <div className="typing-dot" />
        </div>
      )}

      {aiText && (
        <div className="daily-practice-content">
          <ReactMarkdown rehypePlugins={[rehypeSanitize]}>{aiText}</ReactMarkdown>
        </div>
      )}

      {done && (
        <button className="begin-btn" onClick={onBack} style={{ maxWidth: 280, marginTop: '2rem' }}>
          Return to Dashboard
        </button>
      )}
    </div>
  )
}
