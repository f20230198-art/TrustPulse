import React, { useState } from 'react'

function ResponseGenerator({ response, onClose, onApprove }) {
    const [editMode, setEditMode] = useState(false)
    const [editedContent, setEditedContent] = useState({})
    const [expandedOption, setExpandedOption] = useState('social_media')

    const handleApprove = (decision) => {
        onApprove(response.id, decision)
    }

    if (response.approved) {
        return (
            <div className="modal-overlay" onClick={onClose}>
                <div className="modal" onClick={e => e.stopPropagation()} style={{ textAlign: 'center', padding: 'var(--space-2xl)' }}>
                    <div style={{ fontSize: '5rem', marginBottom: 'var(--space-lg)' }}>✅</div>
                    <h2 style={{ color: 'var(--accent-green)', marginBottom: 'var(--space-md)' }}>Response Approved!</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
                        The protective response has been approved and logged to the audit trail.
                    </p>
                    <div style={{
                        background: 'var(--bg-secondary)',
                        padding: 'var(--space-md)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: 'var(--space-lg)'
                    }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Approved by</div>
                        <div style={{ fontWeight: 600 }}>{response.approval?.approver}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                            {new Date(response.approval?.timestamp).toLocaleString()}
                        </div>
                    </div>
                    <button className="action-btn primary" onClick={onClose}>Close</button>
                </div>
            </div>
        )
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '1000px' }}>
                {/* Header */}
                <div className="modal-header">
                    <div className="modal-title">
                        <span>🤖</span>
                        <span>AI-Generated Response Package</span>
                    </div>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                {/* Body */}
                <div className="modal-body">
                    {/* Response Options */}
                    <div className="modal-section">
                        <h4 className="modal-section-title">📝 Generated Responses</h4>
                        <div className="response-options">
                            {Object.entries(response.responses || {}).map(([key, option]) => (
                                <div key={key} className="response-option">
                                    <div
                                        className="response-option-header"
                                        onClick={() => setExpandedOption(expandedOption === key ? null : key)}
                                    >
                                        <div className="response-option-title">
                                            <span>
                                                {key === 'social_media' ? '📱' : key === 'email' ? '📧' : '📋'}
                                            </span>
                                            <span>{option.title}</span>
                                        </div>
                                        <span>{expandedOption === key ? '▼' : '▶'}</span>
                                    </div>

                                    {expandedOption === key && (
                                        <>
                                            {key === 'email' && option.subject && (
                                                <div style={{ padding: 'var(--space-md)', borderBottom: '1px solid var(--glass-border)' }}>
                                                    <span style={{ color: 'var(--text-muted)' }}>Subject: </span>
                                                    <span style={{ fontWeight: 600 }}>{option.subject}</span>
                                                </div>
                                            )}
                                            <div className="response-content">
                                                {editMode && editedContent[key] !== undefined
                                                    ? editedContent[key]
                                                    : option.content
                                                }
                                            </div>
                                            <div className="response-meta">
                                                {option.character_count && (
                                                    <span>📝 {option.character_count} / {option.max_characters} characters</span>
                                                )}
                                                {option.tone && <span>🎭 Tone: {option.tone}</span>}
                                                {option.target_audience && <span>👥 For: {option.target_audience}</span>}
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Generation Reasoning */}
                    <div className="modal-section">
                        <h4 className="modal-section-title">🧠 Generation Reasoning</h4>
                        <div style={{ marginBottom: 'var(--space-lg)' }}>
                            {(response.reasoning?.structure_explanation || []).map((item, i) => (
                                <div key={i} style={{ marginBottom: 'var(--space-md)' }}>
                                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-xs)' }}>
                                        {item.element}: {item.text && <span style={{ color: 'var(--accent-cyan)' }}>"{item.text}"</span>}
                                    </div>
                                    <ul className="reasoning-list">
                                        {(item.reasoning || []).map((reason, j) => (
                                            <li key={j} className="reasoning-item">{reason}</li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>

                        <div style={{
                            background: 'var(--bg-secondary)',
                            padding: 'var(--space-md)',
                            borderRadius: 'var(--radius-md)'
                        }}>
                            <div style={{ fontWeight: 600, marginBottom: 'var(--space-sm)' }}>Tone Analysis:</div>
                            {(response.reasoning?.tone_analysis || []).map((item, i) => (
                                <div key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{item}</div>
                            ))}
                        </div>
                    </div>

                    {/* Effectiveness Prediction */}
                    <div className="modal-section">
                        <h4 className="modal-section-title">📊 Effectiveness Prediction</h4>
                        <div className="effectiveness-grid">
                            {Object.entries(response.effectiveness_prediction || {})
                                .filter(([key]) => key !== 'visual_bar')
                                .map(([key, value]) => (
                                    <div key={key} className="effectiveness-item">
                                        <div className="breakdown-label">{key.replace('_', ' ')}</div>
                                        <div className="breakdown-value">{Math.round(value * 100)}%</div>
                                        <div className="effectiveness-bar">
                                            {'█'.repeat(Math.round(value * 10))}{'░'.repeat(10 - Math.round(value * 10))}
                                        </div>
                                    </div>
                                ))
                            }
                        </div>
                    </div>

                    {/* Risk Assessment */}
                    <div className="modal-section">
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
                            <div>
                                <h4 style={{ color: 'var(--accent-green)', marginBottom: 'var(--space-sm)' }}>✅ Safe Elements:</h4>
                                {(response.risk_assessment?.safe_elements || []).map((item, i) => (
                                    <div key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 'var(--space-xs)' }}>
                                        • {item}
                                    </div>
                                ))}
                            </div>
                            <div>
                                <h4 style={{ color: 'var(--accent-yellow)', marginBottom: 'var(--space-sm)' }}>⚠️ Potential Risks:</h4>
                                {(response.risk_assessment?.potential_risks || []).map((item, i) => (
                                    <div key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 'var(--space-xs)' }}>
                                        • {item}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="action-buttons">
                    <h4 style={{ width: '100%', marginBottom: 'var(--space-sm)', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                        👤 YOUR DECISION REQUIRED
                    </h4>

                    {(response.approval_options || []).map(option => (
                        <button
                            key={option.id}
                            className={`action-btn ${option.id === 'approve_all' ? 'success' :
                                    option.id === 'edit_first' ? 'primary' :
                                        option.id === 'escalate_legal' ? 'warning' :
                                            option.id === 'reject' ? 'danger' : 'secondary'
                                }`}
                            onClick={() => handleApprove(option.id)}
                            title={option.description}
                        >
                            {option.label}
                        </button>
                    ))}

                    <div style={{
                        width: '100%',
                        marginTop: 'var(--space-sm)',
                        color: 'var(--text-muted)',
                        fontSize: '0.75rem',
                        textAlign: 'center'
                    }}>
                        Your decision will be logged in audit trail. All stakeholders will be notified of action taken.
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ResponseGenerator
