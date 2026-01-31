import { useState, useMemo } from 'react'
import {
    LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

function Analytics({ data, alerts }) {
    const [timeRange, setTimeRange] = useState('7d')

    // Generate mock trend data
    const trendData = useMemo(() => {
        const days = timeRange === '24h' ? 24 : timeRange === '7d' ? 7 : 30
        const labels = timeRange === '24h'
            ? Array.from({ length: days }, (_, i) => `${i}:00`)
            : Array.from({ length: days }, (_, i) => `Day ${i + 1}`)

        return labels.map((label, i) => ({
            name: label,
            alerts: Math.floor(Math.random() * 10) + 2,
            resolved: Math.floor(Math.random() * 8) + 1,
            sentiment: (Math.random() * 40 + 30).toFixed(1),
            scams: Math.floor(Math.random() * 5) + 1
        }))
    }, [timeRange])

    // Sentiment distribution for pie chart
    const sentimentData = useMemo(() => {
        const dist = data?.dataset_info?.sentiment_distribution || { positive: 76, neutral: 87, negative: 165 }
        const total = Object.values(dist).reduce((a, b) => a + b, 0)
        return [
            { name: 'Positive', value: dist.positive, color: '#4eca7a' },
            { name: 'Neutral', value: dist.neutral, color: '#e8c77b' },
            { name: 'Negative', value: dist.negative, color: '#e85a5a' }
        ]
    }, [data])

    // Platform comparison data
    const platformData = useMemo(() => {
        const stats = data?.dataset_info?.platform_stats || {
            twitter: { total: 100, negative: 30 },
            instagram: { total: 80, negative: 20 },
            facebook: { total: 60, negative: 25 },
            linkedin: { total: 40, negative: 10 }
        }
        return Object.entries(stats).map(([platform, data]) => ({
            name: platform.charAt(0).toUpperCase() + platform.slice(1),
            total: data.total || 0,
            negative: data.negative || 0,
            positive: (data.total || 0) - (data.negative || 0)
        }))
    }, [data])

    // Calculate prediction score
    const predictionScore = useMemo(() => {
        const recent = (alerts || []).filter(a => a.status === 'pending').length
        const confidence = data?.overall_confidence || 0.7
        const trend = recent > 5 ? 'increasing' : recent > 2 ? 'stable' : 'decreasing'
        const risk = recent > 5 ? 'high' : recent > 2 ? 'medium' : 'low'
        const probability = Math.min(95, Math.round(recent * 15 + confidence * 20))

        return { trend, risk, probability, nextHours: Math.floor(Math.random() * 4) + 2 }
    }, [alerts, data])

    return (
        <div className="page analytics-page">
            {/* Page Header */}
            <div className="page-header">
                <div className="page-title-section">
                    <h1 className="page-title">📊 Analytics</h1>
                    <p className="page-subtitle">Insights, trends, and predictive analysis</p>
                </div>
                <div className="time-range-selector">
                    <button
                        className={`range-btn ${timeRange === '24h' ? 'active' : ''}`}
                        onClick={() => setTimeRange('24h')}
                    >24H</button>
                    <button
                        className={`range-btn ${timeRange === '7d' ? 'active' : ''}`}
                        onClick={() => setTimeRange('7d')}
                    >7D</button>
                    <button
                        className={`range-btn ${timeRange === '30d' ? 'active' : ''}`}
                        onClick={() => setTimeRange('30d')}
                    >30D</button>
                </div>
            </div>

            {/* Prediction Card */}
            <div className={`prediction-card risk-${predictionScore.risk}`}>
                <div className="prediction-header">
                    <span className="prediction-icon">🔮</span>
                    <h3>AI Crisis Prediction</h3>
                </div>
                <div className="prediction-content">
                    <div className="prediction-main">
                        <div className="prediction-score">
                            <span className="score-value">{predictionScore.probability}%</span>
                            <span className="score-label">Crisis Probability</span>
                        </div>
                        <div className="prediction-details">
                            <div className="detail">
                                <span className="detail-label">Risk Level</span>
                                <span className={`detail-value ${predictionScore.risk}`}>
                                    {predictionScore.risk.toUpperCase()}
                                </span>
                            </div>
                            <div className="detail">
                                <span className="detail-label">Trend Direction</span>
                                <span className={`detail-value ${predictionScore.trend}`}>
                                    {predictionScore.trend === 'increasing' ? '📈 Increasing' :
                                        predictionScore.trend === 'decreasing' ? '📉 Decreasing' : '➡️ Stable'}
                                </span>
                            </div>
                            <div className="detail">
                                <span className="detail-label">Next Predicted Event</span>
                                <span className="detail-value">~{predictionScore.nextHours} hours</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="charts-grid">
                {/* Trend Analysis */}
                <div className="chart-panel">
                    <div className="chart-header">
                        <h3>📈 Alert Trend</h3>
                    </div>
                    <div className="chart-body">
                        <ResponsiveContainer width="100%" height={250}>
                            <AreaChart data={trendData}>
                                <defs>
                                    <linearGradient id="alertGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#e87a2e" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#e87a2e" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="resolvedGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4eca7a" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#4eca7a" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                                <XAxis dataKey="name" stroke="#6a6a7a" />
                                <YAxis stroke="#6a6a7a" />
                                <Tooltip
                                    contentStyle={{
                                        background: '#1a1a22',
                                        border: '1px solid rgba(212,168,75,0.2)',
                                        borderRadius: '8px'
                                    }}
                                />
                                <Area type="monotone" dataKey="alerts" stroke="#e87a2e" fill="url(#alertGradient)" />
                                <Area type="monotone" dataKey="resolved" stroke="#4eca7a" fill="url(#resolvedGradient)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Sentiment Distribution */}
                <div className="chart-panel">
                    <div className="chart-header">
                        <h3>💭 Sentiment Distribution</h3>
                    </div>
                    <div className="chart-body pie-chart">
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={sentimentData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={2}
                                    dataKey="value"
                                >
                                    {sentimentData.map((entry, index) => (
                                        <Cell key={index} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="pie-legend">
                            {sentimentData.map(item => (
                                <div key={item.name} className="legend-item">
                                    <span className="legend-color" style={{ background: item.color }}></span>
                                    <span className="legend-label">{item.name}</span>
                                    <span className="legend-value">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Platform Comparison */}
                <div className="chart-panel wide">
                    <div className="chart-header">
                        <h3>📱 Platform Comparison</h3>
                    </div>
                    <div className="chart-body">
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={platformData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                                <XAxis dataKey="name" stroke="#6a6a7a" />
                                <YAxis stroke="#6a6a7a" />
                                <Tooltip
                                    contentStyle={{
                                        background: '#1a1a22',
                                        border: '1px solid rgba(212,168,75,0.2)',
                                        borderRadius: '8px'
                                    }}
                                />
                                <Bar dataKey="positive" stackId="a" fill="#4eca7a" radius={[0, 0, 0, 0]} />
                                <Bar dataKey="negative" stackId="a" fill="#e85a5a" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Insights Panel */}
            <div className="insights-panel">
                <div className="panel-header">
                    <h3>💡 AI Insights</h3>
                </div>
                <div className="insights-grid">
                    <div className="insight-card">
                        <span className="insight-icon">📊</span>
                        <div className="insight-content">
                            <h4>Trending Issue</h4>
                            <p>ATM-related complaints increased 23% in the last 24 hours</p>
                        </div>
                    </div>
                    <div className="insight-card">
                        <span className="insight-icon">🎯</span>
                        <div className="insight-content">
                            <h4>Hotspot Detected</h4>
                            <p>Dubai Marina area shows highest concentration of negative mentions</p>
                        </div>
                    </div>
                    <div className="insight-card">
                        <span className="insight-icon">⚡</span>
                        <div className="insight-content">
                            <h4>Quick Win</h4>
                            <p>Responding to Twitter mentions within 15 mins reduces escalation by 40%</p>
                        </div>
                    </div>
                    <div className="insight-card">
                        <span className="insight-icon">🔔</span>
                        <div className="insight-content">
                            <h4>Pattern Alert</h4>
                            <p>Similar scam patterns detected as January 2026 campaign</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Analytics
