import { useState, useEffect, useRef } from 'react'

// AI Solutions database for different crisis types
const AI_SOLUTIONS = {
    'ATM Malfunction': [
        { solution: 'Deploy mobile technician team to affected location within 20 minutes', impact: 'Reduces customer wait time by 60%', risk: 'low' },
        { solution: 'Activate backup cash dispensers and redirect customers', impact: 'Maintains 80% service capacity', risk: 'low' },
        { solution: 'Push notification to affected account holders with alternative ATM locations', impact: 'Improves customer experience significantly', risk: 'none' },
    ],
    'Card Declined': [
        { solution: 'Temporarily bypass fraud detection for verified customers', impact: 'Restores transactions immediately', risk: 'medium' },
        { solution: 'Enable emergency card authorization via SMS verification', impact: 'Allows essential transactions while investigating', risk: 'low' },
        { solution: 'Deploy customer service team for priority callback to affected users', impact: 'Improves sentiment and trust', risk: 'none' },
    ],
    'Phishing Campaign': [
        { solution: 'Send mass SMS warning to all customers about the scam', impact: 'Prevents 95% of potential victims', risk: 'none' },
        { solution: 'Block reported phishing domains at network level', impact: 'Stops ongoing attack immediately', risk: 'low' },
        { solution: 'Temporarily require 2FA for all online transactions', impact: 'Adds friction but prevents fraud', risk: 'medium' },
    ],
    'Mobile App Crash': [
        { solution: 'Roll back to previous stable app version', impact: 'Restores functionality within 5 minutes', risk: 'low' },
        { solution: 'Enable web fallback with enhanced mobile UI', impact: 'Provides alternative access path', risk: 'none' },
        { solution: 'Deploy hotfix and push emergency update', impact: 'Permanent fix within 2 hours', risk: 'medium' },
    ],
    'default': [
        { solution: 'Assign dedicated crisis response team immediately', impact: 'Ensures rapid coordinated response', risk: 'none' },
        { solution: 'Enable enhanced monitoring on affected systems', impact: 'Faster detection of related issues', risk: 'none' },
        { solution: 'Prepare public communication statement', impact: 'Manages reputation proactively', risk: 'low' },
    ]
}

