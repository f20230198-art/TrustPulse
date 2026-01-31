import { useState } from 'react'

function WarRoom({ alerts }) {
    const [selectedTeamMember, setSelectedTeamMember] = useState(null)
    const [messages, setMessages] = useState([
        { id: 1, user: 'AI Assistant', text: 'Crisis detected in Dubai Marina area. ATM issues reported by 15 customers.', time: '10:32 AM', type: 'system' },
        { id: 2, user: 'Sarah Khan', text: 'Dispatching tech team to location now. ETA 20 mins.', time: '10:35 AM', type: 'user' },
        { id: 3, user: 'Mohammed Ali', text: 'Customer service briefed. Scripted responses ready.', time: '10:38 AM', type: 'user' },
    ])
    const [newMessage, setNewMessage] = useState('')

    const team = [
        { id: 1, name: 'Sarah Khan', role: 'Crisis Manager', status: 'online', avatar: '👩‍💼' },
        { id: 2, name: 'Mohammed Ali', role: 'Customer Service Lead', status: 'online', avatar: '👨‍💼' },
        { id: 3, name: 'Ahmed Hassan', role: 'Technical Lead', status: 'busy', avatar: '👨‍💻' },
        { id: 4, name: 'Fatima Al-Rashid', role: 'PR Manager', status: 'offline', avatar: '👩‍💻' },
    ]

    const templates = [
        { id: 1, name: 'ATM Issue Response', preview: 'We apologize for the inconvenience...' },
        { id: 2, name: 'Scam Warning', preview: 'Mashreq Bank will never ask for...' },
        { id: 3, name: 'Service Restoration', preview: 'We are pleased to inform you...' },
        { id: 4, name: 'Escalation Notice', preview: 'This issue has been escalated to...' },
    ]

    const pendingAlerts = (alerts || []).filter(a => a.status === 'pending')
    const activeIncident = pendingAlerts[0]
    const [incidentResolved, setIncidentResolved] = useState(false)

    const handleSendMessage = () => {
        if (!newMessage.trim()) return
        setMessages(prev => [...prev, {
            id: Date.now(),
            user: 'You',
            text: newMessage,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: 'user'
        }])
        setNewMessage('')
    }

    const handleMarkResolved = () => {
        setIncidentResolved(true)
        setMessages(prev => [...prev, {
            id: Date.now(),
            user: 'System',
            text: '✅ Incident has been marked as RESOLVED by You.',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: 'system'
        }])
    }

    const handleEscalate = () => {
        setMessages(prev => [...prev, {
            id: Date.now(),
            user: 'System',
            text: '🚨 Incident has been ESCALATED to senior management. Notifications sent.',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: 'system'
        }])
    }

    const handleUseTemplate = (templateText) => {
        setNewMessage(templateText)
    }

    return (
        <div className="page war-room-page">
            {/* Page Header */}
            <div className="page-header war-room-header">
                <div className="page-title-section">
                    <h1 className="page-title">🎯 Crisis War Room</h1>
                    <p className="page-subtitle">Real-time coordination and response management</p>
                </div>
                <div className="war-room-status">
                    {activeIncident ? (
                        <span className="status-active">
                            <span className="pulse-dot"></span>
                            ACTIVE INCIDENT
                        </span>
                    ) : (
                        <span className="status-clear">✓ No Active Incidents</span>
                    )}
                </div>
            </div>

            <div className="war-room-grid">
                {/* Active Incident Panel */}
                <div className="panel incident-panel">
                    <div className="panel-header">
                        <h3>🚨 Active Incident</h3>
                    </div>
                    {activeIncident ? (
                        <div className="incident-details">
                            <div className="incident-header">
                                <span className="incident-type">
                                    {activeIncident.type === 'SCAM_ALERT' ? '🛡️' : '⚠️'}
                                    {activeIncident.issue_details?.type || activeIncident.scam_details?.type || 'Crisis'}
                                </span>
                                <span className="incident-severity critical">CRITICAL</span>
                            </div>
                            <div className="incident-info">
                                <div className="info-row">
                                    <span className="label">Location:</span>
                                    <span className="value">{activeIncident.issue_details?.location || 'UAE-Wide'}</span>
                                </div>
                                <div className="info-row">
                                    <span className="label">Affected:</span>
                                    <span className="value">{activeIncident.impact?.affected_customers?.potential || '50+'} customers</span>
                                </div>
                                <div className="info-row">
                                    <span className="label">Time Elapsed:</span>
                                    <span className="value">32 minutes</span>
                                </div>
                                <div className="info-row">
                                    <span className="label">Confidence:</span>
                                    <span className="value">{Math.round(activeIncident.confidence * 100)}%</span>
                                </div>
                            </div>
                            <div className="incident-actions">
                                <button className="btn btn-small success" onClick={handleMarkResolved} disabled={incidentResolved}>
                                    {incidentResolved ? '✓ Resolved' : 'Mark Resolved'}
                                </button>
                                <button className="btn btn-small warning" onClick={handleEscalate}>Escalate</button>
                            </div>
                        </div>
                    ) : (
                        <div className="no-incident">
                            <span className="empty-icon">✨</span>
                            <p>No active incidents</p>
                        </div>
                    )}
                </div>

                {/* Team Panel */}
                <div className="panel team-panel">
                    <div className="panel-header">
                        <h3>👥 Response Team</h3>
                    </div>
                    <div className="team-list">
                        {team.map(member => (
                            <div
                                key={member.id}
                                className={`team-member ${member.status}`}
                                onClick={() => setSelectedTeamMember(member)}
                            >
                                <div className="member-avatar">{member.avatar}</div>
                                <div className="member-info">
                                    <h4>{member.name}</h4>
                                    <p>{member.role}</p>
                                </div>
                                <span className={`status-dot ${member.status}`}></span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Communication Panel */}
                <div className="panel chat-panel">
                    <div className="panel-header">
                        <h3>💬 Crisis Communication</h3>
                    </div>
                    <div className="chat-messages">
                        {messages.map(msg => (
                            <div key={msg.id} className={`chat-message ${msg.type}`}>
                                <div className="message-header">
                                    <span className="message-user">{msg.user}</span>
                                    <span className="message-time">{msg.time}</span>
                                </div>
                                <p className="message-text">{msg.text}</p>
                            </div>
                        ))}
                    </div>
                    <div className="chat-input">
                        <input
                            type="text"
                            placeholder="Type a message..."
                            value={newMessage}
                            onChange={e => setNewMessage(e.target.value)}
                            onKeyPress={e => e.key === 'Enter' && handleSendMessage()}
                        />
                        <button className="btn warning" onClick={handleSendMessage}>Send</button>
                    </div>
                </div>

                {/* Templates Panel */}
                <div className="panel templates-panel">
                    <div className="panel-header">
                        <h3>📝 Response Templates</h3>
                    </div>
                    <div className="templates-list">
                        {templates.map(template => (
                            <div key={template.id} className="template-item">
                                <h4>{template.name}</h4>
                                <p>{template.preview}</p>
                                <button className="btn btn-small warning" onClick={() => handleUseTemplate(template.preview)}>Use Template</button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Timeline Panel */}
                <div className="panel timeline-panel">
                    <div className="panel-header">
                        <h3>📅 Incident Timeline</h3>
                    </div>
                    <div className="timeline">
                        <div className="timeline-item">
                            <div className="timeline-time">10:30 AM</div>
                            <div className="timeline-content">
                                <span className="timeline-icon">🔍</span>
                                <p>AI detected unusual activity pattern</p>
                            </div>
                        </div>
                        <div className="timeline-item">
                            <div className="timeline-time">10:31 AM</div>
                            <div className="timeline-content">
                                <span className="timeline-icon">🚨</span>
                                <p>Alert generated and escalated</p>
                            </div>
                        </div>
                        <div className="timeline-item">
                            <div className="timeline-time">10:32 AM</div>
                            <div className="timeline-content">
                                <span className="timeline-icon">👥</span>
                                <p>War room activated</p>
                            </div>
                        </div>
                        <div className="timeline-item">
                            <div className="timeline-time">10:35 AM</div>
                            <div className="timeline-content">
                                <span className="timeline-icon">🛠️</span>
                                <p>Tech team dispatched</p>
                            </div>
                        </div>
                        <div className="timeline-item active">
                            <div className="timeline-time">Now</div>
                            <div className="timeline-content">
                                <span className="timeline-icon">⏳</span>
                                <p>Response in progress</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default WarRoom
