import React from 'react'

function AuditTrail({ logs }) {
    const formatEventType = (type) => {
        const types = {
            'crisis_detected': { icon: '🟡', label: 'Crisis Detected' },
            'scam_detected': { icon: '🛡️', label: 'Scam Detected' },
            'alert_action': { icon: '👤', label: 'Human Action' },
            'response_generated': { icon: '🤖', label: 'Response Generated' },
            'response_approved': { icon: '✅', label: 'Response Approved' },
            'response_decision': { icon: '📋', label: 'Decision Made' },
            'response_edited': { icon: '✏️', label: 'Response Edited' }
        }
        return types[type] || { icon: '📝', label: type }
    }

    return (
        <div className="card" style={{ gridColumn: 'span 12' }}>
            <div className="card-header">
                <h2 className="card-title">📋 Audit Trail</h2>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    {logs.length} events logged
                </span>
            </div>

            {logs.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">📝</div>
                    <h3 className="empty-title">No Events Yet</h3>
                    <p className="empty-description">
                        Run a demo scenario to see audit trail entries appear here. All actions are logged for complete accountability.
                    </p>
                </div>
            ) : (
                <div className="audit-list">
                    {logs.map((log, i) => {
                        const eventInfo = formatEventType(log.event_type)
                        return (
                            <div key={log.event_id || i} className="audit-item">
                                <div className="audit-time">
                                    <div style={{ fontWeight: 600 }}>
                                        {new Date(log.timestamp).toLocaleTimeString()}
                                    </div>
                                    <div style={{ fontSize: '0.75rem' }}>
                                        {new Date(log.timestamp).toLocaleDateString()}
                                    </div>
                                </div>
                                <div style={{ fontSize: '1.5rem' }}>{eventInfo.icon}</div>
                                <div className="audit-content">
                                    <div className="audit-title">{eventInfo.label}</div>
                                    <div className="audit-details">
                                        {log.details?.alert_id && (
                                            <span>Alert: <code>{log.details.alert_id}</code></span>
                                        )}
                                        {log.details?.issue_type && (
                                            <span> • Issue: {log.details.issue_type}</span>
                                        )}
                                        {log.details?.scam_type && (
                                            <span> • Scam: {log.details.scam_type}</span>
                                        )}
                                        {log.details?.confidence && (
                                            <span> • Confidence: {Math.round(log.details.confidence * 100)}%</span>
                                        )}
                                        {log.details?.action && (
                                            <span> • Action: <strong>{log.details.action}</strong></span>
                                        )}
                                        {log.details?.user && (
                                            <span> • By: <span className="audit-user">{log.details.user}</span></span>
                                        )}
                                        {log.details?.decision && (
                                            <span> • Decision: <strong>{log.details.decision}</strong></span>
                                        )}
                                        {log.details?.approver && (
                                            <span> • Approver: <span className="audit-user">{log.details.approver}</span></span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default AuditTrail
