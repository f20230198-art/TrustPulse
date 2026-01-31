import { useState } from 'react'
import { Link } from 'react-router-dom'
import LiveFeed from '../components/LiveFeed'
import StatsCard from '../components/StatsCard'
import NotificationBell from '../components/NotificationBell'
import CustomerRadar from '../components/CustomerRadar'

function CommandCenter({ data, alerts, onSimulate, onOpenAIChat }) {
    const [isSimulating, setIsSimulating] = useState(false)

    const handleSimulate = async (scenario) => {
        setIsSimulating(true)
        await onSimulate(scenario)
        setIsSimulating(false)
    }

    const pendingAlerts = alerts?.filter(a => a.status === 'pending') || []
    const criticalCount = pendingAlerts.filter(a => a.confidence > 0.8).length

    return (
        <div className="page command-center">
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
                    </div>
                    <div className="quick-actions">
                        <button className="quick-action-btn" onClick={() => handleSimulate('atm')}>
                            <span className="qa-icon">🏧</span>
                            <span className="qa-label">ATM Crisis</span>
                        </button>
                        <button className="quick-action-btn" onClick={() => handleSimulate('scam')}>
                            <span className="qa-icon">🛡️</span>
                            <span className="qa-label">Scam Detection</span>
                        </button>
                        <button className="quick-action-btn" onClick={() => handleSimulate('both')}>
                            <span className="qa-icon">🔄</span>
                            <span className="qa-label">Both Scenarios</span>
                        </button>
                        <button className="quick-action-btn primary" onClick={() => handleSimulate('large')}>
                            <span className="qa-icon">📊</span>
                            <span className="qa-label">Full Dataset</span>
                        </button>
                    </div>
                    {pendingAlerts.length > 0 && (
                        <button
                            className="btn btn-primary btn-large ai-assist-btn"
                            onClick={() => onOpenAIChat && onOpenAIChat(pendingAlerts[0])}
                            style={{ marginTop: '1rem', width: '100%' }}
                        >
                            🤖 Get AI Solution
                        </button>
                    )}
                </div>

                {/* Live Feed */}
                <div className="panel feed-panel">
                    <div className="panel-header">
                        <h3 className="panel-title">📡 Live Feed</h3>
                        <span className="live-indicator">
                            <span className="live-dot"></span>LIVE
                        </span>
                    </div>
                    <LiveFeed />
                </div>

                {/* Customer Crisis Radar - v3 Feature */}
                <div className="panel radar-panel">
                    <CustomerRadar
                        alerts={pendingAlerts}
                        onSendProactiveAlert={(type, prediction) => {
                            console.log('Proactive alert sent:', type, prediction)
                        }}
                    />
                </div>

                {/* Platform Breakdown */}
                <div className="panel platforms-panel">
                    <div className="panel-header">
                        <h3 className="panel-title">📱 Platform Activity</h3>
                    </div>
                    <div className="platform-bars">
                        {['Twitter', 'Instagram', 'Facebook', 'LinkedIn'].map(platform => {
                            const stats = data?.dataset_info?.platform_stats?.[platform.toLowerCase()] || {}
                            const total = stats.total || 25
                            const negative = stats.negative || 5
                            const percentage = Math.round((negative / total) * 100) || 20

                            return (
                                <div key={platform} className="platform-bar-item">
                                    <div className="platform-info">
                                        <span className="platform-name">{platform}</span>
                                        <span className="platform-count">{total} posts</span>
                                    </div>
                                    <div className="platform-bar">
                                        <div
                                            className="platform-fill"
                                            style={{ width: `${percentage}%` }}
                                        ></div>
                                    </div>
                                    <span className="platform-percent">{percentage}% negative</span>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>

            {/* Recent Alerts */}
            {pendingAlerts.length > 0 && (
                <div className="panel recent-alerts-panel">
                    <div className="panel-header">
                        <h3 className="panel-title">🚨 Recent Alerts</h3>
                        <Link to="/alerts" className="view-all-link">View All →</Link>
                    </div>
                    <div className="alerts-preview">
                        {pendingAlerts.slice(0, 3).map(alert => (
                            <div key={alert.id} className="alert-preview-card">
                                <div className="alert-preview-icon">
                                    {alert.type === 'SCAM_ALERT' ? '🛡️' : '⚠️'}
                                </div>
                                <div className="alert-preview-content">
                                    <h4>{alert.alert_type_label || alert.type}</h4>
                                    <p>{alert.issue_details?.type || alert.scam_details?.type || 'Unknown'} Issue</p>
                                </div>
                                <div className="alert-preview-confidence">
                                    <div className="confidence-circle">
                                        {Math.round(alert.confidence * 100)}%
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

export default CommandCenter
