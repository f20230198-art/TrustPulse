import { useState } from 'react'
import { Link } from 'react-router-dom'
import LiveFeed from '../components/LiveFeed'
import StatsCard from '../components/StatsCard'
import NotificationBell from '../components/NotificationBell'
import CustomerRadar from '../components/CustomerRadar'
import { generateCrisisScenario, generateDashboardStats } from '../utils/crisisSimulator'

// Crisis type specific generators
const generateATMCrisis = () => {
    const now = new Date()
    const locations = [
        { name: 'Dubai Mall', city: 'Dubai', coords: [25.1972, 55.2796] },
        { name: 'JLT Cluster', city: 'Dubai', coords: [25.0657, 55.1403] },
        { name: 'Marina Walk', city: 'Dubai', coords: [25.0760, 55.1380] },
    ]
    return [
        {
            id: `ATM-${Date.now()}-001`,
            type: 'PULSE_ALERT',
            status: 'pending',
            confidence: 0.92,
            timestamp: now.toISOString(),
            platform: 'Twitter',
            issue_details: {
                type: 'ATM Network Failure',
                icon: '🏧',
                description: 'Multiple ATMs across Dubai reporting cash dispensing failures',
                location: `${locations[0].name}, ${locations[0].city}`,
                coordinates: locations[0].coords,
            },
            impact: {
                affected_customers: { current: 45, potential: 200 },
                severity_level: 'critical',
            },
            source_posts: [
                { id: 1, text: 'ATM at Dubai Mall just ate my card and gave no cash! @Mashreq help!', platform: 'Twitter', user: '@angry_customer_1', sentiment: 'negative' },
                { id: 2, text: 'Is anyone else having ATM issues? Third machine I tried today 🤦', platform: 'Twitter', user: '@dubai_resident', sentiment: 'negative' },
            ]
        },
        {
            id: `ATM-${Date.now()}-002`,
            type: 'PULSE_ALERT',
            status: 'pending',
            confidence: 0.85,
            timestamp: new Date(now - 60000).toISOString(),
            platform: 'Facebook',
            issue_details: {
                type: 'ATM Malfunction',
                icon: '🏧',
                description: 'ATM displaying error codes after card insertion',
                location: `${locations[1].name}, ${locations[1].city}`,
                coordinates: locations[1].coords,
            },
            impact: {
                affected_customers: { current: 20, potential: 100 },
                severity_level: 'high',
            },
            source_posts: [
                { id: 3, text: 'JLT ATM broken again. This is the 3rd time this week!', platform: 'Facebook', user: 'John D.', sentiment: 'negative' },
            ]
        },
    ]
}

const generateScamCrisis = () => {
    const now = new Date()
    return [
        {
            id: `SCAM-${Date.now()}-001`,
            type: 'SCAM_ALERT',
            status: 'pending',
            confidence: 0.95,
            timestamp: now.toISOString(),
            platform: 'WhatsApp',
            scam_details: {
                type: 'Phishing Campaign',
                icon: '🎣',
                description: 'Active SMS phishing campaign impersonating Mashreq Bank',
                targeted_customers: 500,
            },
            impact: {
                affected_customers: { current: 12, potential: 500 },
                severity_level: 'critical',
            },
            damage_assessment: {
                current_victims: 12,
                financial_exposure: 150000,
            },
            source_posts: [
                { id: 1, text: 'WARNING! Received fake SMS from "Mashreq" asking for OTP. DO NOT reply!', platform: 'WhatsApp', user: 'Community Alert', sentiment: 'negative' },
                { id: 2, text: 'My friend just lost 5000 AED to a fake Mashreq call. Be careful everyone!', platform: 'Facebook', user: 'Sarah K.', sentiment: 'negative' },
            ]
        },
        {
            id: `SCAM-${Date.now()}-002`,
            type: 'SCAM_ALERT',
            status: 'pending',
            confidence: 0.88,
            timestamp: new Date(now - 120000).toISOString(),
            platform: 'Instagram',
            scam_details: {
                type: 'Fake Support Call',
                icon: '📞',
                description: 'Fraudulent calls claiming to be from Mashreq IT support',
                targeted_customers: 200,
            },
            impact: {
                affected_customers: { current: 5, potential: 200 },
                severity_level: 'high',
            },
            damage_assessment: {
                current_victims: 5,
                financial_exposure: 50000,
            },
            source_posts: [
                { id: 3, text: 'Got a call from someone pretending to be Mashreq support. Asked for my password!', platform: 'Instagram', user: '@alert_user', sentiment: 'negative' },
            ]
        },
    ]
}

