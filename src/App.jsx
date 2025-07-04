import React, { useState, useEffect, useCallback } from 'react'
import AmbientBackground from './components/AmbientBackground.jsx'
import Welcome from './components/Welcome.jsx'
import Scanner from './components/Scanner.jsx'
import Dashboard from './components/Dashboard.jsx'
import ProtocolRunner from './components/ProtocolRunner.jsx'
import DailyPractice from './components/DailyPractice.jsx'
import Journey from './components/Journey.jsx'
import { useShift } from './hooks/useSession.js'

const USER_KEY = 'shift_user_id'

export default function App() {
  // Views: loading, welcome, scanner, dashboard, protocol, daily, journey
  const [view, setView] = useState('loading')
  const [scannerData, setScannerData] = useState(null)
  const [protocols, setProtocols] = useState([])
  const [activeProtocol, setActiveProtocol] = useState(null)
  const [beliefs, setBeliefs] = useState([])
  const [journey, setJourney] = useState(null)
  const [dailyType, setDailyType] = useState(null)

  const api = useShift()

  // Initialize
  useEffect(() => {
    const init = async () => {
      try {
        const existingId = localStorage.getItem(USER_KEY)
        const userData = await api.initUser(existingId || undefined)
        localStorage.setItem(USER_KEY, userData.id)

        if (userData.onboarding_complete) {
          await loadDashboard(userData.id)
        } else {
          setView('welcome')
        }
      } catch (err) {
        console.error('Initialization error:', err.message)
        // Fall through to welcome — user can retry from there
        setView('welcome')
      }
    }
    init()
  }, [])

  const loadDashboard = async (userId) => {
    const [protos, userBeliefs, journeyData] = await Promise.all([
      api.getProtocols(),
      api.getBeliefs(userId),
      api.getJourney(userId),
    ])
    setProtocols(protos)
    setBeliefs(userBeliefs)
    setJourney(journeyData)
    setView('dashboard')
  }

  // Welcome → Scanner
  const handleWelcomeComplete = async (name) => {
    if (name) {
      await api.updateUser(api.user.id, { name })
    }
    // Load scanner questions
    const data = await api.getScannerQuestions()
    setScannerData(data)
    setView('scanner')
  }

  // Scanner analyze
  const handleScanAnalyze = async (responses, onDelta) => {
    return api.submitScan(api.user.id, responses, onDelta)
  }

  // Scanner complete → Dashboard
  const handleScanComplete = async () => {
    await loadDashboard(api.user.id)
  }

  // Start a protocol
  const handleStartProtocol = async (protocolId) => {
    const proto = await api.getProtocol(protocolId)
    setActiveProtocol(proto)
    setView('protocol')
  }

  // Protocol step AI
  const handleProtocolStepAI = async (protocolId, stepId, context, onDelta) => {
    return api.runProtocolStep(api.user.id, protocolId, stepId, context, onDelta)
  }

  // Protocol complete
  const handleProtocolComplete = async (context) => {
    setActiveProtocol(null)
    await loadDashboard(api.user.id)
  }

  // Daily practice
  const handleDailyPractice = (type) => {
    setDailyType(type)
    setView('daily')
  }

  const handleDailyGenerate = async (type, reflection, onDelta) => {
    return api.generateDaily(api.user.id, type, reflection, onDelta)
  }

  // Journey
  const handleViewJourney = async () => {
    const j = await api.getJourney(api.user.id)
    setJourney(j)
    setView('journey')
  }

  // Back to dashboard
  const handleBack = () => {
    loadDashboard(api.user.id)
  }

  // Loading
  if (view === 'loading') {
    return (
      <>
        <AmbientBackground />
        <div className="app-container">
          <div className="welcome-screen">
            <h1 className="welcome-logo">SHIFT</h1>
            <p className="welcome-tagline">Transform from within</p>
          </div>
        </div>
      </>
    )
  }

  // Welcome
  if (view === 'welcome') {
    return (
      <>
        <AmbientBackground />
        <div className="app-container">
          <Welcome onBegin={handleWelcomeComplete} />
        </div>
      </>
    )
  }

  // Scanner
  if (view === 'scanner' && scannerData) {
    return (
      <>
        <AmbientBackground />
        <div className="app-container">
          <Scanner
            questions={scannerData.questions}
            categories={scannerData.categories}
            onAnalyze={handleScanAnalyze}
            onComplete={handleScanComplete}
          />
        </div>
      </>
    )
  }

  // Protocol
  if (view === 'protocol' && activeProtocol) {
    return (
      <>
        <AmbientBackground />
        <div className="app-container">
          <ProtocolRunner
            protocol={activeProtocol}
            beliefs={beliefs}
            userId={api.user?.id}
            onStepAI={handleProtocolStepAI}
            onComplete={handleProtocolComplete}
          />
        </div>
      </>
    )
  }

  // Daily Practice
  if (view === 'daily' && dailyType) {
    return (
      <>
        <AmbientBackground />
        <div className="app-container">
          <DailyPractice
            type={dailyType}
            userId={api.user?.id}
            onGenerate={handleDailyGenerate}
            onBack={handleBack}
          />
        </div>
      </>
    )
  }

  // Journey
  if (view === 'journey') {
    return (
      <>
        <AmbientBackground />
        <div className="app-container">
          <div style={{ padding: '1.5rem' }}>
            <button className="back-btn" onClick={handleBack}>← Back to Dashboard</button>
          </div>
          <Journey journey={journey} />
        </div>
      </>
    )
  }

  // Dashboard (default)
  return (
    <>
      <AmbientBackground />
      <div className="app-container">
        <Dashboard
          user={api.user}
          journey={journey}
          beliefs={beliefs}
          protocols={protocols}
          onStartProtocol={handleStartProtocol}
          onViewJourney={handleViewJourney}
          onDailyPractice={handleDailyPractice}
        />
      </div>
    </>
  )
}
