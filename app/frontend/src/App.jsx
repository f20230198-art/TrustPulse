import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './index.css'

// Components
import Sidebar from './components/Sidebar'
import AlertDetail from './components/AlertDetail'
import ResponseGenerator from './components/ResponseGenerator'
import AIChatbot from './components/AIChatbot'
import ErrorBoundary from './components/ErrorBoundary'
import Walkthrough from './components/Walkthrough'

// Pages
import CommandCenter from './pages/CommandCenter'
import AlertsHub from './pages/AlertsHub'
import CrisisMap from './pages/CrisisMap'
import Analytics from './pages/Analytics'
import WarRoom from './pages/WarRoom'
import Reports from './pages/Reports'

// Crisis Simulation
import { generateCrisisScenario, generateDashboardStats } from './utils/crisisSimulator'

const API_BASE = 'http://localhost:5000/api'

function App() {
  // State
  const [dashboardData, setDashboardData] = useState(null)
  const [alerts, setAlerts] = useState([])
  const [selectedAlert, setSelectedAlert] = useState(null)
  const [selectedResponse, setSelectedResponse] = useState(null)
  const [auditLogs, setAuditLogs] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [crisisMode, setCrisisMode] = useState(false)
  const [chatbotOpen, setChatbotOpen] = useState(false)
  const [chatbotAlert, setChatbotAlert] = useState(null)
  const [walkthroughOpen, setWalkthroughOpen] = useState(false)

  // Secret crisis trigger from logo click
  const triggerCrisis = () => {
    console.log('🚨 CRISIS SIMULATION TRIGGERED!')
    setCrisisMode(true)

    // Generate random crisis alerts
    const newAlerts = generateCrisisScenario(5 + Math.floor(Math.random() * 4))
    setAlerts(prev => [...newAlerts, ...prev])

    // Update dashboard with crisis data
    const crisisData = generateDashboardStats()
    setDashboardData(prev => ({
      ...prev,
      ...crisisData,
      crisis_active: true,
    }))

    // Show visual feedback
    document.body.classList.add('crisis-active')
    setTimeout(() => document.body.classList.remove('crisis-active'), 3000)
  }

  // Open AI Chatbot with specific alert
  const openAIChat = (alert) => {
    setChatbotAlert(alert)
    setChatbotOpen(true)
  }

  // Handle AI solution applied - marks alert as resolved/escalated so it disappears from lists
  const handleSolutionApplied = (result) => {
    console.log('Solution applied:', result)
    // Update the alert status to 'escalated' so it's filtered out of active alerts
    setAlerts(prev => prev.map(a =>
      a.id === result.alertId
        ? { ...a, status: 'escalated', ai_solution: result.solution }
        : a
    ))
  }

  // Fetch dashboard data
  const fetchDashboard = async () => {
    try {
      const response = await fetch(`${API_BASE}/dashboard`)
      const data = await response.json()
      setDashboardData(data)
    } catch (error) {
      console.error('Error fetching dashboard:', error)
    }
  }

  // Fetch alerts
  const fetchAlerts = async () => {
    try {
      const response = await fetch(`${API_BASE}/alerts`)
      const data = await response.json()
      setAlerts([...data.pending, ...data.verified, ...data.resolved])
    } catch (error) {
      console.error('Error fetching alerts:', error)
    }
  }

  // Fetch audit logs
  const fetchAuditLogs = async () => {
    try {
      const response = await fetch(`${API_BASE}/audit?limit=20`)
      const data = await response.json()
      setAuditLogs(data.logs)
    } catch (error) {
      console.error('Error fetching audit logs:', error)
    }
  }

  // Initial data fetch
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true)
      await Promise.all([fetchDashboard(), fetchAlerts(), fetchAuditLogs()])
      setIsLoading(false)
    }
    loadData()
  }, [])

  // Run simulation
  const runSimulation = async (scenario = 'large', platform = 'all') => {
    try {
      const response = await fetch(`${API_BASE}/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario,
          platform,
          sample_count: 400,
          clear_previous: true
        })
      })
      const data = await response.json()

      if (data.success) {
        await Promise.all([fetchAlerts(), fetchAuditLogs(), fetchDashboard()])
        // Update dashboard data with simulation results
        setDashboardData(prev => ({
          ...prev,
          dataset_info: data.dataset_info,
          overall_confidence: data.alerts?.[0]?.confidence || 0.85
        }))
      }
      return data
    } catch (error) {
      console.error('Error running simulation:', error)
    }
  }

  // Take action on alert
  const takeAlertAction = async (alertId, action, reason = '') => {
    try {
      const response = await fetch(`${API_BASE}/alerts/${alertId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, user: 'Demo User', reason })
      })
      const data = await response.json()

      if (data.success) {
        await fetchAlerts()
        await fetchAuditLogs()

        if (action === 'generate_response' && data.response_id) {
          const respResponse = await fetch(`${API_BASE}/responses/${data.response_id}`)
          const respData = await respResponse.json()
          setSelectedResponse(respData)
          setSelectedAlert(null)
        } else {
          setSelectedAlert(data.alert)
        }

        return data
      }
      return data
    } catch (error) {
      console.error('Error taking action:', error)
      throw error
    }
  }

  // Approve response
  const approveResponse = async (responseId, decision, reason = '') => {
    try {
      const response = await fetch(`${API_BASE}/responses/${responseId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, user: 'Demo User', reason })
      })
      const data = await response.json()

      if (data.success) {
        setSelectedResponse(data.response)
        await fetchAuditLogs()
      }
    } catch (error) {
      console.error('Error approving response:', error)
    }
  }

  const pendingAlertsCount = alerts.filter(a => a.status === 'pending').length

  if (isLoading) {
    return (
      <div className="app loading-screen">
        <div className="loading-content">
          <div className="loading-logo">🛡️</div>
          <h1>TrustPulse</h1>
          <p>Loading crisis intelligence system...</p>
          <div className="loading-bar">
            <div className="loading-progress"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <Router>
        <div className="app">
          <Sidebar
            alertCount={pendingAlertsCount}
            onTriggerCrisis={triggerCrisis}
            onStartWalkthrough={() => setWalkthroughOpen(true)}
          />

          <main className="main-content">
            <Routes>
              <Route
                path="/"
                element={
                  <CommandCenter
                    data={dashboardData}
                    alerts={alerts}
                    setAlerts={setAlerts}
                    setCrisisMode={setCrisisMode}
                    onSimulate={runSimulation}
                    onOpenAIChat={openAIChat}
                  />
                }
              />
              <Route
                path="/alerts"
                element={
                  <AlertsHub
                    alerts={alerts}
                    setAlerts={setAlerts}
                    onAlertClick={setSelectedAlert}
                    onAction={takeAlertAction}
                    onOpenAIChat={openAIChat}
                  />
                }
              />
              <Route
                path="/map"
                element={<CrisisMap alerts={alerts} setAlerts={setAlerts} crisisMode={crisisMode} />}
              />
              <Route
                path="/analytics"
                element={<Analytics data={dashboardData} alerts={alerts} />}
              />
              <Route
                path="/crisis"
                element={<WarRoom alerts={alerts} />}
              />
              <Route
                path="/reports"
                element={<Reports data={dashboardData} alerts={alerts} />}
              />
            </Routes>
          </main>

          {/* Alert Detail Modal */}
          {selectedAlert && (
            <AlertDetail
              alert={selectedAlert}
              onClose={() => setSelectedAlert(null)}
              onAction={takeAlertAction}
            />
          )}

          {/* Response Generator Modal */}
          {selectedResponse && (
            <ResponseGenerator
              response={selectedResponse}
              onClose={() => setSelectedResponse(null)}
              onApprove={approveResponse}
            />
          )}

          {/* AI Chatbot Panel */}
          <AIChatbot
            isOpen={chatbotOpen}
            onClose={() => setChatbotOpen(false)}
            alert={chatbotAlert}
            onApplySolution={handleSolutionApplied}
          />

          {/* Interactive Walkthrough */}
          <Walkthrough
            isOpen={walkthroughOpen}
            onClose={() => setWalkthroughOpen(false)}
            onOpenChatbot={() => {
              // Open chatbot with first alert for demo
              if (alerts.length > 0) {
                setChatbotAlert(alerts[0])
                setChatbotOpen(true)
              }
            }}
          />
        </div>
      </Router>
    </ErrorBoundary>
  )
}

export default App
