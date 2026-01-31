import React, { useState } from 'react'

function AlertDetail({ alert, onClose, onAction }) {
    const [showEvidence, setShowEvidence] = useState(false)
    const [loadingAction, setLoadingAction] = useState(null)
    const [actionFeedback, setActionFeedback] = useState(null)
    const [showFeedback, setShowFeedback] = useState(false)

    const isPulseAlert = alert.type === 'PULSE_ALERT'

    const handleAction = async (alertId, actionId) => {
        setLoadingAction(actionId)
        setShowFeedback(false)

        try {
            // Call the action handler from parent
            const result = await onAction(alertId, actionId)

            // If the result includes feedback, show it
            if (result && result.action_feedback) {
                setActionFeedback(result.action_feedback)
                setShowFeedback(true)
            }
        } catch (error) {
            console.error('Action failed:', error)
            setActionFeedback({
                message: '❌ Action failed',
                details: { error: error.message }
            })
            setShowFeedback(true)
        } finally {
            setLoadingAction(null)
        }
    }

    const getActionButtonClass = (actionId) => {
        if (actionId === 'generate_response') return 'danger'
        if (actionId === 'verify') return 'success'
        if (actionId === 'escalate') return 'warning'
        if (actionId === 'monitor') return 'primary'
        if (actionId === 'dismiss') return 'secondary'
        return 'primary'
    }

    const getActionIcon = (actionId, isLoading) => {
        if (isLoading) return '⏳'
        switch (actionId) {
            case 'verify': return '✓'
            case 'monitor': return '📊'
            case 'escalate': return '🚨'
            case 'dismiss': return '❌'
            case 'generate_response': return '✍️'
            default: return '▶'
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="modal-header">
                    <div className="modal-title">
                        <span>{isPulseAlert ? '🟡' : '🛡️'}</span>
                        <span>
                            {isPulseAlert
                                ? `PULSE ALERT: ${alert.issue_details?.type} Issue`
                                : `SCAM DETECTED: ${alert.scam_details?.type}`
                            }
                        </span>
                        <span className={`status-badge ${alert.status}`}>{alert.status}</span>
                    </div>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                {/* Body */}
                <div className="modal-body">
                    {/* Action Feedback Panel */}
                    {showFeedback && actionFeedback && (
                        <div className={`action-feedback-panel ${actionFeedback.message?.includes('✅') ? 'success' : actionFeedback.message?.includes('🚨') ? 'warning' : actionFeedback.message?.includes('📊') ? 'info' : 'neutral'}`}>
                            <div className="feedback-header">
                                <span className="feedback-message">{actionFeedback.message}</span>
                                <button className="feedback-close" onClick={() => setShowFeedback(false)}>×</button>
                            </div>

                            {actionFeedback.details && (
                                <div className="feedback-details">
                                    {Object.entries(actionFeedback.details).map(([key, value]) => (
                                        <div key={key} className="feedback-detail-row">
                                            <span className="feedback-label">{key.replace(/_/g, ' ')}:</span>
                                            <span className="feedback-value">
                                                {Array.isArray(value) ? value.join(', ') :
                                                    typeof value === 'object' ? JSON.stringify(value) :
                                                        String(value)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {actionFeedback.next_steps && (
                                <div className="feedback-next-steps">
                                    <strong>Next Steps:</strong>
                                    <ul>
                                        {actionFeedback.next_steps.map((step, i) => (
                                            <li key={i}>{step}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {actionFeedback.trend_analysis && (
                                <div className={`feedback-trend ${actionFeedback.trend_analysis.direction?.toLowerCase()}`}>
                                    <div className="trend-direction">
                                        Trend: <strong>{actionFeedback.trend_analysis.direction}</strong>
                                    </div>
                                    <div className="trend-recommendation">
                                        Recommendation: {actionFeedback.trend_analysis.recommendation}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Issue/Scam Details */}
                    <div className="modal-section">
                        <h4 className="modal-section-title">
                            📍 {isPulseAlert ? 'Issue Details' : 'Threat Summary'}
                        </h4>
                        <div className="impact-grid">
                            {isPulseAlert ? (
                                <>
                                    <div className="impact-item">
                                        <div className="impact-label">Type</div>
                                        <div className="impact-value">{alert.issue_details?.type}</div>
                                    </div>
                                    <div className="impact-item">
                                        <div className="impact-label">Location</div>
                                        <div className="impact-value">{alert.issue_details?.location}</div>
                                    </div>
                                    <div className="impact-item">
                                        <div className="impact-label">First Signal</div>
                                        <div className="impact-value">
                                            {new Date(alert.issue_details?.first_signal).toLocaleTimeString()}
                                        </div>
                                    </div>
                                    <div className="impact-item">
                                        <div className="impact-label">Current Volume</div>
                                        <div className="impact-value">
                                            {alert.issue_details?.current_volume} posts in {alert.issue_details?.time_window}
                                            {alert.issue_details?.samples_added && (
                                                <span className="volume-added"> (+{alert.issue_details.samples_added} new)</span>
                                            )}
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="impact-item">
                                        <div className="impact-label">Scam Type</div>
                                        <div className="impact-value">{alert.scam_details?.type}</div>
                                    </div>
                                    <div className="impact-item">
                                        <div className="impact-label">Threat Level</div>
                                        <div className={`impact-value ${alert.scam_details?.threat_level?.toLowerCase()}`}>
                                            {alert.scam_details?.threat_level} ⚠️
                                        </div>
                                    </div>
                                    <div className="impact-item">
                                        <div className="impact-label">Current Mentions</div>
                                        <div className="impact-value">{alert.scam_details?.current_mentions} posts</div>
                                    </div>
                                    <div className="impact-item">
                                        <div className="impact-label">Spread Rate</div>
                                        <div className="impact-value">{alert.scam_details?.spread_rate}</div>
                                    </div>
                                </>
                            )}
                        </div>

                        {alert.scam_details?.suspicious_urls?.length > 0 && (
                            <div className="impact-item" style={{ marginTop: 'var(--space-md)' }}>
                                <div className="impact-label">Suspicious URLs</div>
                                <div className="impact-value high">
                                    {alert.scam_details.suspicious_urls.join(', ')}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* AI Reasoning */}
                    <div className="modal-section">
                        <h4 className="modal-section-title">🧠 AI Reasoning</h4>
                        <ul className="reasoning-list">
                            {(alert.reasoning?.why_flagged || alert.reasoning?.why_classified || []).map((reason, i) => (
                                <li key={i} className="reasoning-item">{reason}</li>
                            ))}
                        </ul>

                        {/* Confidence Breakdown */}
                        <div style={{ marginTop: 'var(--space-lg)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Confidence Score:</span>
                                <span className="confidence-bar" style={{ fontSize: '1.25rem' }}>{alert.confidence_bar}</span>
                                <span style={{ fontWeight: 700, fontSize: '1.25rem' }}>{Math.round(alert.confidence * 100)}%</span>
                            </div>

                            <div className="confidence-breakdown">
                                {Object.entries(alert.reasoning?.confidence_breakdown || {}).map(([key, value]) => (
                                    <div key={key} className="breakdown-item">
                                        <div className="breakdown-label">{key.replace('_', ' ')}</div>
                                        <div className="breakdown-value">{Math.round(value * 100)}%</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Uncertainty Factors */}
                        {alert.reasoning?.uncertainty_factors?.length > 0 && (
                            <div style={{ marginTop: 'var(--space-lg)', padding: 'var(--space-md)', background: 'rgba(245, 158, 11, 0.1)', borderRadius: 'var(--radius-md)' }}>
                                <div style={{ color: 'var(--accent-yellow)', fontWeight: 600, marginBottom: 'var(--space-sm)' }}>
                                    ⚠️ Uncertainty Factors:
                                </div>
                                {alert.reasoning.uncertainty_factors.map((factor, i) => (
                                    <div key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 'var(--space-xs)' }}>
                                        • {factor}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Impact Assessment */}
                    <div className="modal-section">
                        <h4 className="modal-section-title">⚠️ Impact Assessment</h4>
                        <div className="impact-grid">
                            {isPulseAlert ? (
                                <>
                                    <div className="impact-item">
                                        <div className="impact-label">Customers Affected</div>
                                        <div className="impact-value">
                                            {alert.impact?.affected_customers?.confirmed} confirmed, {alert.impact?.affected_customers?.potential} potential
                                        </div>
                                    </div>
                                    <div className="impact-item">
                                        <div className="impact-label">Revenue at Risk</div>
                                        <div className="impact-value">{alert.impact?.revenue_at_risk}</div>
                                    </div>
                                    <div className="impact-item">
                                        <div className="impact-label">Reputation Risk</div>
                                        <div className={`impact-value ${alert.impact?.reputation_risk?.toLowerCase()}`}>
                                            {alert.impact?.reputation_risk}
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="impact-item">
                                        <div className="impact-label">Current Victims</div>
                                        <div className="impact-value high">{alert.damage_assessment?.current_victims}</div>
                                    </div>
                                    <div className="impact-item">
                                        <div className="impact-label">Predicted (48h)</div>
                                        <div className="impact-value">{alert.damage_assessment?.predicted_victims_48h}+</div>
                                    </div>
                                    <div className="impact-item">
                                        <div className="impact-label">Financial Loss</div>
                                        <div className="impact-value">{alert.damage_assessment?.financial_loss_estimate}</div>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Urgency */}
                        <div style={{
                            marginTop: 'var(--space-md)',
                            padding: 'var(--space-md)',
                            background: alert.urgency?.level === 'CRITICAL' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                            borderRadius: 'var(--radius-md)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--space-md)'
                        }}>
                            <span style={{ fontSize: '1.5rem' }}>
                                {alert.urgency?.level === 'CRITICAL' ? '🚨' : '⏰'}
                            </span>
                            <div>
                                <div style={{ fontWeight: 600, color: alert.urgency?.level === 'CRITICAL' ? 'var(--accent-red)' : 'var(--accent-yellow)' }}>
                                    {alert.urgency?.level} Priority
                                </div>
                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                    Response window: {alert.urgency?.response_window}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Evidence Posts */}
                    <div className="modal-section">
                        <h4
                            className="modal-section-title"
                            style={{ cursor: 'pointer' }}
                            onClick={() => setShowEvidence(!showEvidence)}
                        >
                            📋 Evidence Posts ({alert.source_posts?.length || 0})
                            <span style={{ marginLeft: 'var(--space-sm)' }}>{showEvidence ? '▼' : '▶'}</span>
                        </h4>

                        {showEvidence && (
                            <div className="evidence-posts">
                                {(alert.source_posts || []).map((post, i) => (
                                    <div key={i} className="evidence-post">
                                        <div>{post.text}</div>
                                        <div className="evidence-post-meta">
                                            <span>👤 {post.author}</span>
                                            <span>📅 {new Date(post.timestamp).toLocaleString()}</span>
                                            {post.location && <span>📍 {post.location}</span>}
                                            <span>🌐 {post.platform}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="action-buttons">
                    <h4 style={{ width: '100%', marginBottom: 'var(--space-sm)', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                        👤 HUMAN DECISION REQUIRED
                    </h4>

                    {(alert.recommended_actions || []).map(action => (
                        <button
                            key={action.id}
                            className={`action-btn ${getActionButtonClass(action.id)} ${loadingAction === action.id ? 'loading' : ''}`}
                            onClick={() => handleAction(alert.id, action.id)}
                            disabled={loadingAction !== null}
                        >
                            <span className="action-icon">{getActionIcon(action.id, loadingAction === action.id)}</span>
                            <span className="action-text">{action.label.replace(/^[^\s]+\s/, '')}</span>
                            {loadingAction === action.id && <span className="action-loader"></span>}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default AlertDetail

