import { useState, useMemo, useEffect, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// UAE center coordinates
const UAE_CENTER = [24.4539, 54.3773]
const UAE_ZOOM = 7.5

// All major UAE banking locations for live feed simulation
const UAE_LOCATIONS = [
    { name: 'Dubai Mall', city: 'Dubai', coords: [25.1972, 55.2796], type: 'branch' },
    { name: 'JLT Cluster', city: 'Dubai', coords: [25.0657, 55.1403], type: 'atm' },
    { name: 'Marina Walk', city: 'Dubai', coords: [25.0760, 55.1380], type: 'branch' },
    { name: 'Business Bay', city: 'Dubai', coords: [25.1850, 55.2670], type: 'atm' },
    { name: 'DIFC', city: 'Dubai', coords: [25.2100, 55.2800], type: 'branch' },
    { name: 'Mall of Emirates', city: 'Dubai', coords: [25.1182, 55.2010], type: 'branch' },
    { name: 'Burj Khalifa Area', city: 'Dubai', coords: [25.1972, 55.2744], type: 'atm' },
    { name: 'Palm Jumeirah', city: 'Dubai', coords: [25.1124, 55.1390], type: 'branch' },
    { name: 'Deira City Centre', city: 'Dubai', coords: [25.2520, 55.3330], type: 'atm' },
    { name: 'Abu Dhabi Mall', city: 'Abu Dhabi', coords: [24.4949, 54.3823], type: 'branch' },
    { name: 'Yas Mall', city: 'Abu Dhabi', coords: [24.4887, 54.6076], type: 'branch' },
    { name: 'Abu Dhabi Corniche', city: 'Abu Dhabi', coords: [24.4672, 54.3218], type: 'atm' },
    { name: 'MBZ City', city: 'Abu Dhabi', coords: [24.3800, 54.5000], type: 'branch' },
    { name: 'Sharjah City Centre', city: 'Sharjah', coords: [25.3248, 55.3906], type: 'branch' },
    { name: 'Sharjah Waterfront', city: 'Sharjah', coords: [25.3579, 55.3880], type: 'atm' },
    { name: 'Al Ain Mall', city: 'Al Ain', coords: [24.2261, 55.7286], type: 'branch' },
    { name: 'Ajman City Centre', city: 'Ajman', coords: [25.4052, 55.4378], type: 'atm' },
    { name: 'Fujairah Mall', city: 'Fujairah', coords: [25.1288, 56.3264], type: 'branch' },
]

// Sample live feed messages
const POSITIVE_MESSAGES = [
    "Great service at the branch today! 👍",
    "My issue was resolved in minutes. Impressed!",
    "Love the new mobile app update ❤️",
    "Fastest loan approval ever!",
    "Excellent customer support on chat",
    "ATM experience was smooth and quick",
    "Thanks @Mashreq for great service!",
    "Best banking app in UAE 🔥",
    "Friendly staff at the branch",
    "Credit card delivered same day!",
]

const NEUTRAL_MESSAGES = [
    "Waiting at the branch...",
    "App update available today",
    "Anyone tried the new features?",
    "Branch hours question 🤔",
    "Checking my transaction history",
]

const MINOR_ISSUES = [
    { text: "App loading a bit slow today", severity: 'low' },
    { text: "Card reader took multiple tries", severity: 'low' },
    { text: "Long queue at this branch", severity: 'low' },
    { text: "Mobile app crashed once", severity: 'medium' },
    { text: "Transfer taking longer than usual", severity: 'medium' },
]

// Generate dynamic live feed markers
const generateLiveFeedMarkers = () => {
    const markers = []
    const now = new Date()

    // Shuffle and select random locations
    const shuffled = [...UAE_LOCATIONS].sort(() => Math.random() - 0.5)

    // Generate 5-8 positive markers
    const positiveCount = 5 + Math.floor(Math.random() * 4)
    for (let i = 0; i < positiveCount && i < shuffled.length; i++) {
        const loc = shuffled[i]
        markers.push({
            id: `pos-${Date.now()}-${i}`,
            type: 'positive',
            sentiment: 'positive',
            name: loc.name,
            location: loc.coords,
            city: loc.city,
            severity: 'positive',
            reports: 1 + Math.floor(Math.random() * 5),
            issue: POSITIVE_MESSAGES[Math.floor(Math.random() * POSITIVE_MESSAGES.length)],
            text: POSITIVE_MESSAGES[Math.floor(Math.random() * POSITIVE_MESSAGES.length)],
            platform: ['Twitter', 'Instagram', 'Facebook', 'Google Reviews'][Math.floor(Math.random() * 4)],
            timestamp: `${Math.floor(Math.random() * 30) + 1}m ago`,
            time: new Date(now - Math.random() * 1800000)
        })
    }

    // Generate 2-4 minor issue markers (shows monitoring capability)
    const issueCount = 2 + Math.floor(Math.random() * 3)
    for (let i = positiveCount; i < positiveCount + issueCount && i < shuffled.length; i++) {
        const loc = shuffled[i]
        const issue = MINOR_ISSUES[Math.floor(Math.random() * MINOR_ISSUES.length)]
        markers.push({
            id: `minor-${Date.now()}-${i}`,
            type: 'minor',
            sentiment: 'negative',
            name: loc.name,
            location: loc.coords,
            city: loc.city,
            severity: issue.severity,
            reports: 1 + Math.floor(Math.random() * 3),
            issue: issue.text,
            text: `"${issue.text}" - @user_${Math.floor(Math.random() * 9999)}`,
            platform: 'Twitter',
            timestamp: `${Math.floor(Math.random() * 20) + 1}m ago`,
            aiSuggestion: 'Monitoring - no action required yet',
            time: new Date(now - Math.random() * 1200000)
        })
    }

    return markers
}

// Create custom marker icons with pulse animation
const createCustomIcon = (type, severity) => {
    const colors = {
        'critical': '#e85a5a',
        'high': '#e87a2e',
        'medium': '#e8c77b',
        'low': '#6b8aff',
        'positive': '#4eca7a',
        'resolved': '#888888'
    }

    const icons = {
        'positive': '👍',
        'minor': '📝',
        'atm': '🏧',
        'scam': '⚠️',
        'payment': '💳',
        'branch': '🏦'
    }

    const color = colors[severity] || colors.low
    const icon = icons[type] || '📍'
    const showPulse = severity === 'critical' || severity === 'high'

    return L.divIcon({
        className: 'custom-marker',
        html: `
            <div class="map-marker severity-${severity}" style="--marker-color: ${color}">
                <span class="marker-icon">${icon}</span>
                ${showPulse ? '<div class="marker-pulse"></div>' : ''}
            </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -40]
    })
}

// Map animation component for smooth updates
function MapUpdater({ center, zoom }) {
    const map = useMap()
    useEffect(() => {
        map.setView(center, zoom, { animate: true })
    }, [center, zoom, map])
    return null
}

function CrisisMap({ alerts = [], setAlerts, crisisMode = false }) {
    const [liveFeedMarkers, setLiveFeedMarkers] = useState([])
    const [selectedMarker, setSelectedMarker] = useState(null)
    const [showModal, setShowModal] = useState(false)
    const [isResolving, setIsResolving] = useState(false)
    const [resolvedItems, setResolvedItems] = useState(new Set())
    const [notification, setNotification] = useState(null)
    const [mapMode, setMapMode] = useState('live') // 'live' or 'crisis'

    // Show notification
    const showNotification = (message, type = 'success') => {
        setNotification({ message, type })
        setTimeout(() => setNotification(null), 3500)
    }

    // Refresh live feed markers periodically
    useEffect(() => {
        // Initial load
        setLiveFeedMarkers(generateLiveFeedMarkers())

        // Refresh every 30 seconds for "live" feel
        const interval = setInterval(() => {
            if (mapMode === 'live') {
                setLiveFeedMarkers(generateLiveFeedMarkers())
            }
        }, 30000)

        return () => clearInterval(interval)
    }, [mapMode])

    // Switch modes based on active crisis alerts
    useEffect(() => {
        const activeAlerts = alerts.filter(a =>
            a.status === 'pending' || a.status === 'verified'
        )

        if (activeAlerts.length > 0) {
            setMapMode('crisis')
        } else {
            setMapMode('live')
            // Regenerate live markers when returning to live mode
            setLiveFeedMarkers(generateLiveFeedMarkers())
        }
    }, [alerts])

    // Convert alerts to map markers
    const alertMarkers = useMemo(() => {
        return alerts
            .filter(a => (a.status === 'pending' || a.status === 'verified') && !resolvedItems.has(a.id))
            .map(alert => ({
                id: alert.id,
                alertId: alert.id,
                type: alert.type === 'SCAM_ALERT' ? 'scam' :
                    alert.issue_details?.type?.toLowerCase().includes('atm') ? 'atm' : 'payment',
                name: alert.issue_details?.location || alert.scam_details?.type || 'Alert Location',
                location: alert.issue_details?.coordinates ||
                    [UAE_LOCATIONS[Math.floor(Math.random() * UAE_LOCATIONS.length)].coords[0],
                    UAE_LOCATIONS[Math.floor(Math.random() * UAE_LOCATIONS.length)].coords[1]],
                city: alert.issue_details?.location?.split(', ')[1] || 'UAE',
                severity: alert.confidence > 0.85 ? 'critical' :
                    alert.confidence > 0.7 ? 'high' : 'medium',
                reports: alert.impact?.affected_customers?.current || 5,
                issue: alert.issue_details?.description || alert.scam_details?.description || 'Issue detected',
                text: alert.source_posts?.[0]?.text || 'Multiple reports received',
                platform: alert.platform || 'Social Media',
                timestamp: 'Just now',
                fromAlert: true,
                aiSuggestion: 'AI analysis available - click for recommended actions'
            }))
    }, [alerts, resolvedItems])

    // Combined markers based on mode
    const displayMarkers = useMemo(() => {
        if (mapMode === 'crisis' && alertMarkers.length > 0) {
            // In crisis mode, show crisis alerts + some positive background
            const positiveBackground = liveFeedMarkers
                .filter(m => m.sentiment === 'positive')
                .slice(0, 3) // Keep a few positive for context
            return [...alertMarkers, ...positiveBackground]
        } else {
            // Normal mode - show live feed
            return liveFeedMarkers.filter(m => !resolvedItems.has(m.id))
        }
    }, [mapMode, alertMarkers, liveFeedMarkers, resolvedItems])

    const handleMarkerClick = (marker) => {
        setSelectedMarker(marker)
        setShowModal(true)
    }

    const handleResolve = async () => {
        setIsResolving(true)
        await new Promise(resolve => setTimeout(resolve, 1500))

        setResolvedItems(prev => new Set([...prev, selectedMarker.id]))

        // Update alert status if it's from alerts
        if (selectedMarker.fromAlert && setAlerts) {
            setAlerts(prev => prev.map(a =>
                a.id === selectedMarker.alertId ? { ...a, status: 'resolved' } : a
            ))
        }

        showNotification('✅ Issue resolved successfully!', 'success')
        setIsResolving(false)
        setShowModal(false)
    }

    const handleDismiss = () => {
        setResolvedItems(prev => new Set([...prev, selectedMarker.id]))
        showNotification('Issue dismissed', 'info')
        setShowModal(false)
    }

    // Stats for legend
    const stats = useMemo(() => {
        const s = { critical: 0, high: 0, medium: 0, low: 0, positive: 0 }
        displayMarkers.forEach(m => {
            if (m.severity === 'positive' || m.sentiment === 'positive') s.positive++
            else if (s[m.severity] !== undefined) s[m.severity]++
        })
        return s
    }, [displayMarkers])

    return (
        <div className="page crisis-map-page">
            {/* Notification */}
            {notification && (
                <div className={`map-notification ${notification.type}`}>
                    {notification.message}
                </div>
            )}

            {/* Page Header */}
            <div className="page-header">
                <div className="page-title-section">
                    <h1 className="page-title">
                        {mapMode === 'crisis' ? '🚨 UAE Crisis Map' : '🗺️ UAE Live Monitor'}
                    </h1>
                    <p className="page-subtitle">
                        {mapMode === 'crisis'
                            ? `⚠️ ${alertMarkers.length} active crisis alert${alertMarkers.length !== 1 ? 's' : ''} detected`
                            : `📡 Real-time monitoring across ${displayMarkers.length} locations`}
                    </p>
                </div>

                {/* Mode indicator */}
                <div className={`mode-indicator ${mapMode}`}>
                    <span className="mode-dot"></span>
                    {mapMode === 'crisis' ? 'CRISIS MODE' : 'LIVE MONITORING'}
                </div>

                <div className="map-legend">
                    {stats.positive > 0 && (
                        <div className="legend-item positive">
                            <span className="legend-dot"></span>
                            Positive ({stats.positive})
                        </div>
                    )}
                    {stats.critical > 0 && (
                        <div className="legend-item critical">
                            <span className="legend-dot"></span>
                            Critical ({stats.critical})
                        </div>
                    )}
                    {stats.high > 0 && (
                        <div className="legend-item high">
                            <span className="legend-dot"></span>
                            High ({stats.high})
                        </div>
                    )}
                    {(stats.medium > 0 || stats.low > 0) && (
                        <div className="legend-item low">
                            <span className="legend-dot"></span>
                            Minor ({stats.medium + stats.low})
                        </div>
                    )}
                </div>
            </div>

            {/* Map Container */}
            <div className="map-container">
                <MapContainer
                    center={UAE_CENTER}
                    zoom={UAE_ZOOM}
                    className="uae-map"
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer
                        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                        attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                    />

                    {displayMarkers.map(marker => (
                        <Marker
                            key={marker.id}
                            position={marker.location}
                            icon={createCustomIcon(marker.type, marker.severity)}
                            eventHandlers={{
                                click: () => handleMarkerClick(marker)
                            }}
                        >
                            <Popup className="crisis-popup">
                                <div className="popup-header">
                                    <span className={`severity-badge ${marker.severity}`}>
                                        {marker.severity === 'positive' ? '👍 POSITIVE' : marker.severity.toUpperCase()}
                                    </span>
                                    <span className="popup-time">{marker.timestamp}</span>
                                </div>
                                <h4>{marker.name}</h4>
                                <p>{marker.issue}</p>
                                {marker.text && <p className="popup-quote">"{marker.text}"</p>}
                                <div className="popup-stats">
                                    <span>📍 {marker.city}</span>
                                    <span>📢 {marker.reports} mention{marker.reports !== 1 ? 's' : ''}</span>
                                    <span>📱 {marker.platform}</span>
                                </div>
                            </Popup>
                        </Marker>
                    ))}

                    {/* Heatmap circles for crisis areas */}
                    {mapMode === 'crisis' && alertMarkers.map(marker => (
                        <Circle
                            key={`circle-${marker.id}`}
                            center={marker.location}
                            radius={5000}
                            pathOptions={{
                                color: marker.severity === 'critical' ? '#e85a5a' : '#e87a2e',
                                fillColor: marker.severity === 'critical' ? '#e85a5a' : '#e87a2e',
                                fillOpacity: 0.15,
                                weight: 1
                            }}
                        />
                    ))}
                </MapContainer>

                {/* Floating stats panel */}
                <div className="map-stats-overlay">
                    <div className="stat-item">
                        <span className="stat-value">{displayMarkers.length}</span>
                        <span className="stat-label">Active Points</span>
                    </div>
                    <div className="stat-item positive">
                        <span className="stat-value">{stats.positive}</span>
                        <span className="stat-label">Positive</span>
                    </div>
                    <div className="stat-item negative">
                        <span className="stat-value">{stats.critical + stats.high + stats.medium + stats.low}</span>
                        <span className="stat-label">Monitoring</span>
                    </div>
                </div>
            </div>

            {/* Live Feed Panel */}
            <div className="crisis-list-panel">
                <div className="panel-header-row">
                    <h3>
                        {mapMode === 'crisis' ? '🚨 Active Alerts' : '📡 Live Feed'}
                        <span className="count-badge">{displayMarkers.length}</span>
                    </h3>
                    <button
                        className="refresh-btn"
                        onClick={() => setLiveFeedMarkers(generateLiveFeedMarkers())}
                        title="Refresh feed"
                    >
                        🔄
                    </button>
                </div>
                <div className="crisis-list">
                    {displayMarkers.length === 0 ? (
                        <div className="empty-list">
                            <span>✨</span>
                            <p>All clear - no active issues!</p>
                        </div>
                    ) : (
                        displayMarkers.map(marker => (
                            <div
                                key={marker.id}
                                className={`crisis-list-item ${selectedMarker?.id === marker.id ? 'selected' : ''} ${marker.sentiment === 'positive' ? 'positive' : ''}`}
                                onClick={() => handleMarkerClick(marker)}
                            >
                                <div className={`crisis-indicator ${marker.severity}`}></div>
                                <div className="crisis-info">
                                    <h4>{marker.name}</h4>
                                    <p>{marker.issue}</p>
                                    <span className="platform-tag">{marker.platform}</span>
                                </div>
                                <div className="crisis-meta">
                                    <span className="crisis-time">{marker.timestamp}</span>
                                    {marker.fromAlert && <span className="alert-badge">Alert</span>}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Detail Modal */}
            {showModal && selectedMarker && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal ai-solution-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-title-section">
                                <span className={`severity-badge large ${selectedMarker.severity}`}>
                                    {selectedMarker.severity === 'positive' ? '👍 POSITIVE' : selectedMarker.severity.toUpperCase()}
                                </span>
                                <h2>{selectedMarker.name}</h2>
                            </div>
                            <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
                        </div>

                        <div className="modal-body">
                            {/* Details */}
                            <div className="solution-section">
                                <h3>📋 Details</h3>
                                <div className="detail-grid">
                                    <div className="detail-item">
                                        <span className="detail-label">Location</span>
                                        <span className="detail-value">{selectedMarker.city}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Platform</span>
                                        <span className="detail-value">{selectedMarker.platform}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Mentions</span>
                                        <span className="detail-value">{selectedMarker.reports}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Time</span>
                                        <span className="detail-value">{selectedMarker.timestamp}</span>
                                    </div>
                                </div>
                                <div className="issue-description">
                                    <strong>Feedback:</strong> {selectedMarker.issue}
                                </div>
                                {selectedMarker.text && (
                                    <div className="issue-quote">
                                        <em>"{selectedMarker.text}"</em>
                                    </div>
                                )}
                            </div>

                            {/* AI Suggestion (for non-positive) */}
                            {selectedMarker.severity !== 'positive' && selectedMarker.aiSuggestion && (
                                <div className="solution-section ai-solution">
                                    <h3>🤖 AI Recommendation</h3>
                                    <div className="ai-solution-box">
                                        <div className="ai-icon">🤖</div>
                                        <p>{selectedMarker.aiSuggestion}</p>
                                    </div>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="solution-actions">
                                {selectedMarker.severity === 'positive' ? (
                                    <button
                                        className="btn btn-success btn-large"
                                        onClick={() => setShowModal(false)}
                                    >
                                        👍 Great Feedback! Continue Monitoring
                                    </button>
                                ) : (
                                    <>
                                        <button
                                            className="btn btn-primary btn-large"
                                            onClick={handleResolve}
                                            disabled={isResolving}
                                        >
                                            {isResolving ? (
                                                <><span className="spinner"></span> Resolving...</>
                                            ) : (
                                                <>✓ Mark as Resolved</>
                                            )}
                                        </button>
                                        <button
                                            className="btn btn-secondary"
                                            onClick={handleDismiss}
                                        >
                                            Dismiss
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default CrisisMap