function AIChatbot({ isOpen, onClose, alert, onApplySolution }) {
    const [messages, setMessages] = useState([])
    const [isTyping, setIsTyping] = useState(false)
    const [selectedSolution, setSelectedSolution] = useState(null)
    const [editedSolution, setEditedSolution] = useState('')
    const [isEditing, setIsEditing] = useState(false)
    const chatEndRef = useRef(null)

    // Scroll to bottom when messages change
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    // Initialize chat when alert changes
    useEffect(() => {
        if (alert && isOpen) {
            setMessages([])
            setSelectedSolution(null)
            setIsEditing(false)

            // Add initial context message
            setTimeout(() => {
                setMessages([{
                    id: 1,
                    type: 'system',
                    text: `🎯 **Crisis Context Loaded**\n\n**Type:** ${getAlertType(alert)}\n**Location:** ${getLocation(alert)}\n**Severity:** ${alert.impact?.severity_level || 'Unknown'}\n**Affected:** ${alert.impact?.affected_customers?.current || 0} customers`,
                }])
            }, 300)

            setTimeout(() => {
                setMessages(prev => [...prev, {
                    id: 2,
                    type: 'ai',
                    text: "I've analyzed this crisis. Click **Generate Solutions** when you're ready to see AI-recommended responses with impact analysis.",
                }])
            }, 800)
        }
    }, [alert, isOpen])

    const getAlertType = (alert) => {
        if (alert.issue_details?.type) return alert.issue_details.type
        if (alert.scam_details?.type) return alert.scam_details.type
        return 'Crisis Alert'
    }

    const getLocation = (alert) => {
        return alert.issue_details?.location || alert.platform || 'Multiple Locations'
    }

    const generateSolutions = async () => {
        setIsTyping(true)

        setMessages(prev => [...prev, {
            id: Date.now(),
            type: 'user',
            text: 'Generate AI-powered solutions for this crisis'
        }])

        try {
            // Call the backend API for real AI solutions
            const response = await fetch('http://localhost:5000/api/ai/solutions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ alert })
            })

            const data = await response.json()

            if (data.success && data.solutions) {
                const solutions = data.solutions.map(s => ({
                    ...s,
                    id: s.id || Math.random()
                }))

                await new Promise(r => setTimeout(r, 500)) // Brief pause for UX

                const generatedBy = data.generated_by || 'AI'
                const contextInfo = data.context ?
                    `\n\n📊 **Context**: ${data.context.alert_type} | Severity: ${data.context.severity}` : ''

                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    type: 'ai',
                    text: `🤖 **Generated by ${generatedBy}**\n\nBased on my analysis, here are **${solutions.length} recommended solutions**:${contextInfo}\n\nSelect one to see detailed impact analysis, or edit to customize.`,
                    solutions: solutions
                }])

                // Show note if using fallback
                if (data.note) {
                    setMessages(prev => [...prev, {
                        id: Date.now() + 2,
                        type: 'system',
                        text: `ℹ️ ${data.note}`
                    }])
                }
            } else {
                throw new Error('Failed to get solutions')
            }
        } catch (error) {
            console.error('Error fetching AI solutions:', error)

            // Fallback to local solutions if API fails
            const alertType = getAlertType(alert)
            const fallbackSolutions = AI_SOLUTIONS[alertType] || AI_SOLUTIONS['default']

            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                type: 'ai',
                text: `Based on my analysis, here are **${fallbackSolutions.length} recommended solutions** (offline mode):\n\nSelect one to see detailed impact analysis, or edit to customize.`,
                solutions: fallbackSolutions.map((s, i) => ({ ...s, id: i + 1 }))
            }])
        }

        setIsTyping(false)
    }

    const selectSolution = (solution) => {
        setSelectedSolution(solution)
        setEditedSolution(solution.solution)

        setMessages(prev => [...prev, {
            id: Date.now(),
            type: 'ai',
            text: `**Selected Solution:** ${solution.solution}\n\n📊 **Impact Analysis:**\n• ${solution.impact}\n• Risk Level: ${solution.risk.toUpperCase()}\n• Estimated Resolution: 15-30 minutes\n\nYou can **Edit** this solution or **Apply** it directly.`,
        }])
    }

    const handleApplySolution = () => {
        if (!selectedSolution) return

        const finalSolution = isEditing ? editedSolution : selectedSolution.solution

        setMessages(prev => [...prev, {
            id: Date.now(),
            type: 'system',
            text: `✅ **Solution Applied Successfully**\n\n"${finalSolution}"\n\nThe response team has been notified and actions are being executed.`,
        }])

        if (onApplySolution) {
            onApplySolution({
                alertId: alert.id,
                solution: finalSolution,
                impact: selectedSolution.impact,
                risk: selectedSolution.risk,
            })
        }

        setSelectedSolution(null)
        setIsEditing(false)
    }

    if (!isOpen) return null

    return (
        <div
            className="ai-chatbot-overlay"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="chatbot-title"
        >
            <div
                className="ai-chatbot-panel"
                onClick={e => e.stopPropagation()}
                role="document"
            >
                {/* Header */}
                <div className="chatbot-header">
                    <div className="chatbot-title">
                        <span className="chatbot-icon" aria-hidden="true">🤖</span>
                        <div>
                            <h3 id="chatbot-title">AI Crisis Assistant</h3>
                            <span className="chatbot-status" aria-live="polite">
                                <span className="status-dot" aria-hidden="true"></span>
                                {isTyping ? 'Analyzing...' : 'Online'}
                            </span>
                        </div>
                    </div>
                    <button
                        className="close-btn"
                        onClick={onClose}
                        aria-label="Close AI Assistant"
                    >
                        ×
                    </button>
                </div>

                {/* Chat Messages */}
                <div
                    className="chatbot-messages"
                    role="log"
                    aria-live="polite"
                    aria-label="Chat messages"
                >
                    {messages.map(msg => (
                        <div key={msg.id} className={`chat-message ${msg.type}`} role="article">
                            {msg.type === 'ai' && <span className="msg-avatar">🤖</span>}
                            {msg.type === 'user' && <span className="msg-avatar">👤</span>}
                            {msg.type === 'system' && <span className="msg-avatar">⚡</span>}

                            <div className="msg-content">
                                <p dangerouslySetInnerHTML={{
                                    __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>')
                                }} />

                                {/* Solution Cards */}
                                {msg.solutions && (
                                    <div className="solution-cards">
                                        {msg.solutions.map(sol => (
                                            <div
                                                key={sol.id}
                                                className={`solution-card ${selectedSolution?.id === sol.id ? 'selected' : ''}`}
                                                onClick={() => selectSolution(sol)}
                                            >
                                                <div className="solution-number">{sol.id}</div>
                                                <div className="solution-text">
                                                    <p>{sol.solution}</p>
                                                    <span className={`risk-badge ${sol.risk}`}>
                                                        {sol.risk} risk
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {isTyping && (
                        <div className="chat-message ai">
                            <span className="msg-avatar">🤖</span>
                            <div className="msg-content typing">
                                <span className="typing-dot"></span>
                                <span className="typing-dot"></span>
                                <span className="typing-dot"></span>
                            </div>
                        </div>
                    )}

                    <div ref={chatEndRef} />
                </div>

                {/* Edit Panel */}
                {selectedSolution && (
                    <div className="edit-panel">
                        <div className="edit-header">
                            <h4>✏️ Edit Solution</h4>
                            <button
                                className={`edit-toggle ${isEditing ? 'active' : ''}`}
                                onClick={() => setIsEditing(!isEditing)}
                            >
                                {isEditing ? 'Preview' : 'Edit'}
                            </button>
                        </div>
                        {isEditing ? (
                            <textarea
                                className="edit-textarea"
                                value={editedSolution}
                                onChange={e => setEditedSolution(e.target.value)}
                                placeholder="Customize the solution..."
                            />
                        ) : (
                            <p className="edit-preview">{editedSolution}</p>
                        )}
                    </div>
                )}

                {/* Action Buttons */}
                <div className="chatbot-actions">
                    {!selectedSolution && messages.length > 0 && !messages.some(m => m.solutions) && (
                        <button
                            className="btn btn-primary btn-large generate-btn"
                            onClick={generateSolutions}
                            disabled={isTyping}
                        >
                            {isTyping ? (
                                <><span className="spinner"></span> Analyzing...</>
                            ) : (
                                <>✨ Generate Solutions</>
                            )}
                        </button>
                    )}

                    {selectedSolution && (
                        <div className="action-row">
                            <button
                                className="btn btn-secondary"
                                onClick={() => { setSelectedSolution(null); setIsEditing(false) }}
                            >
                                ← Back
                            </button>
                            <button
                                className="btn btn-primary btn-large"
                                onClick={handleApplySolution}
                            >
                                ✓ Apply Solution
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default AIChatbot
