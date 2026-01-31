import React, { useState } from 'react'

const platforms = [
    { id: 'twitter', name: 'X (Twitter)', logo: '/twitter.svg', color: '#000000' },
    { id: 'instagram', name: 'Instagram', logo: '/instagram.svg', color: '#E1306C' },
    { id: 'facebook', name: 'Facebook', logo: '/facebook.svg', color: '#1877F2' },
    { id: 'linkedin', name: 'LinkedIn', logo: '/linkedin.svg', color: '#0A66C2' }
]

function PlatformFilter({ onPlatformSelect, selectedPlatform, platformStats, loading }) {
    const [hoveredPlatform, setHoveredPlatform] = useState(null)

    const handlePlatformClick = (platformId) => {
        if (onPlatformSelect) {
            onPlatformSelect(platformId === selectedPlatform ? 'all' : platformId)
        }
    }

    return (
        <div className="platform-filter-section">
            <div className="card" style={{ gridColumn: 'span 12' }}>
                <div className="card-header">
                    <h3 className="card-title">📱 Filter by Platform</h3>
                    {selectedPlatform && selectedPlatform !== 'all' && (
                        <button
                            className="action-btn secondary"
                            onClick={() => onPlatformSelect('all')}
                        >
                            Clear Filter
                        </button>
                    )}
                </div>

                <div className="platform-grid">
                    {platforms.map(platform => {
                        const stats = platformStats?.[platform.id] || {}
                        const isSelected = selectedPlatform === platform.id
                        const isHovered = hoveredPlatform === platform.id

                        return (
                            <div
                                key={platform.id}
                                className={`platform-card ${isSelected ? 'selected' : ''} ${loading ? 'loading' : ''}`}
                                onClick={() => !loading && handlePlatformClick(platform.id)}
                                onMouseEnter={() => setHoveredPlatform(platform.id)}
                                onMouseLeave={() => setHoveredPlatform(null)}
                                style={{
                                    '--platform-color': platform.color,
                                    transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
                                    boxShadow: isSelected
                                        ? `0 0 0 2px ${platform.color}, 0 8px 24px rgba(0,0,0,0.2)`
                                        : isHovered
                                            ? '0 8px 24px rgba(0,0,0,0.15)'
                                            : '0 2px 8px rgba(0,0,0,0.1)'
                                }}
                            >
                                <div className="platform-logo-container">
                                    <img
                                        src={platform.logo}
                                        alt={platform.name}
                                        className="platform-logo"
                                    />
                                    {isSelected && (
                                        <div className="platform-check">✓</div>
                                    )}
                                </div>

                                <div className="platform-name">{platform.name}</div>

                                {stats.total > 0 && (
                                    <div className="platform-stats">
                                        <div className="platform-stat-row">
                                            <span className="stat-label">Posts:</span>
                                            <span className="stat-value">{stats.total}</span>
                                        </div>
                                        <div className="platform-stat-row negative">
                                            <span className="stat-label">Negative:</span>
                                            <span className="stat-value">{stats.negative}</span>
                                        </div>
                                        <div className="platform-sentiment-bar">
                                            <div
                                                className="sentiment-negative"
                                                style={{ width: `${(stats.negative / stats.total) * 100}%` }}
                                            />
                                            <div
                                                className="sentiment-neutral"
                                                style={{ width: `${(stats.neutral / stats.total) * 100}%` }}
                                            />
                                            <div
                                                className="sentiment-positive"
                                                style={{ width: `${(stats.positive / stats.total) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                )}

                                {loading && isSelected && (
                                    <div className="platform-loading">
                                        <div className="loader small"></div>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>

                <div className="platform-filter-hint">
                    💡 Click a platform to filter AI analysis to posts from that source only
                </div>
            </div>
        </div>
    )
}

export default PlatformFilter
