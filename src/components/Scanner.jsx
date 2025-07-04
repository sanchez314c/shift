import React, { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeSanitize from 'rehype-sanitize'

export default function Scanner({ questions, categories, onComplete, onAnalyze }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [responses, setResponses] = useState([])
  const [currentAnswer, setCurrentAnswer] = useState('')
  const [scaleValue, setScaleValue] = useState(4)
  const [analyzing, setAnalyzing] = useState(false)
  const [analysisText, setAnalysisText] = useState('')
  const [analysisDone, setAnalysisDone] = useState(false)

  const q = questions[currentIndex]
  const progress = ((currentIndex) / questions.length) * 100
  const category = categories.find(c => c.id === q?.category)

  const handleNext = () => {
    let answer
    if (q.type === 'scale') {
      answer = scaleValue
    } else if (q.type === 'open') {
      answer = currentAnswer.trim()
      if (!answer) return
    } else {
      answer = currentAnswer
      if (!answer) return
    }

    const newResponses = [...responses, {
      questionIndex: currentIndex,
      category: q.category,
      type: q.type,
      answer,
    }]
    setResponses(newResponses)
    setCurrentAnswer('')
    setScaleValue(4)

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      // Scanner complete — analyze
      runAnalysis(newResponses)
    }
  }

  const runAnalysis = async (allResponses) => {
    setAnalyzing(true)
    try {
      await onAnalyze(allResponses, (text) => {
        setAnalysisText(text)
      })
      setAnalysisDone(true)
    } catch (err) {
      setAnalysisText('Analysis could not be completed. Please try again.')
      setAnalysisDone(true)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && q?.type === 'open') {
      e.preventDefault()
      handleNext()
    }
  }

  // Analyzing state
  if (analyzing) {
    return (
      <div className="scanner-container">
        <div className="scanner-analyzing">
          <div className="scanner-analyzing-icon">◎</div>
          <h2>{analysisDone ? 'Your Belief Map' : 'Analyzing your responses...'}</h2>
          {!analysisDone && <div className="scanner-pulse" />}

          {analysisText && (
            <div className="scanner-analysis-content">
              <ReactMarkdown rehypePlugins={[rehypeSanitize]}>{analysisText}</ReactMarkdown>
            </div>
          )}

          {analysisDone && (
            <button className="begin-btn" onClick={onComplete} style={{ maxWidth: 320, marginTop: '2rem' }}>
              Continue to Your Dashboard
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="scanner-container">
      <div className="scanner-progress">
        <div className="scanner-progress-bar" style={{ width: progress + '%' }} />
      </div>

      <div className="scanner-category-badge">
        <span className="scanner-category-icon">{category?.icon}</span>
        {category?.label}
      </div>

      <div className="scanner-question">
        <h2>{q.prompt}</h2>
      </div>

      <div className="scanner-input">
        {q.type === 'open' && (
          <textarea
            className="intention-textarea"
            value={currentAnswer}
            onChange={e => setCurrentAnswer(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Take your time..."
            autoFocus
          />
        )}

        {q.type === 'scale' && (
          <div className="scanner-scale">
            <input
              type="range"
              min={q.scale.min}
              max={q.scale.max}
              value={scaleValue}
              onChange={e => setScaleValue(parseInt(e.target.value))}
              className="scale-slider"
            />
            <div className="scale-labels">
              <span>{q.scale.minLabel}</span>
              <span className="scale-value">{scaleValue}</span>
              <span>{q.scale.maxLabel}</span>
            </div>
          </div>
        )}

        {q.type === 'choice' && (
          <div className="scanner-choices">
            {q.options.map((opt, i) => (
              <button
                key={i}
                className={`scanner-choice ${currentAnswer === opt ? 'selected' : ''}`}
                onClick={() => setCurrentAnswer(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        className="begin-btn"
        onClick={handleNext}
        disabled={q.type !== 'scale' && !currentAnswer}
        style={{ maxWidth: 320 }}
      >
        {currentIndex < questions.length - 1 ? 'Next' : 'Complete Assessment'}
      </button>

      <div className="scanner-counter">
        {currentIndex + 1} of {questions.length}
      </div>
    </div>
  )
}
