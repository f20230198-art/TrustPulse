import { useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// UAE center coordinates
const UAE_CENTER = [24.4539, 54.3773]
const UAE_ZOOM = 7

// Sample crisis locations in UAE
const crisisLocations = [
    {
        id: 1,
        type: 'atm',
        name: 'Dubai Mall ATM',
        location: [25.1972, 55.2744],
        city: 'Dubai',
        severity: 'high',
        reports: 12,
        issue: 'Cash dispensing failure',
        aiSolution: 'Schedule immediate technician dispatch. Temporary signage recommended. Alternative ATM located 200m at Gate 3.',
        timestamp: '10 mins ago'
    },
    {
        id: 2,
        type: 'scam',
        name: 'JLT Area',
        location: [25.0717, 55.1406],
        city: 'Dubai',
        severity: 'critical',
        reports: 28,
        issue: 'Phishing SMS campaign',
        aiSolution: 'Initiate SMS blast warning to customers in area. Flag phone numbers in fraud database. Coordinate with Etisalat/Du for blocking.',
        timestamp: '15 mins ago'
    },
    {
        id: 3,
        type: 'atm',
        name: 'Abu Dhabi Mall ATM',
        location: [24.4949, 54.3823],
        city: 'Abu Dhabi',
        severity: 'medium',
        reports: 5,
        issue: 'Slow transaction processing',
        aiSolution: 'Remote diagnostic initiated. Network latency detected. Backend team notified for cache clear.',
        timestamp: '25 mins ago'
    },
    {
        id: 4,
        type: 'payment',
        name: 'Sharjah City Centre',
        location: [25.3248, 55.3906],
        city: 'Sharjah',
        severity: 'medium',
        reports: 8,
        issue: 'POS failures at multiple stores',
        aiSolution: 'POS network connectivity issue identified. Merchants advised to use manual authorization. Tech team ETA: 45 mins.',
        timestamp: '30 mins ago'
    },
    {
        id: 5,
        type: 'scam',
        name: 'Marina Walk',
        location: [25.0805, 55.1403],
        city: 'Dubai',
        severity: 'high',
        reports: 15,
        issue: 'Fake QR code scam',
        aiSolution: 'Alert security team. Issue customer warning via app notification. Deploy awareness message on social media.',
        timestamp: '1 hour ago'
    },
    {
        id: 6,
        type: 'atm',
        name: 'Yas Mall ATM',
        location: [24.4887, 54.6076],
        city: 'Abu Dhabi',
        severity: 'low',
        reports: 3,
        issue: 'Receipt printer malfunction',
        aiSolution: 'Non-critical issue. Schedule maintenance for next business day. ATM remains operational.',
        timestamp: '2 hours ago'
    },
    {
        id: 7,
        type: 'payment',
        name: 'Al Ain Mall',
        location: [24.2261, 55.7286],
        city: 'Al Ain',
        severity: 'medium',
        reports: 6,
        issue: 'Card reader errors',
        aiSolution: 'Firmware update required. Remote update scheduled for 2 AM. Temporary workaround: contactless payments.',
        timestamp: '3 hours ago'
    }
]

// Create custom marker icons
const createCustomIcon = (type, severity) => {
    const colors = {
        'critical': '#e85a5a',
        'high': '#e87a2e',
        'medium': '#e8c77b',
        'low': '#4eca7a'
    }

    const icons = {
        'atm': '🏧',
        'scam': '⚠️',
        'payment': '💳'
    }

    return L.divIcon({
        className: 'custom-marker',
        html: `
            <div class="map-marker severity-${severity}" style="--marker-color: ${colors[severity]}">
                <span class="marker-icon">${icons[type]}</span>
                <div class="marker-pulse"></div>
            </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -40]
    })
}

function CrisisMap() {
    const [selectedCrisis, setSelectedCrisis] = useState(null)
    const [showSolutionModal, setShowSolutionModal] = useState(false)
    const [isApproving, setIsApproving] = useState(false)
    const [approvedSolutions, setApprovedSolutions] = useState(new Set())

    const handleMarkerClick = (crisis) => {
        setSelectedCrisis(crisis)
        setShowSolutionModal(true)
    }

    const handleApproveSolution = async () => {
        setIsApproving(true)
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500))
        setApprovedSolutions(prev => new Set([...prev, selectedCrisis.id]))
        setIsApproving(false)
        // Keep modal open to show success
    }

    const getSeverityStats = () => {
        const stats = { critical: 0, high: 0, medium: 0, low: 0 }
        crisisLocations.forEach(c => stats[c.severity]++)
        return stats
    }

    const stats = getSeverityStats()

    return (
        <div className="page crisis-map-page">
            {/* Page Header */}
            <div className="page-header">
                <div className="page-title-section">
                    <h1 className="page-title">🗺️ UAE Crisis Map</h1>
                    <p className="page-subtitle">Interactive real-time crisis monitoring across UAE</p>
                </div>
                <div className="map-legend">
                    <div className="legend-item critical">
                        <span className="legend-dot"></span>
                        Critical ({stats.critical})
                    </div>
                    <div className="legend-item high">
                        <span className="legend-dot"></span>
                        High ({stats.high})
                    </div>
                    <div className="legend-item medium">
                        <span className="legend-dot"></span>
                        Medium ({stats.medium})
                    </div>
                    <div className="legend-item low">
                        <span className="legend-dot"></span>
                        Low ({stats.low})
                    </div>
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

                    {crisisLocations.map(crisis => (
                        <Marker
                            key={crisis.id}
                            position={crisis.location}
                            icon={createCustomIcon(crisis.type, crisis.severity)}
                            eventHandlers={{
                                click: () => handleMarkerClick(crisis)
                            }}
                        >
                            <Popup className="crisis-popup">
                                <div className="popup-header">
                                    <span className={`severity-badge ${crisis.severity}`}>
                                        {crisis.severity.toUpperCase()}
                                    </span>
                                    <span className="popup-time">{crisis.timestamp}</span>
                                </div>
                                <h4>{crisis.name}</h4>
                                <p>{crisis.issue}</p>
                                <div className="popup-stats">
                                    <span>📍 {crisis.city}</span>
                                    <span>📢 {crisis.reports} reports</span>
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>

            {/* Crisis List Panel */}
            <div className="crisis-list-panel">
                <h3>Active Issues ({crisisLocations.length})</h3>
                <div className="crisis-list">
                    {crisisLocations.map(crisis => (
                        <div
                            key={crisis.id}
                            className={`crisis-list-item ${selectedCrisis?.id === crisis.id ? 'selected' : ''} ${approvedSolutions.has(crisis.id) ? 'resolved' : ''}`}
                            onClick={() => handleMarkerClick(crisis)}
                        >
                            <div className={`crisis-indicator ${crisis.severity}`}></div>
                            <div className="crisis-info">
                                <h4>{crisis.name}</h4>
                                <p>{crisis.issue}</p>
                            </div>
                            <div className="crisis-meta">
                                <span className="crisis-reports">{crisis.reports} reports</span>
                                {approvedSolutions.has(crisis.id) && (
                                    <span className="resolved-badge">✓ Resolved</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* AI Solution Modal */}
            {showSolutionModal && selectedCrisis && (
                <div className="modal-overlay" onClick={() => setShowSolutionModal(false)}>
                    <div className="modal ai-solution-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-title-section">
                                <span className={`severity-badge large ${selectedCrisis.severity}`}>
                                    {selectedCrisis.severity.toUpperCase()}
                                </span>
                                <h2>{selectedCrisis.name}</h2>
                            </div>
                            <button className="close-btn" onClick={() => setShowSolutionModal(false)}>×</button>
                        </div>

                        <div className="modal-body">
                            {/* Issue Details */}
                            <div className="solution-section">
                                <h3>📋 Issue Details</h3>
                                <div className="detail-grid">
                                    <div className="detail-item">
                                        <span className="detail-label">Location</span>
                                        <span className="detail-value">{selectedCrisis.city}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Type</span>
                                        <span className="detail-value">{selectedCrisis.type.toUpperCase()}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Reports</span>
                                        <span className="detail-value">{selectedCrisis.reports}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Time</span>
                                        <span className="detail-value">{selectedCrisis.timestamp}</span>
                                    </div>
                                </div>
                                <div className="issue-description">
                                    <strong>Issue:</strong> {selectedCrisis.issue}
                                </div>
                            </div>

                            {/* AI Solution */}
                            <div className="solution-section ai-solution">
                                <h3>🤖 AI-Generated Solution</h3>
                                <div className="ai-solution-box">
                                    <div className="ai-icon">🤖</div>
                                    <p>{selectedCrisis.aiSolution}</p>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="solution-actions">
                                {approvedSolutions.has(selectedCrisis.id) ? (
                                    <div className="approved-message">
                                        <span className="checkmark">✓</span>
                                        Solution Approved & Deployed
                                    </div>
                                ) : (
                                    <>
                                        <button
                                            className="btn btn-primary btn-large"
                                            onClick={handleApproveSolution}
                                            disabled={isApproving}
                                        >
                                            {isApproving ? (
                                                <><span className="spinner"></span> Deploying Solution...</>
                                            ) : (
                                                <>✓ Approve & Deploy Solution</>
                                            )}
                                        </button>
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => setShowSolutionModal(false)}
                                        >
                                            Review Later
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
