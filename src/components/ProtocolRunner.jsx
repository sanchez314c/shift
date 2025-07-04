import React, { useState, useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeSanitize from 'rehype-sanitize'

export default function ProtocolRunner({ protocol, beliefs, userId, onStepAI, onComplete }) {
  const [stepIndex, setStepIndex] = useState(0)
  const [context, setContext] = useState({})
  const [inputValue, setInputValue] = useState('')
  const [scaleValue, setScaleValue] = useState(5)
  const [selectedEmotion, setSelectedEmotion] = useState('')
  const [selectedBelief, setSelectedBelief] = useState(null)
  const [aiText, setAiText] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiDone, setAiDone] = useState(false)
  const [structuredInputs, setStructuredInputs] = useState({})
  const contentRef = useRef(null)

  const step = protocol.steps[stepIndex]
  const progress = ((stepIndex + 1) / protocol.steps.length) * 100
  const isLastStep = stepIndex === protocol.steps.length - 1

  // Auto-trigger AI generation for ai_guided and guided_experience steps
  useEffect(() => {
    if (step && (step.type === 'ai_guided' || step.type === 'guided_experience') && step.ai_prompt) {
      generateAI()
    }
  }, [stepIndex])

  // Scroll to top of content on step change
  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [stepIndex])

  const generateAI = async () => {
    setAiLoading(true)
    setAiText('')
    setAiDone(false)
    try {
      await onStepAI(protocol.id, step.id, context, (text) => {
        setAiText(text)
      })
      setAiDone(true)
    } catch (err) {
      setAiText('Something went wrong. Take a breath and try again.')
      setAiDone(true)
    } finally {
      setAiLoading(false)
    }
  }

  const handleNext = async () => {
    const newContext = { ...context }

    // Capture current step data into context
    switch (step.type) {
      case 'belief_select':
        if (!selectedBelief) return
        newContext.belief = selectedBelief.belief
        newContext.beliefId = selectedBelief.id
        break
      case 'body_scan':
        newContext.body_location = inputValue || 'unspecified'
        newContext.intensity_before = scaleValue
        break
      case 'open_response':
        if (!inputValue.trim()) return
        newContext[step.id] = inputValue.trim()
        newContext.response = inputValue.trim() // Generic reference
        // Map specific fields
        if (step.id === 'origin') newContext.origin = inputValue.trim()
        if (step.id === 'new_belief') newContext.new_belief = inputValue.trim()
        if (step.id === 'one_thing') newContext.one_thing = inputValue.trim()
        if (step.id === 'current') newContext.current = inputValue.trim()
        if (step.id === 'future') newContext.future = inputValue.trim()
        if (step.id === 'new_response') newContext.new_response = inputValue.trim()
        break
      case 'structured_input':
        for (const [key, val] of Object.entries(structuredInputs)) {
          newContext[key] = val
        }
        // Validate all fields filled
        if (step.fields?.some(f => !structuredInputs[f.id]?.trim())) return
        break
      case 'scale':
        newContext[step.id] = scaleValue
        if (step.id === 'intensity') newContext.before = scaleValue
        if (step.id === 'test') newContext.after = scaleValue
        break
      case 'emotion_select':
        if (!selectedEmotion) return
        newContext[step.id] = selectedEmotion
        if (step.id === 'current_state') newContext.current_state = selectedEmotion
        if (step.id === 'desired_state') newContext.desired_state = selectedEmotion
        break
      case 'anchor_set':
        // Just acknowledging they've done it
        newContext.anchor_set = true
        break
      case 'ai_guided':
      case 'guided_experience':
        // AI already generated, just move on
        if (!aiDone) return
        break
    }

    // If step has an AI prompt and we need to generate a response BEFORE moving on
    if (step.ai_prompt && step.type === 'open_response' && !aiDone) {
      setContext(newContext)
      setAiLoading(true)
      setAiText('')
      try {
        await onStepAI(protocol.id, step.id, newContext, (text) => {
          setAiText(text)
        })
        setAiDone(true)
      } catch (err) {
        setAiText('Something went wrong.')
        setAiDone(true)
      } finally {
        setAiLoading(false)
      }
      return // Don't advance yet — show AI response first
    }

    // If we showed an AI response, now advance
    setContext(newContext)
    advanceStep(newContext)
  }

  const advanceStep = (ctx) => {
    setInputValue('')
    setScaleValue(5)
    setSelectedEmotion('')
    setSelectedBelief(null)
    setAiText('')
    setAiDone(false)
    setStructuredInputs({})

    if (isLastStep) {
      onComplete(ctx)
    } else {
      setStepIndex(stepIndex + 1)
    }
  }

  const handleContinueAfterAI = () => {
    advanceStep(context)
  }

  return (
    <div className="protocol-runner">
      <div className="protocol-runner-header">
        <div className="protocol-runner-info">
          <span className="protocol-runner-icon">{protocol.icon}</span>
          <span className="protocol-runner-name">{protocol.name}</span>
        </div>
        <div className="protocol-runner-progress">
          <div className="protocol-runner-progress-bar" style={{ width: progress + '%' }} />
        </div>
        <span className="protocol-runner-step">Step {stepIndex + 1} of {protocol.steps.length}</span>
      </div>

      <div className="protocol-runner-content" ref={contentRef}>
        <h2 className="protocol-step-title">{step.title}</h2>

        {step.instruction && (
          <p className="protocol-step-instruction">{step.instruction}</p>
        )}

        {/* AI-generated content */}
        {aiText && (
          <div className={`protocol-ai-content ${step.type === 'guided_experience' ? 'guided' : ''}`}>
            {step.type === 'guided_experience' && (
              <div className="guided-label">✦ Guided Experience</div>
            )}
            <ReactMarkdown rehypePlugins={[rehypeSanitize]}>{aiText}</ReactMarkdown>
          </div>
        )}

        {aiLoading && !aiText && (
          <div className="protocol-loading">
            <div className="typing-dot" />
            <div className="typing-dot" />
            <div className="typing-dot" />
          </div>
        )}

        {/* Input types */}
        <div className="protocol-input-area">
          {step.type === 'belief_select' && (
            <div className="belief-select-list">
              {beliefs?.filter(b => b.status !== 'transformed').map(b => (
                <button
                  key={b.id}
                  className={`belief-select-item ${selectedBelief?.id === b.id ? 'selected' : ''}`}
                  onClick={() => setSelectedBelief(b)}
                >
                  <span className="belief-select-text">"{b.belief}"</span>
                  {b.category && <span className="belief-select-cat">{b.category}</span>}
                </button>
              ))}
              {(!beliefs || beliefs.length === 0) && (
                <p className="protocol-empty">Complete the Belief Scanner first to identify beliefs to work with.</p>
              )}
            </div>
          )}

          {step.type === 'open_response' && !aiDone && (
            <textarea
              className="intention-textarea"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              placeholder="Take your time..."
              autoFocus
            />
          )}

          {step.type === 'body_scan' && (
            <div className="body-scan">
              <p className="body-scan-label">Where do you feel it most?</p>
              <input
                className="message-input"
                style={{ minHeight: 'auto', padding: '0.75rem 1rem' }}
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                placeholder="e.g., chest, stomach, throat..."
              />
              <p className="body-scan-label" style={{ marginTop: '1rem' }}>How strong does it feel?</p>
              <div className="scanner-scale">
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={scaleValue}
                  onChange={e => setScaleValue(parseInt(e.target.value))}
                  className="scale-slider"
                />
                <div className="scale-labels">
                  <span>Faint</span>
                  <span className="scale-value">{scaleValue}</span>
                  <span>Very strong</span>
                </div>
              </div>
            </div>
          )}

          {step.type === 'scale' && (
            <div className="scanner-scale">
              <input
                type="range"
                min={step.scale.min}
                max={step.scale.max}
                value={scaleValue}
                onChange={e => setScaleValue(parseInt(e.target.value))}
                className="scale-slider"
              />
              <div className="scale-labels">
                <span>{step.scale.minLabel}</span>
                <span className="scale-value">{scaleValue}</span>
                <span>{step.scale.maxLabel}</span>
              </div>
            </div>
          )}

          {step.type === 'emotion_select' && (
            <div className="emotion-grid">
              {step.options.map(em => (
                <button
                  key={em}
                  className={`emotion-chip ${selectedEmotion === em ? 'selected' : ''}`}
                  onClick={() => setSelectedEmotion(em)}
                >
                  {em}
                </button>
              ))}
            </div>
          )}

          {step.type === 'structured_input' && (
            <div className="structured-fields">
              {step.fields.map(field => (
                <div key={field.id} className="structured-field">
                  <label>{field.label}</label>
                  <textarea
                    className="intention-textarea"
                    style={{ minHeight: 80 }}
                    value={structuredInputs[field.id] || ''}
                    onChange={e => setStructuredInputs(prev => ({ ...prev, [field.id]: e.target.value }))}
                    placeholder={field.placeholder}
                  />
                </div>
              ))}
            </div>
          )}

          {step.type === 'anchor_set' && (
            <div className="anchor-instruction">
              <p>When you've chosen your anchor gesture, practice it now — press and hold while you recall the feeling of your new belief.</p>
              <p>Hold for 10 seconds. Breathe.</p>
            </div>
          )}
        </div>
      </div>

      <div className="protocol-runner-footer">
        {aiDone && (step.type === 'ai_guided' || step.type === 'guided_experience' || (step.type === 'open_response' && step.ai_prompt)) ? (
          <button className="begin-btn" onClick={handleContinueAfterAI} style={{ maxWidth: 320 }}>
            {isLastStep ? 'Complete Protocol' : 'Continue'}
          </button>
        ) : (
          <button
            className="begin-btn"
            onClick={handleNext}
            disabled={aiLoading}
            style={{ maxWidth: 320 }}
          >
            {aiLoading ? 'Generating...' : isLastStep ? 'Complete Protocol' : 'Continue'}
          </button>
        )}
      </div>
    </div>
  )
}
