import React, { useEffect, useState } from 'react'

export default function Dashboard({ user, journey, beliefs, protocols, onStartProtocol, onViewJourney, onDailyPractice }) {
  const greeting = getGreeting()
  const activeBelief = beliefs?.find(b => b.status === 'transforming') || beliefs?.[0]

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>{greeting}</h1>
        <p className="dashboard-subtitle">
          {journey?.protocolsCompleted > 0
            ? `${journey.protocolsCompleted} protocol${journey.protocolsCompleted > 1 ? 's' : ''} completed · ${beliefs?.length || 0} beliefs mapped`
            : 'Your transformation tools are ready'
          }
        </p>
      </div>

      {/* Active Focus */}
      {activeBelief && (
        <div className="dashboard-focus">
          <div className="focus-label">Currently Working On</div>
          <div className="focus-belief">"{activeBelief.belief}"</div>
          <div className="focus-status">{activeBelief.status}</div>
        </div>
      )}

      {/* Daily Practice */}
      <div className="dashboard-section">
        <h3>Daily Practice</h3>
        <div className="dashboard-daily-grid">
          <button className="daily-card morning" onClick={() => onDailyPractice('morning')}>
            <span className="daily-icon">☀</span>
            <span className="daily-name">Morning Intention</span>
            <span className="daily-duration">5 min</span>
          </button>
          <button className="daily-card evening" onClick={() => onDailyPractice('evening')}>
            <span className="daily-icon">☽</span>
            <span className="daily-name">Evening Reflection</span>
            <span className="daily-duration">5 min</span>
          </button>
        </div>
      </div>

      {/* Protocols */}
      <div className="dashboard-section">
        <h3>Transformation Protocols</h3>
        <div className="protocol-grid">
          {protocols?.map(p => (
            <button key={p.id} className="protocol-card" onClick={() => onStartProtocol(p.id)}>
              <div className="protocol-card-header">
                <span className="protocol-icon">{p.icon}</span>
                <span className="protocol-duration">{p.duration}</span>
              </div>
              <h4>{p.name}</h4>
              <p>{p.description}</p>
              <div className="protocol-steps">{p.stepCount} steps</div>
            </button>
          ))}
        </div>
      </div>

      {/* Journey Button */}
      {journey && (journey.breakthroughs?.length > 0 || journey.protocolsCompleted > 0) && (
        <div className="dashboard-section">
          <button className="sidebar-journey-btn" onClick={onViewJourney} style={{ maxWidth: 280 }}>
            ✦ View Your Journey
          </button>
        </div>
      )}
    </div>
  )
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}
