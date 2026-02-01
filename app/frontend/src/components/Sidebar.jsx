import { NavLink } from 'react-router-dom'
import { useState } from 'react'

function Sidebar({ alertCount = 0, onTriggerCrisis, onStartWalkthrough }) {
    const [collapsed, setCollapsed] = useState(false)
    const [clickCount, setClickCount] = useState(0)
    const [showHint, setShowHint] = useState(false)

    const navItems = [
        { path: '/', icon: '🏠', label: 'Command Center', badge: null },
        { path: '/alerts', icon: '🚨', label: 'Alerts Hub', badge: alertCount > 0 ? alertCount : null },
        { path: '/map', icon: '🗺️', label: 'Crisis Map', badge: null },
        { path: '/analytics', icon: '📊', label: 'Analytics', badge: null },
        { path: '/crisis', icon: '🎯', label: 'War Room', badge: null },
        { path: '/reports', icon: '📄', label: 'Reports', badge: null },
    ]

    // Secret crisis trigger - click logo 3 times
    const handleLogoClick = () => {
        const newCount = clickCount + 1
        setClickCount(newCount)

        if (newCount === 2) {
            setShowHint(true)
            setTimeout(() => setShowHint(false), 2000)
        }

        if (newCount >= 3) {
            // Trigger crisis simulation
            if (onTriggerCrisis) {
                onTriggerCrisis()
            }
            setClickCount(0)
            setShowHint(false)
        }

        // Reset after 3 seconds of no clicks
        setTimeout(() => {
            setClickCount(prev => prev === newCount ? 0 : prev)
        }, 3000)
    }

    return (
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
            {/* Logo Section - Click to trigger crisis */}
            <div className="sidebar-header">
                <div
                    className="sidebar-logo"
                    onClick={handleLogoClick}
                    style={{ cursor: 'pointer' }}
                    title="TrustPulse Crisis Intelligence"
                >
                    <img
                        src="/trustpulse-logo.png"
                        alt="TrustPulse"
                        className="logo-image"
                    />
                    {!collapsed && (
                        <div className="logo-text">
                            <span className="logo-title">TrustPulse</span>
                            <span className="logo-subtitle">Crisis Intelligence</span>
                        </div>
                    )}
                </div>
                <button
                    className="sidebar-toggle"
                    onClick={() => setCollapsed(!collapsed)}
                    aria-label="Toggle sidebar"
                >
                    {collapsed ? '→' : '←'}
                </button>

                {/* Secret hint */}
                {showHint && (
                    <div className="crisis-hint">
                        🔥 One more click...
                    </div>
                )}
            </div>

            {/* Walkthrough Button - Golden */}
            {!collapsed && (
                <button
                    className="walkthrough-btn-sidebar"
                    onClick={onStartWalkthrough}
                    aria-label="Start interactive walkthrough"
                >
                    <span className="btn-icon">🚀</span>
                    <span>Start Walkthrough</span>
                </button>
            )}
            {collapsed && (
                <button
                    className="walkthrough-btn-sidebar collapsed"
                    onClick={onStartWalkthrough}
                    aria-label="Start interactive walkthrough"
                    title="Start Walkthrough"
                    style={{ padding: '0.75rem', justifyContent: 'center' }}
                >
                    <span className="btn-icon">🚀</span>
                </button>
            )}

            {/* Navigation */}
            <nav className="sidebar-nav">
                {navItems.map(item => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `nav-item ${isActive ? 'active' : ''}`
                        }
                    >
                        <span className="nav-icon">{item.icon}</span>
                        {!collapsed && (
                            <>
                                <span className="nav-label">{item.label}</span>
                                {item.badge && (
                                    <span className="nav-badge">{item.badge}</span>
                                )}
                            </>
                        )}
                        {collapsed && item.badge && (
                            <span className="nav-badge-mini">{item.badge}</span>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Bottom Section */}
            <div className="sidebar-footer">
                <div className="sidebar-status">
                    <span className={`status-indicator ${alertCount > 0 ? 'alert' : 'online'}`}></span>
                    {!collapsed && <span className="status-text">{alertCount > 0 ? 'Crisis Active' : 'Monitoring'}</span>}
                </div>
                {!collapsed && (
                    <div className="sidebar-version">
                        v2.0 • Hackathon Build
                    </div>
                )}
            </div>
        </aside>
    )
}

export default Sidebar
