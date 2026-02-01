import { useState, useMemo } from 'react'

function AlertsHub({ alerts, onAlertClick, onAction, onOpenAIChat, setAlerts }) {
    const [view, setView] = useState('table') // 'table', 'kanban'
    const [searchQuery, setSearchQuery] = useState('')
    const [filterType, setFilterType] = useState('all')
    const [filterSeverity, setFilterSeverity] = useState('all')
    const [filterStatus, setFilterStatus] = useState('active') // 'active' hides resolved
    const [sortBy, setSortBy] = useState('time')
    const [notification, setNotification] = useState(null)

    // Show notification popup
    const showNotification = (message, type = 'success') => {
        setNotification({ message, type })
        setTimeout(() => setNotification(null), 3000)
    }

    // Handle Verify - shows verified status
    const handleVerify = (e, alertId) => {
        e.stopPropagation()
        if (setAlerts) {
            setAlerts(prev => prev.map(a =>
                a.id === alertId ? { ...a, status: 'verified' } : a
            ))
        }
        showNotification('✅ Alert verified and flagged for review', 'success')
        onAction?.(alertId, 'verify')
    }

    // Handle Escalate - shows popup then removes after delay
    const handleEscalate = (e, alertId) => {
        e.stopPropagation()
        showNotification('🚨 Crisis escalated to senior management!', 'warning')

        // Remove from list after 2 seconds
        setTimeout(() => {
            if (setAlerts) {
                setAlerts(prev => prev.map(a =>
                    a.id === alertId ? { ...a, status: 'escalated' } : a
                ))
            }
            showNotification('Crisis handled and resolved', 'success')
        }, 2000)

        onAction?.(alertId, 'escalate')
    }

    // Handle Dismiss - removes immediately
    const handleDismiss = (e, alertId) => {
        e.stopPropagation()
        if (setAlerts) {
            setAlerts(prev => prev.map(a =>
                a.id === alertId ? { ...a, status: 'dismissed' } : a
            ))
        }
        showNotification('Alert dismissed', 'info')
        onAction?.(alertId, 'dismiss')
    }

    const filteredAlerts = useMemo(() => {
        let result = [...(alerts || [])]

        // Filter out resolved/dismissed/escalated by default
        if (filterStatus === 'active') {
            result = result.filter(alert =>
                !['dismissed', 'escalated', 'resolved'].includes(alert.status)
            )
        }

        // Filter by search
        if (searchQuery) {
            const query = searchQuery.toLowerCase()
            result = result.filter(alert =>
                alert.id?.toLowerCase().includes(query) ||
                alert.issue_details?.type?.toLowerCase().includes(query) ||
                alert.scam_details?.type?.toLowerCase().includes(query)
            )
        }

        // Filter by type
        if (filterType !== 'all') {
            result = result.filter(alert => {
                if (filterType === 'pulse') return alert.type === 'PULSE_ALERT'
                if (filterType === 'scam') return alert.type === 'SCAM_ALERT'
                return true
            })
        }

        // Filter by severity/confidence
        if (filterSeverity !== 'all') {
            result = result.filter(alert => {
                const conf = alert.confidence || 0
                if (filterSeverity === 'critical') return conf > 0.85
                if (filterSeverity === 'high') return conf > 0.7 && conf <= 0.85
                if (filterSeverity === 'medium') return conf > 0.5 && conf <= 0.7
                if (filterSeverity === 'low') return conf <= 0.5
                return true
            })
        }

        // Sort
        result.sort((a, b) => {
            if (sortBy === 'confidence') return (b.confidence || 0) - (a.confidence || 0)
            if (sortBy === 'status') return (a.status || '').localeCompare(b.status || '')
            return 0 // Default: keep original order (time)
        })

        return result
    }, [alerts, searchQuery, filterType, filterSeverity, filterStatus, sortBy])

    const alertsByStatus = useMemo(() => ({
        pending: filteredAlerts.filter(a => a.status === 'pending'),
        verified: filteredAlerts.filter(a => a.status === 'verified'),
        resolved: filteredAlerts.filter(a => ['dismissed', 'escalated'].includes(a.status))
    }), [filteredAlerts])

    const getSeverityLevel = (confidence) => {
        if (confidence > 0.85) return 'critical'
        if (confidence > 0.7) return 'high'
        if (confidence > 0.5) return 'medium'
        return 'low'
    }

    return (
        <div className="page alerts-hub">
            {/* Notification Popup */}
            {notification && (
                <div className={`alert-notification ${notification.type}`}>
                    {notification.message}
                </div>
            )}

            {/* Page Header */}
            <div className="page-header">
                <div className="page-title-section">
                    <h1 className="page-title">🚨 Alerts Hub</h1>
                    <p className="page-subtitle">Manage and respond to detected threats</p>
                </div>
                <div className="view-toggle">
                    <button
                        className={`toggle-btn ${view === 'table' ? 'active' : ''}`}
                        onClick={() => setView('table')}
                    >
                        📋 Table
                    </button>
                    <button
                        className={`toggle-btn ${view === 'kanban' ? 'active' : ''}`}
                        onClick={() => setView('kanban')}
                    >
                        📊 Kanban
                    </button>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="filters-bar">
                <div className="search-box">
                    <span className="search-icon">🔍</span>
                    <input
                        type="text"
                        placeholder="Search alerts..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="filter-group">
                    <select value={filterType} onChange={e => setFilterType(e.target.value)}>
                        <option value="all">All Types</option>
                        <option value="pulse">Pulse Alerts</option>
                        <option value="scam">Scam Alerts</option>
                    </select>
                    <select value={filterSeverity} onChange={e => setFilterSeverity(e.target.value)}>
                        <option value="all">All Severity</option>
                        <option value="critical">Critical (85%+)</option>
                        <option value="high">High (70-85%)</option>
                        <option value="medium">Medium (50-70%)</option>
                        <option value="low">Low (&lt;50%)</option>
                    </select>
                    <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                        <option value="active">Active Only</option>
                        <option value="all">Show All</option>
                    </select>
                    <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
                        <option value="time">Sort: Latest</option>
                        <option value="confidence">Sort: Confidence</option>
                        <option value="status">Sort: Status</option>
                    </select>
                </div>
                <div className="result-count">
                    {filteredAlerts.length} alert{filteredAlerts.length !== 1 ? 's' : ''}
                </div>
            </div>

            {/* Table View */}
            {view === 'table' && (
                <div className="alerts-table-container">
                    <table className="alerts-table">
                        <thead>
                            <tr>
                                <th>Status</th>
                                <th>Alert ID</th>
                                <th>Type</th>
                                <th>Issue</th>
                                <th>Confidence</th>
                                <th>Affected</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAlerts.length === 0 ? (
                                <tr className="empty-row">
                                    <td colSpan="7">
                                        <div className="empty-state">
                                            <span className="empty-icon">✨</span>
                                            <p>No alerts match your filters</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredAlerts.map(alert => (
                                    <tr key={alert.id} onClick={() => onAlertClick?.(alert)}>
                                        <td>
                                            <span className={`status-badge ${alert.status}`}>
                                                {alert.status}
                                            </span>
                                        </td>
                                        <td className="alert-id">
                                            <code>{alert.id?.slice(0, 12)}...</code>
                                        </td>
                                        <td>
                                            <span className={`type-badge ${alert.type === 'SCAM_ALERT' ? 'scam' : 'pulse'}`}>
                                                {alert.type === 'SCAM_ALERT' ? '🛡️ Scam' : '⚠️ Pulse'}
                                            </span>
                                        </td>
                                        <td>
                                            {alert.issue_details?.type || alert.scam_details?.type || 'Unknown'}
                                        </td>
                                        <td>
                                            <div className={`confidence-bar ${getSeverityLevel(alert.confidence)}`}>
                                                <div
                                                    className="confidence-fill"
                                                    style={{ width: `${(alert.confidence || 0) * 100}%` }}
                                                ></div>
                                                <span className="confidence-text">{Math.round((alert.confidence || 0) * 100)}%</span>
                                            </div>
                                        </td>
                                        <td>
                                            {alert.impact?.affected_customers?.potential || alert.damage_assessment?.current_victims || '?'}
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    className="alert-ai-btn"
                                                    onClick={e => { e.stopPropagation(); onOpenAIChat?.(alert) }}
                                                    title="Get AI Solution"
                                                >
                                                    🤖 AI
                                                </button>
                                                <button
                                                    className={`action-btn small ${alert.status === 'verified' ? 'verified' : 'success'}`}
                                                    onClick={e => handleVerify(e, alert.id)}
                                                    title="Verify"
                                                    disabled={alert.status === 'verified'}
                                                >
                                                    {alert.status === 'verified' ? '✓ Verified' : '✓'}
                                                </button>
                                                <button
                                                    className="action-btn small warning"
                                                    onClick={e => handleEscalate(e, alert.id)}
                                                    title="Escalate"
                                                >
                                                    🚨
                                                </button>
                                                <button
                                                    className="action-btn small secondary"
                                                    onClick={e => handleDismiss(e, alert.id)}
                                                    title="Dismiss"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Kanban View */}
            {view === 'kanban' && (
                <div className="kanban-board">
                    <div className="kanban-column pending">
                        <div className="kanban-header">
                            <h3>⏳ Pending</h3>
                            <span className="column-count">{alertsByStatus.pending.length}</span>
                        </div>
                        <div className="kanban-cards">
                            {alertsByStatus.pending.map(alert => (
                                <div
                                    key={alert.id}
                                    className="kanban-card"
                                    onClick={() => onAlertClick?.(alert)}
                                >
                                    <div className="kanban-card-header">
                                        <span className={`severity-dot ${getSeverityLevel(alert.confidence)}`}></span>
                                        <span className="kanban-type">
                                            {alert.type === 'SCAM_ALERT' ? '🛡️' : '⚠️'}
                                        </span>
                                    </div>
                                    <p className="kanban-issue">
                                        {alert.issue_details?.type || alert.scam_details?.type || 'Unknown Issue'}
                                    </p>
                                    <div className="kanban-meta">
                                        <span>{Math.round((alert.confidence || 0) * 100)}%</span>
                                    </div>
                                    <div className="kanban-actions">
                                        <button
                                            className="action-btn mini success"
                                            onClick={e => handleVerify(e, alert.id)}
                                        >✓</button>
                                        <button
                                            className="action-btn mini warning"
                                            onClick={e => handleEscalate(e, alert.id)}
                                        >🚨</button>
                                        <button
                                            className="action-btn mini secondary"
                                            onClick={e => handleDismiss(e, alert.id)}
                                        >×</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="kanban-column verified">
                        <div className="kanban-header">
                            <h3>✅ Verified</h3>
                            <span className="column-count">{alertsByStatus.verified.length}</span>
                        </div>
                        <div className="kanban-cards">
                            {alertsByStatus.verified.map(alert => (
                                <div
                                    key={alert.id}
                                    className="kanban-card verified"
                                    onClick={() => onAlertClick?.(alert)}
                                >
                                    <div className="kanban-card-header">
                                        <span className={`severity-dot ${getSeverityLevel(alert.confidence)}`}></span>
                                        <span className="kanban-type">
                                            {alert.type === 'SCAM_ALERT' ? '🛡️' : '⚠️'}
                                        </span>
                                    </div>
                                    <p className="kanban-issue">
                                        {alert.issue_details?.type || alert.scam_details?.type || 'Unknown Issue'}
                                    </p>
                                    <div className="kanban-meta">
                                        <span>{Math.round((alert.confidence || 0) * 100)}%</span>
                                    </div>
                                    <div className="kanban-actions">
                                        <button
                                            className="action-btn mini warning"
                                            onClick={e => handleEscalate(e, alert.id)}
                                        >🚨 Escalate</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="kanban-column resolved">
                        <div className="kanban-header">
                            <h3>🎉 Resolved</h3>
                            <span className="column-count">{alertsByStatus.resolved.length}</span>
                        </div>
                        <div className="kanban-cards">
                            {alertsByStatus.resolved.map(alert => (
                                <div
                                    key={alert.id}
                                    className="kanban-card resolved"
                                    onClick={() => onAlertClick?.(alert)}
                                >
                                    <div className="kanban-card-header">
                                        <span className="status-icon">✓</span>
                                        <span className="kanban-type">
                                            {alert.type === 'SCAM_ALERT' ? '🛡️' : '⚠️'}
                                        </span>
                                    </div>
                                    <p className="kanban-issue">
                                        {alert.issue_details?.type || alert.scam_details?.type || 'Unknown Issue'}
                                    </p>
                                    <div className="resolved-badge">
                                        {alert.status === 'escalated' ? 'Escalated & Resolved' : 'Dismissed'}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AlertsHub
