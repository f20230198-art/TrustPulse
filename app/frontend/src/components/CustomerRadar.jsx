import { useState, useMemo } from 'react'

function CustomerRadar({ alerts = [], onSendProactiveAlert }) {
    const [isExpanded, setIsExpanded] = useState(false)
    const [isSending, setIsSending] = useState(false)
    const [sentAlerts, setSentAlerts] = useState([])

    // Simulate customer impact prediction based on crisis type and location
    const impactPrediction = useMemo(() => {
        if (!alerts || alerts.length === 0) {
            return {
                customersAtRisk: 0,
                proactiveReachRate: 100,
                complaintsPreventable: 0,
                nearbyAlternatives: [],
                riskLevel: 'safe'
            }
        }

        const activeAlert = alerts[0]
        const location = activeAlert?.issue_details?.location || 'UAE-Wide'
        const isATMCrisis = activeAlert?.type !== 'SCAM_ALERT'

        // Simulate prediction based on time and location
        const hour = new Date().getHours()
        const isBusinessHours = hour >= 9 && hour <= 17
        const baseCustomers = isATMCrisis ? 150 : 500
        const multiplier = isBusinessHours ? 1.5 : 0.7

        const customersAtRisk = Math.round(baseCustomers * multiplier)
        const complaintsPreventable = Math.round(customersAtRisk * 0.15)

        const alternatives = isATMCrisis ? [
            { name: 'Emirates NBD ATM', distance: '200m', direction: 'East' },
            { name: 'ADCB ATM', distance: '350m', direction: 'North' },
            { name: 'Mashreq Branch', distance: '500m', direction: 'West' }
        ] : []

        return {
            customersAtRisk,
            proactiveReachRate: sentAlerts.length > 0 ? 85 : 0,
            complaintsPreventable,
            nearbyAlternatives: alternatives,
            riskLevel: customersAtRisk > 200 ? 'critical' : customersAtRisk > 100 ? 'high' : 'medium',
            location,
            crisisType: isATMCrisis ? 'ATM Outage' : 'Scam Campaign',
            eta: isATMCrisis ? '45 mins' : 'N/A'
        }
    }, [alerts, sentAlerts])

    // Handle sending proactive alert
    const handleSendProactiveAlert = async (type) => {
        setIsSending(true)
        await new Promise(resolve => setTimeout(resolve, 1500))

        setSentAlerts(prev => [...prev, {
            id: Date.now(),
            type,
            timestamp: new Date().toISOString(),
            customersReached: Math.round(impactPrediction.customersAtRisk * 0.85)
        }])

        setIsSending(false)

        if (onSendProactiveAlert) {
            onSendProactiveAlert(type, impactPrediction)
        }
    }

    const hasActiveAlert = alerts && alerts.length > 0

    return (
        <div className="customer-radar-panel">
            <div className="radar-header">
                <div className="radar-title">
                    <span className="radar-icon">📡</span>
                    <h3>Customer Crisis Radar™</h3>
                </div>
                <span className={`radar-status ${impactPrediction.riskLevel}`}>
                    {hasActiveAlert ? impactPrediction.riskLevel.toUpperCase() : 'MONITORING'}
                </span>
            </div>

            {hasActiveAlert ? (
                <div className="radar-content compact">
                    {/* Compact Alert Notification */}
                    <div className="radar-alert-banner" onClick={() => setIsExpanded(!isExpanded)}>
                        <div className="alert-banner-icon">🚨</div>
                        <div className="alert-banner-content">
                            <span className="alert-banner-title">
                                {alerts.length} Crisis Detected
                            </span>
                            <span className="alert-banner-subtitle">
                                {impactPrediction.customersAtRisk} customers at risk
                            </span>
                        </div>
                        <button className="expand-toggle">
                            {isExpanded ? '▲' : '▼'}
                        </button>
                    </div>

                    {/* Expanded Details - Only show when user clicks */}
                    {isExpanded && (
                        <>
                            {/* Impact Stats */}
                            <div className="impact-stats compact">
                                <div className="impact-stat primary">
                                    <span className="stat-value">{impactPrediction.customersAtRisk}</span>
                                    <span className="stat-label">At Risk</span>
                                </div>
                                <div className="impact-stat">
                                    <span className="stat-value">{impactPrediction.complaintsPreventable}</span>
                                    <span className="stat-label">Preventable</span>
                                </div>
                                <div className="impact-stat success">
                                    <span className="stat-value">{impactPrediction.proactiveReachRate}%</span>
                                    <span className="stat-label">Reached</span>
                                </div>
                            </div>

                            {/* Quick Outreach Buttons */}
                            <div className="proactive-actions compact">
                                <button
                                    className="proactive-btn push"
                                    onClick={() => handleSendProactiveAlert('push')}
                                    disabled={isSending}
                                >
                                    {isSending ? '⏳' : '📱'} Push
                                </button>
                                <button
                                    className="proactive-btn sms"
                                    onClick={() => handleSendProactiveAlert('sms')}
                                    disabled={isSending}
                                >
                                    {isSending ? '⏳' : '💬'} SMS
                                </button>
                                <button
                                    className="proactive-btn app"
                                    onClick={() => handleSendProactiveAlert('app')}
                                    disabled={isSending}
                                >
                                    {isSending ? '⏳' : '📲'} App
                                </button>
                            </div>

                            {/* Sent Alerts */}
                            {sentAlerts.length > 0 && (
                                <div className="sent-alerts-compact">
                                    ✅ {sentAlerts.length} alert(s) sent - {sentAlerts.reduce((acc, a) => acc + a.customersReached, 0)} customers reached
                                </div>
                            )}
                        </>
                    )}
                </div>
            ) : (
                <div className="radar-empty compact">
                    <div className="radar-monitoring">
                        <div className="monitoring-dot"></div>
                        <span>All Systems Normal</span>
                    </div>
                    <div className="prevention-stats compact">
                        <span>0 at risk</span>
                        <span className="divider">•</span>
                        <span>24 prevented today</span>
                    </div>
                </div>
            )}
        </div>
    )
}

export default CustomerRadar
