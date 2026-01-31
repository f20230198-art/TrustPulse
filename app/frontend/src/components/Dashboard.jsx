import React from 'react'

function Dashboard({ data, alerts, onAlertClick }) {
    if (!data) {
        return (
            <div className="loading">
                <div className="loader"></div>
            </div>
        )
    }

    const pendingAlerts = alerts.filter(a => a.status === 'pending')

    return (
        <div className="dashboard-grid">
            {/* Pulse Status Card */}
            <div className={`card pulse-status ${data.pulse_status?.toLowerCase() || 'healthy'}`}>
                <div className="pulse-indicator">
                    {data.pulse_status === 'HEALTHY' ? '💚' : data.pulse_status === 'CAUTION' ? '🟡' : '🔴'}
                </div>
                <div className="pulse-label">{data.pulse_status || 'HEALTHY'}</div>
                <div className="score-label">Today's Pulse Status</div>
            </div>

            {/* Brand Health Score */}
            <div className="card health-score">
                <div className="score-value">{data.brand_health?.score || 68}</div>
                <div className="score-label">Brand Health Score</div>
                <div className={`score-change ${data.brand_health?.change >= 0 ? 'positive' : 'negative'}`}>
                    {data.brand_health?.change >= 0 ? '↑' : '↓'} {Math.abs(data.brand_health?.change || 0)} points from yesterday
                </div>
            </div>

            {/* Active Alerts Counter */}
            <div className={`card alerts-counter ${pendingAlerts.length > 0 ? 'has-alerts' : ''}`}>
                <div className="alerts-value">{data.active_alerts || pendingAlerts.length}</div>
                <div className="alerts-label">Active Alerts</div>
                {pendingAlerts.length > 0 && (
                    <div style={{ marginTop: 'var(--space-md)' }}>
                        <button
                            className="action-btn warning"
                            onClick={() => onAlertClick && pendingAlerts[0] && onAlertClick(pendingAlerts[0])}
                        >
                            Review Now →
                        </button>
                    </div>
                )}
            </div>

            {/* Sentiment Overview */}
            <div className="card sentiment-card">
                <div className="card-header">
                    <h3 className="card-title">📊 Sentiment Overview (Last 24 Hours)</h3>
                </div>
                <div className="sentiment-bars">
                    <div className="sentiment-bar">
                        <span className="sentiment-label">Positive</span>
                        <div className="sentiment-track">
                            <div
                                className="sentiment-fill positive"
                                style={{ width: `${data.sentiment?.positive || 68}%` }}
                            ></div>
                        </div>
                        <span className="sentiment-value">{data.sentiment?.positive || 68}%</span>
                    </div>
                    <div className="sentiment-bar">
                        <span className="sentiment-label">Neutral</span>
                        <div className="sentiment-track">
                            <div
                                className="sentiment-fill neutral"
                                style={{ width: `${data.sentiment?.neutral || 23}%` }}
                            ></div>
                        </div>
                        <span className="sentiment-value">{data.sentiment?.neutral || 23}%</span>
                    </div>
                    <div className="sentiment-bar">
                        <span className="sentiment-label">Negative</span>
                        <div className="sentiment-track">
                            <div
                                className="sentiment-fill negative"
                                style={{ width: `${data.sentiment?.negative || 9}%` }}
                            ></div>
                        </div>
                        <span className="sentiment-value">{data.sentiment?.negative || 9}%</span>
                    </div>
                </div>
            </div>

            {/* Performance Card */}
            <div className="card performance-card">
                <div className="card-header">
                    <h3 className="card-title">📈 Performance (Past 24 Hours)</h3>
                </div>
                <div className="performance-stats">
                    <div className="stat-item">
                        <div className="stat-value">{data.performance?.issues_detected || 5}</div>
                        <div className="stat-label">Issues Detected</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-value">{data.performance?.resolved || 3}</div>
                        <div className="stat-label">Resolved</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-value">{data.performance?.monitoring || 2}</div>
                        <div className="stat-label">Monitoring</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-value">{data.performance?.false_alarms || 0}</div>
                        <div className="stat-label">False Alarms</div>
                    </div>
                </div>
                <div className="speed-highlight">
                    <div className="speed-value">{data.performance?.speed_multiplier || 11.7}x</div>
                    <div className="speed-label">Faster than industry average</div>
                </div>
            </div>

            {/* Alerts Summary */}
            <div className="card alerts-list" style={{ gridColumn: 'span 12' }}>
                <div className="card-header">
                    <h3 className="card-title">🚨 Active Alerts</h3>
                    {pendingAlerts.length > 0 && (
                        <span className="status-badge pending">{pendingAlerts.length} Requires Attention</span>
                    )}
                </div>

                {pendingAlerts.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">✨</div>
                        <h3 className="empty-title">All Clear</h3>
                        <p className="empty-description">
                            No active alerts at the moment. TrustPulse is continuously monitoring for potential issues.
                        </p>
                    </div>
                ) : (
                    pendingAlerts.slice(0, 10).map(alert => {
                        // Determine alert display properties
                        const alertLabel = alert.alert_type_label ||
                            (alert.type === 'PULSE_ALERT' ? '🟡 Pulse Alert' : '🛡️ Scam Alert')
                        const alertIcon = alert.alert_type_label?.split(' ')[0] ||
                            (alert.type === 'PULSE_ALERT' ? '🟡' : '🛡️')
                        const alertClass = alert.id?.startsWith('SCAM_') ? 'scam' :
                            alert.id?.startsWith('PAYMENT_') ? 'payment' :
                                alert.id?.startsWith('COMPLAINT_') ? 'complaint' : 'pulse'

                        return (
                            <div
                                key={alert.id}
                                className={`alert-item ${alertClass}`}
                                onClick={() => onAlertClick && onAlertClick(alert)}
                            >
                                <div className="alert-header">
                                    <div className="alert-type">
                                        <span className={`alert-type-icon ${alertClass}`}>
                                            {alertIcon}
                                        </span>
                                        <span>
                                            {alert.type === 'PULSE_ALERT'
                                                ? `${alert.issue_details?.type || 'Service'} Issue - ${alert.issue_details?.location || 'Unknown'}`
                                                : `${alert.scam_details?.type || 'Scam'} Detected`
                                            }
                                        </span>
                                        {alert.sampled_count && (
                                            <span className="alert-sample-count">
                                                ({alert.sampled_count} posts)
                                            </span>
                                        )}
                                    </div>
                                    <div className="alert-confidence">
                                        <span className="confidence-bar">{alert.confidence_bar}</span>
                                        <span className="confidence-value">{Math.round(alert.confidence * 100)}%</span>
                                    </div>
                                </div>
                                <div className="alert-details">
                                    <span className="alert-detail">
                                        👥 {alert.impact?.affected_customers?.potential || alert.damage_assessment?.current_victims || '?'} affected
                                    </span>
                                    <span className="alert-detail">
                                        ⏰ {alert.urgency?.response_window || 'Review needed'}
                                    </span>
                                    <span className={`status-badge ${alert.status}`}>
                                        {alert.status}
                                    </span>
                                </div>
                            </div>
                        )
                    })
                )}
            </div>
        </div>
    )
}

export default Dashboard
