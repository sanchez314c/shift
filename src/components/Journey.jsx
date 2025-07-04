import React from 'react'

export default function Journey({ journey }) {
  if (!journey) {
    return (
      <div className="journey-view">
        <div className="journey-empty">
          <p>Your journey is just beginning...</p>
        </div>
      </div>
    )
  }

  const { protocolsCompleted, dailyStreak, breakthroughs, beliefs, initialIntention } = journey

  return (
    <div className="journey-view">
      <div className="journey-header">
        <h2>Your Journey</h2>
        {initialIntention && (
          <p>Primary focus: <em>{initialIntention}</em></p>
        )}
      </div>

      <div className="journey-stats">
        <div className="journey-stat">
          <div className="value">{protocolsCompleted || 0}</div>
          <div className="label">Protocols Completed</div>
        </div>
        <div className="journey-stat">
          <div className="value">{beliefs?.length || 0}</div>
          <div className="label">Beliefs Mapped</div>
        </div>
        <div className="journey-stat">
          <div className="value">{dailyStreak || 0}</div>
          <div className="label">Day Streak</div>
        </div>
      </div>

      {beliefs?.length > 0 && (
        <div className="journey-section">
          <h3>Belief Map</h3>
          {beliefs.map((belief, i) => (
            <div key={i} className="belief-card">
              <div>
                <span className="belief-text">"{belief.belief}"</span>
                {belief.category && (
                  <span className="belief-category-tag">{belief.category.replace('_', ' ')}</span>
                )}
              </div>
              <span className={`belief-status ${belief.status}`}>
                {belief.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {breakthroughs?.length > 0 && (
        <div className="journey-section">
          <h3>Breakthroughs</h3>
          {breakthroughs.map((bt, i) => (
            <div key={i} className="breakthrough-card">
              <div className="description">{bt.description}</div>
              {(bt.before || bt.after) && (
                <div className="belief-shift">
                  {bt.before && <span className="belief-before">"{bt.before}"</span>}
                  {bt.before && bt.after && <span className="belief-arrow">→</span>}
                  {bt.after && <span className="belief-after">"{bt.after}"</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {(!breakthroughs?.length && !beliefs?.length) && (
        <div className="journey-empty">
          <p>Complete your first protocol to see your transformation map here.</p>
        </div>
      )}
    </div>
  )
}