function CommandCenter({ data, alerts, onSimulate, onOpenAIChat, setAlerts, setCrisisMode }) {
    const [isSimulating, setIsSimulating] = useState(false)
    const [notification, setNotification] = useState(null)

    // Show notification
    const showNotification = (message, type = 'info') => {
        setNotification({ message, type })
        setTimeout(() => setNotification(null), 4000)
    }

    // Direct crisis simulation (frontend only, no backend needed)
    const simulateCrisis = (type) => {
        setIsSimulating(true)
        showNotification(`🚨 Simulating ${type} crisis...`, 'warning')

        setTimeout(() => {
            let newAlerts = []

            if (type === 'atm') {
                newAlerts = generateATMCrisis()
                showNotification('🏧 ATM Crisis detected! Check Alerts Hub.', 'error')
            } else if (type === 'scam') {
                newAlerts = generateScamCrisis()
                showNotification('🛡️ Scam Campaign detected! Check Alerts Hub.', 'error')
            } else if (type === 'both') {
                newAlerts = [...generateATMCrisis(), ...generateScamCrisis()]
                showNotification('🚨 Multiple crises detected! Check Alerts Hub.', 'error')
            } else {
                // Full dataset simulation
                newAlerts = generateCrisisScenario(6)
                showNotification('📊 Full crisis analysis complete!', 'error')
            }

            // Add alerts to state
            if (setAlerts) {
                setAlerts(prev => [...newAlerts, ...prev])
            }

            // Enable crisis mode
            if (setCrisisMode) {
                setCrisisMode(true)
            }

            // Visual feedback
            document.body.classList.add('crisis-active')
            setTimeout(() => document.body.classList.remove('crisis-active'), 3000)

            setIsSimulating(false)
        }, 1500)
    }

    const handleSimulate = async (scenario) => {
        // Use frontend simulation directly
        simulateCrisis(scenario)

        // Also try backend (optional, won't break if fails)
        try {
            await onSimulate?.(scenario)
        } catch (e) {
            console.log('Backend simulation not available, using frontend')
        }
    }

    const pendingAlerts = alerts?.filter(a => a.status === 'pending') || []
    const criticalCount = pendingAlerts.filter(a => a.confidence > 0.8).length

    return (
        <div className="page command-center">
            {/* Notification Popup */}
            {notification && (
                <div className={`crisis-notification ${notification.type}`}>
                    {notification.message}
                </div>
            )}

            {/* Page Header */}
            <div className="page-header">
                <div className="page-title-section">
                    <h1 className="page-title">Command Center</h1>
                    <p className="page-subtitle">Real-time threat monitoring and crisis detection</p>
                </div>
                <div className="page-actions header-actions">
                    <NotificationBell alerts={alerts} />
                    <button
                        className="btn btn-primary"
                        onClick={() => handleSimulate('large')}
                        disabled={isSimulating}
                    >
                        {isSimulating ? (
                            <><span className="spinner"></span> Analyzing...</>
                        ) : (
                            <>🔍 Run AI Analysis</>
                        )}
                    </button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="stats-grid">
                <StatsCard
                    icon="🛡️"
                    label="System Status"
                    value={pendingAlerts.length === 0 ? 'Healthy' : 'Alert'}
                    trend={pendingAlerts.length === 0 ? 'positive' : 'negative'}
                    color={pendingAlerts.length === 0 ? 'green' : 'red'}
                />
                <StatsCard
                    icon="🚨"
                    label="Active Alerts"
                    value={pendingAlerts.length}
                    subtext={`${criticalCount} critical`}
                    color="orange"
                />
                <StatsCard
                    icon="📊"
                    label="Posts Analyzed"
                    value={data?.dataset_info?.sampled || '0'}
                    subtext="Last 24 hours"
                    color="blue"
                />
                <StatsCard
                    icon="🤖"
                    label="AI Confidence"
                    value={`${Math.round((data?.overall_confidence || 0.85) * 100)}%`}
                    trend="positive"
                    color="gold"
                />
            </div>

            {/* Main Content Grid */}
            <div className="command-grid">
                {/* Quick Actions - Now at top left */}
                <div className="panel actions-panel">
                    <div className="panel-header">
                        <h3 className="panel-title">⚡ Quick Actions</h3>
                        <span className="panel-subtitle">Click to simulate crisis for demo</span>
                    </div>
                    <div className="quick-actions">
                        <button
                            className="quick-action-btn"
                            onClick={() => simulateCrisis('atm')}
                            disabled={isSimulating}
                        >
                            <span className="qa-icon">🏧</span>
                            <span className="qa-label">ATM Crisis</span>
                        </button>
                        <button
                            className="quick-action-btn"
                            onClick={() => simulateCrisis('scam')}
                            disabled={isSimulating}
                        >
                            <span className="qa-icon">🛡️</span>
                            <span className="qa-label">Scam Detection</span>
                        </button>
                        <button
                            className="quick-action-btn"
                            onClick={() => simulateCrisis('both')}
                            disabled={isSimulating}
                        >
                            <span className="qa-icon">🔄</span>
                            <span className="qa-label">Both Scenarios</span>
                        </button>
                        <button
                            className="quick-action-btn primary"
                            onClick={() => simulateCrisis('large')}
                            disabled={isSimulating}
                        >
                            <span className="qa-icon">📊</span>
                            <span className="qa-label">Full Dataset</span>
                        </button>
                    </div>
                </div>

                {/* Live Feed */}
                <div className="panel live-feed-panel">
                    <div className="panel-header">
                        <h3 className="panel-title">📡 Live Social Feed</h3>
                        <span className="live-indicator">
                            <span className="live-dot"></span>
                            LIVE
                        </span>
                    </div>
                    <LiveFeed />
                </div>

                {/* Customer Crisis Radar */}
                <div className="panel radar-panel">
                    <CustomerRadar
                        alerts={pendingAlerts}
                        onViewAll={() => window.location.href = '/alerts'}
                        onOpenAIChat={onOpenAIChat}
                    />
                </div>
            </div>

            {/* Alert Summary */}
            {pendingAlerts.length > 0 && (
                <div className="alert-summary-bar">
                    <div className="summary-content">
                        <span className="summary-icon">🚨</span>
                        <span className="summary-text">
                            <strong>{pendingAlerts.length}</strong> active alert{pendingAlerts.length !== 1 ? 's' : ''} detected
                        </span>
                    </div>
                    <Link to="/alerts" className="btn btn-secondary">
                        View All Alerts →
                    </Link>
                </div>
            )}
        </div>
    )
}

export default CommandCenter
