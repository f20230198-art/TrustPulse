function StatsCard({ icon, label, value, subtext, trend, color = 'gold' }) {
    const getTrendIcon = () => {
        if (!trend) return null
        return trend === 'positive' ? '↑' : trend === 'negative' ? '↓' : '→'
    }

    return (
        <div className={`stats-card color-${color}`}>
            <div className="stats-card-header">
                <span className="stats-icon">{icon}</span>
                {trend && (
                    <span className={`stats-trend ${trend}`}>
                        {getTrendIcon()}
                    </span>
                )}
            </div>
            <div className="stats-value">{value}</div>
            <div className="stats-label">{label}</div>
            {subtext && <div className="stats-subtext">{subtext}</div>}
        </div>
    )
}

export default StatsCard
