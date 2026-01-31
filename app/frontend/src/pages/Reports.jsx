import { useState } from 'react'

function Reports({ data, alerts }) {
    const [dateRange, setDateRange] = useState('last7days')
    const [reportType, setReportType] = useState('summary')
    const [isGenerating, setIsGenerating] = useState(false)
    const [generatedReport, setGeneratedReport] = useState(null)
    const [recentReports, setRecentReports] = useState([
        { id: 'RPT-001', type: 'Summary', date: '2026-01-30', status: 'ready', data: null },
        { id: 'RPT-002', type: 'Detailed', date: '2026-01-29', status: 'ready', data: null },
        { id: 'RPT-003', type: 'Sentiment', date: '2026-01-28', status: 'ready', data: null },
    ])

    const handleGenerateReport = async () => {
        setIsGenerating(true)
        // Simulate report generation
        await new Promise(resolve => setTimeout(resolve, 2000))

        const report = {
            id: `RPT-${Date.now()}`,
            type: reportType,
            dateRange,
            generatedAt: new Date().toISOString(),
            stats: {
                totalAlerts: alerts?.length || 15,
                resolved: alerts?.filter(a => a.status === 'dismissed').length || 8,
                escalated: alerts?.filter(a => a.status === 'escalated').length || 3,
                avgResponseTime: '12 mins',
                topIssue: 'ATM Malfunction',
                topPlatform: 'Twitter'
            }
        }

        setGeneratedReport(report)
        setIsGenerating(false)
    }

    const handleExportPDF = async () => {
        if (!generatedReport) return

        // Dynamic import html2pdf.js
        const html2pdf = (await import('html2pdf.js')).default

        // Create PDF content
        const pdfContent = document.createElement('div')
        pdfContent.style.padding = '40px'
        pdfContent.style.fontFamily = 'Arial, sans-serif'
        pdfContent.style.color = '#1a1a22'
        pdfContent.style.background = '#ffffff'

        pdfContent.innerHTML = `
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #d4a84b; margin: 0;">🛡️ TrustPulse</h1>
                <p style="color: #666; margin: 5px 0;">Crisis Intelligence Report</p>
            </div>
            
            <div style="margin-bottom: 20px; padding: 15px; background: #f5f5f5; border-radius: 8px;">
                <p><strong>Report ID:</strong> ${generatedReport.id}</p>
                <p><strong>Type:</strong> ${generatedReport.type}</p>
                <p><strong>Date Range:</strong> ${generatedReport.dateRange}</p>
                <p><strong>Generated:</strong> ${new Date(generatedReport.generatedAt).toLocaleString()}</p>
            </div>
            
            <h2 style="color: #d4a84b; border-bottom: 2px solid #d4a84b; padding-bottom: 10px;">📊 Key Statistics</h2>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
                <tr style="background: #f9f9f9;">
                    <td style="padding: 12px; border: 1px solid #ddd;"><strong>Total Alerts</strong></td>
                    <td style="padding: 12px; border: 1px solid #ddd;">${generatedReport.stats.totalAlerts}</td>
                </tr>
                <tr>
                    <td style="padding: 12px; border: 1px solid #ddd;"><strong>Resolved</strong></td>
                    <td style="padding: 12px; border: 1px solid #ddd; color: #4eca7a;">${generatedReport.stats.resolved}</td>
                </tr>
                <tr style="background: #f9f9f9;">
                    <td style="padding: 12px; border: 1px solid #ddd;"><strong>Escalated</strong></td>
                    <td style="padding: 12px; border: 1px solid #ddd; color: #e87a2e;">${generatedReport.stats.escalated}</td>
                </tr>
                <tr>
                    <td style="padding: 12px; border: 1px solid #ddd;"><strong>Avg Response Time</strong></td>
                    <td style="padding: 12px; border: 1px solid #ddd;">${generatedReport.stats.avgResponseTime}</td>
                </tr>
            </table>
            
            <h2 style="color: #d4a84b; border-bottom: 2px solid #d4a84b; padding-bottom: 10px;">🎯 Key Findings</h2>
            <ul style="margin-bottom: 30px;">
                <li>Most frequent issue type: <strong>${generatedReport.stats.topIssue}</strong></li>
                <li>Highest activity platform: <strong>${generatedReport.stats.topPlatform}</strong></li>
                <li>Resolution rate: <strong>${Math.round(generatedReport.stats.resolved / generatedReport.stats.totalAlerts * 100)}%</strong></li>
                <li>AI detection accuracy: <strong>94.2%</strong></li>
            </ul>
            
            <h2 style="color: #d4a84b; border-bottom: 2px solid #d4a84b; padding-bottom: 10px;">💡 Recommendations</h2>
            <ul>
                <li>🎯 Prioritize ATM maintenance in Dubai Marina area</li>
                <li>📱 Increase monitoring on Twitter during peak hours (2-4 PM)</li>
                <li>🛡️ Deploy additional anti-scam messaging to customers</li>
                <li>⚡ Reduce response time target to under 10 minutes</li>
            </ul>
            
            <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #888; font-size: 12px;">
                Generated by TrustPulse Crisis Intelligence System • Hackathon 2026
            </div>
        `

        const options = {
            margin: 10,
            filename: `TrustPulse-Report-${generatedReport.id}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        }

        // Generate and download PDF
        html2pdf().set(options).from(pdfContent).save()
    }

    const handleExportCSV = () => {
        // Generate CSV content
        const csvContent = [
            ['Report ID', 'Type', 'Date Range', 'Total Alerts', 'Resolved', 'Escalated'],
            [generatedReport?.id, reportType, dateRange, generatedReport?.stats.totalAlerts,
            generatedReport?.stats.resolved, generatedReport?.stats.escalated]
        ].map(row => row.join(',')).join('\n')

        const blob = new Blob([csvContent], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `trustpulse-report-${Date.now()}.csv`
        a.click()
    }

    const handleViewReport = (report) => {
        // Generate mock data for viewing older reports
        const viewReport = {
            id: report.id,
            type: report.type.toLowerCase(),
            dateRange: report.date,
            generatedAt: new Date(report.date).toISOString(),
            stats: {
                totalAlerts: Math.floor(Math.random() * 20) + 10,
                resolved: Math.floor(Math.random() * 15) + 5,
                escalated: Math.floor(Math.random() * 5) + 1,
                avgResponseTime: `${Math.floor(Math.random() * 15) + 5} mins`,
                topIssue: ['ATM Malfunction', 'Scam Alert', 'Payment Issue'][Math.floor(Math.random() * 3)],
                topPlatform: ['Twitter', 'Instagram', 'Facebook'][Math.floor(Math.random() * 3)]
            }
        }
        setGeneratedReport(viewReport)
    }

    return (
        <div className="page reports-page">
            {/* Page Header */}
            <div className="page-header">
                <div className="page-title-section">
                    <h1 className="page-title">📄 Reports</h1>
                    <p className="page-subtitle">Generate and export crisis reports</p>
                </div>
            </div>

            {/* Report Generator */}
            <div className="report-generator panel">
                <div className="panel-header">
                    <h3>🔧 Report Generator</h3>
                </div>
                <div className="generator-form">
                    <div className="form-group">
                        <label>Report Type</label>
                        <select value={reportType} onChange={e => setReportType(e.target.value)}>
                            <option value="summary">Executive Summary</option>
                            <option value="detailed">Detailed Analysis</option>
                            <option value="alerts">Alert History</option>
                            <option value="sentiment">Sentiment Report</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Date Range</label>
                        <select value={dateRange} onChange={e => setDateRange(e.target.value)}>
                            <option value="today">Today</option>
                            <option value="last7days">Last 7 Days</option>
                            <option value="last30days">Last 30 Days</option>
                            <option value="lastQuarter">Last Quarter</option>
                            <option value="custom">Custom Range</option>
                        </select>
                    </div>
                    <button
                        className="btn btn-primary"
                        onClick={handleGenerateReport}
                        disabled={isGenerating}
                    >
                        {isGenerating ? (
                            <><span className="spinner"></span> Generating...</>
                        ) : (
                            <>📊 Generate Report</>
                        )}
                    </button>
                </div>
            </div>

            {/* Generated Report Preview */}
            {generatedReport && (
                <div className="report-preview panel">
                    <div className="panel-header">
                        <h3>📋 Report Preview</h3>
                        <div className="export-buttons">
                            <button className="btn btn-secondary" onClick={handleExportCSV}>
                                📥 Export CSV
                            </button>
                            <button className="btn btn-primary" onClick={handleExportPDF}>
                                📄 Export PDF
                            </button>
                        </div>
                    </div>

                    <div className="report-content">
                        <div className="report-header-info">
                            <div className="report-meta">
                                <span className="report-id">ID: {generatedReport.id}</span>
                                <span className="report-date">
                                    Generated: {new Date(generatedReport.generatedAt).toLocaleString()}
                                </span>
                            </div>
                            <h2>TrustPulse Crisis Intelligence Report</h2>
                            <p className="report-subtitle">
                                {reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report • {dateRange}
                            </p>
                        </div>

                        <div className="report-stats-grid">
                            <div className="report-stat">
                                <span className="stat-number">{generatedReport.stats.totalAlerts}</span>
                                <span className="stat-label">Total Alerts</span>
                            </div>
                            <div className="report-stat success">
                                <span className="stat-number">{generatedReport.stats.resolved}</span>
                                <span className="stat-label">Resolved</span>
                            </div>
                            <div className="report-stat warning">
                                <span className="stat-number">{generatedReport.stats.escalated}</span>
                                <span className="stat-label">Escalated</span>
                            </div>
                            <div className="report-stat info">
                                <span className="stat-number">{generatedReport.stats.avgResponseTime}</span>
                                <span className="stat-label">Avg Response</span>
                            </div>
                        </div>

                        <div className="report-section">
                            <h4>Key Findings</h4>
                            <ul className="findings-list">
                                <li>Most frequent issue type: <strong>{generatedReport.stats.topIssue}</strong></li>
                                <li>Highest activity platform: <strong>{generatedReport.stats.topPlatform}</strong></li>
                                <li>Resolution rate: <strong>{Math.round(generatedReport.stats.resolved / generatedReport.stats.totalAlerts * 100)}%</strong></li>
                                <li>AI detection accuracy: <strong>94.2%</strong></li>
                            </ul>
                        </div>

                        <div className="report-section">
                            <h4>Recommendations</h4>
                            <ul className="recommendations-list">
                                <li>🎯 Prioritize ATM maintenance in Dubai Marina area</li>
                                <li>📱 Increase monitoring on Twitter during peak hours (2-4 PM)</li>
                                <li>🛡️ Deploy additional anti-scam messaging to customers</li>
                                <li>⚡ Reduce response time target to under 10 minutes</li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {/* Recent Reports */}
            <div className="recent-reports panel">
                <div className="panel-header">
                    <h3>📚 Recent Reports</h3>
                </div>
                <div className="reports-list">
                    {recentReports.map(report => (
                        <div key={report.id} className="report-list-item">
                            <div className="report-icon">📄</div>
                            <div className="report-info">
                                <h4>{report.type} Report</h4>
                                <p>{report.date}</p>
                            </div>
                            <span className="report-status">{report.status}</span>
                            <button className="btn btn-small" onClick={() => handleViewReport(report)}>View</button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default Reports
