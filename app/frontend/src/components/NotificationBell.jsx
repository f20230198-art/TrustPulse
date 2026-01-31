import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function NotificationBell({ alerts, onAlertClick }) {
    const [showDropdown, setShowDropdown] = useState(false)
    const [hasNewAlerts, setHasNewAlerts] = useState(false)
    const [lastAlertCount, setLastAlertCount] = useState(0)
    const navigate = useNavigate()

    const pendingAlerts = (alerts || []).filter(a => a.status === 'pending')
    const unreadCount = Math.min(pendingAlerts.length, 99)

    // Detect new alerts
    useEffect(() => {
        if (pendingAlerts.length > lastAlertCount) {
            setHasNewAlerts(true)
            // Optional: Play notification sound
            try {
                const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleEU0WYi619Ocv1UoQ3a879C1d4gxNGlw0OXawoE8SjZSqOrlKhRF')
                audio.volume = 0.3
                audio.play().catch(() => { }) // Handle autoplay restrictions
            } catch (e) { }
        }
        setLastAlertCount(pendingAlerts.length)
    }, [pendingAlerts.length, lastAlertCount])

    const getTimeAgo = (timestamp) => {
        if (!timestamp) return 'Just now'
        const now = new Date()
        const date = new Date(timestamp)
        const seconds = Math.floor((now - date) / 1000)
        if (seconds < 60) return 'Just now'
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
        return `${Math.floor(seconds / 86400)}d ago`
    }

    // Handle clicking on a notification
    const handleNotificationClick = (alert) => {
        setShowDropdown(false)
        // Navigate to Alerts Hub
        navigate('/alerts')
        // If there's a callback to select the alert, call it
        if (onAlertClick) {
            onAlertClick(alert)
        }
    }

    return (
        <div className="notification-bell-container">
            <button
                className={`notification-bell ${hasNewAlerts ? 'ringing' : ''}`}
                onClick={() => { setShowDropdown(!showDropdown); setHasNewAlerts(false) }}
            >
                <span className="bell-icon">🔔</span>
                {unreadCount > 0 && (
                    <span className="notification-badge">{unreadCount}</span>
                )}
            </button>

            {showDropdown && (
                <div className="notification-dropdown">
                    <div className="dropdown-header">
                        <h4>Notifications</h4>
                        <span className="alert-count">{unreadCount} new</span>
                    </div>
                    <div className="notification-list">
                        {pendingAlerts.length === 0 ? (
                            <div className="empty-notifications">
                                <span>✨</span>
                                <p>All caught up!</p>
                            </div>
                        ) : (
                            pendingAlerts.slice(0, 5).map(alert => (
                                <div
                                    key={alert.id}
                                    className={`notification-item ${alert.impact?.severity_level || 'medium'} clickable`}
                                    onClick={() => handleNotificationClick(alert)}
                                >
                                    <span className="notif-icon">
                                        {alert.type === 'SCAM_ALERT' ? '🛡️' : '⚠️'}
                                    </span>
                                    <div className="notif-content">
                                        <p className="notif-text">
                                            {alert.issue_details?.type || alert.scam_details?.type || 'New Alert'}
                                        </p>
                                        <span className="notif-time">{getTimeAgo(alert.timestamp)}</span>
                                    </div>
                                    <span className="notif-arrow">→</span>
                                </div>
                            ))
                        )}
                    </div>
                    {pendingAlerts.length > 0 && (
                        <div className="dropdown-footer clickable" onClick={() => { setShowDropdown(false); navigate('/alerts') }}>
                            <span>View all alerts →</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default NotificationBell
