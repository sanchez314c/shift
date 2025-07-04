import React, { useState } from 'react'

export default function Welcome({ onBegin }) {
  const [name, setName] = useState('')

  const handleSubmit = () => {
    onBegin(name.trim() || null)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="welcome-screen">
      <h1 className="welcome-logo">SHIFT</h1>
      <p className="welcome-tagline">Transform from within</p>

      <div className="welcome-card">
        <h2>Welcome</h2>
        <p>
          SHIFT is a personal transformation tool that uses structured protocols
          to help you identify and reprogram the beliefs, patterns, and stories
          that shape your reality.
        </p>
        <p style={{ marginBottom: '1.5rem' }}>
          You'll start with a brief assessment — a series of questions designed
          to map your inner landscape. From there, the app will guide you through
          specific transformation protocols tailored to what surfaces.
        </p>

        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
          What should we call you?
        </p>
        <input
          className="message-input"
          style={{ minHeight: 'auto', padding: '0.75rem 1rem', borderRadius: '12px', marginBottom: 0 }}
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Your first name (optional)"
          autoFocus
        />

        <button className="begin-btn" onClick={handleSubmit}>
          Begin Assessment
        </button>
      </div>
    </div>
  )
}
