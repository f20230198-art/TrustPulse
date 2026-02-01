import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

/**
 * Interactive Walkthrough Component - Simplified 10-Step Tour
 * Guides users through TrustPulse in about 2 minutes
 */

const WALKTHROUGH_STEPS = [
    {
        id: 'welcome',
        title: '🚀 Welcome to TrustPulse',
        content: 'Your AI-powered crisis detection system. This quick tour will show you the main features in about 2 minutes.',
        page: '/',
        position: 'center'
    },
    {
        id: 'command-center',
        title: '🎯 Command Center',
        content: 'This is your mission control. See system health, active alerts, and AI confidence at a glance.',
        page: '/',
        target: '.stats-grid',
        position: 'bottom'
    },
    {
        id: 'quick-actions',
        title: '⚡ Quick Actions',
        content: 'Click these buttons to simulate different crisis scenarios. Try "ATM Crisis" to see alerts pop up instantly!',
        page: '/',
        target: '.quick-actions',
        position: 'bottom'
    },
    {
        id: 'live-feed',
        title: '📡 Live Social Feed',
        content: 'Real-time monitoring of social media mentions. Negative posts trigger AI analysis automatically.',
        page: '/',
        target: '.live-feed-panel',
        position: 'left'
    },
    {
        id: 'alerts-hub',
        title: '🚨 Alerts Hub',
        content: 'All detected alerts appear here. You can verify, escalate, dismiss, or get AI solutions for each one.',
        page: '/alerts',
        target: '.alerts-table-container, .kanban-board',
        position: 'top'
    },
    {
        id: 'alert-actions',
        title: '✅ Alert Actions',
        content: '✓ Verify = Confirm as real threat\n🚨 Escalate = Send to management (auto-resolves)\n× Dismiss = Remove from list\n🤖 AI = Get smart solutions',
        page: '/alerts',
        target: '.table-actions',
        position: 'left'
    },
    {
        id: 'crisis-map',
        title: '🗺️ Live Monitor Map',
        content: 'Geographic view of all issues. Green = positive feedback, Red/Orange = problems. Click any marker to resolve.',
        page: '/map',
        target: '.map-container',
        position: 'right'
    },
    {
        id: 'war-room',
        title: '🎯 War Room',
        content: 'Real-time coordination hub for major incidents. Chat with team, use templates, track the incident timeline.',
        page: '/crisis',
        target: '.war-room-container, .war-room-header',
        position: 'bottom'
    },
    {
        id: 'analytics',
        title: '📊 Analytics',
        content: 'Track detection trends, platform breakdown, and response metrics over time.',
        page: '/analytics',
        target: '.analytics-grid',
        position: 'top'
    },
    {
        id: 'conclusion',
        title: '🎉 You\'re Ready!',
        content: 'Go back to Command Center and try the Quick Actions to simulate a crisis. Watch how alerts flow through the system!',
        page: '/',
        position: 'center'
    }
]

function Walkthrough({ isOpen, onClose, onOpenChatbot }) {
    const [currentStep, setCurrentStep] = useState(0)
    const [isTransitioning, setIsTransitioning] = useState(false)
    const navigate = useNavigate()
    const location = useLocation()

    const step = WALKTHROUGH_STEPS[currentStep]
    const totalSteps = WALKTHROUGH_STEPS.length
    const progress = ((currentStep + 1) / totalSteps) * 100

    // Navigate to the correct page
    useEffect(() => {
        if (isOpen && step?.page && location.pathname !== step.page) {
            setIsTransitioning(true)
            navigate(step.page)
            setTimeout(() => setIsTransitioning(false), 300)
        }
    }, [currentStep, isOpen, step, navigate, location.pathname])

    // Highlight target element
    useEffect(() => {
        if (!isOpen || !step?.target) return

        // Small delay for page to render
        const timeout = setTimeout(() => {
            const targetEl = document.querySelector(step.target)
            if (targetEl) {
                targetEl.classList.add('walkthrough-highlight')
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
            }
        }, 350)

        return () => {
            clearTimeout(timeout)
            document.querySelectorAll('.walkthrough-highlight').forEach(el => {
                el.classList.remove('walkthrough-highlight')
            })
        }
    }, [currentStep, isOpen, step])

    const nextStep = useCallback(() => {
        if (currentStep < totalSteps - 1) {
            setCurrentStep(prev => prev + 1)
        } else {
            onClose()
            setCurrentStep(0)
        }
    }, [currentStep, totalSteps, onClose])

    const prevStep = useCallback(() => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1)
        }
    }, [currentStep])

    // Keyboard controls
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isOpen) return
            if (e.key === 'ArrowRight' || e.key === 'Enter') nextStep()
            if (e.key === 'ArrowLeft') prevStep()
            if (e.key === 'Escape') {
                onClose()
                setCurrentStep(0)
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [isOpen, nextStep, prevStep, onClose])

    if (!isOpen) return null

    return (
        <div className="walkthrough-overlay" role="dialog" aria-modal="true">
            <div className="walkthrough-backdrop" onClick={onClose} />

            <div className={`walkthrough-dialog ${step.position} ${isTransitioning ? 'transitioning' : ''}`}>
                {/* Progress */}
                <div className="walkthrough-progress">
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="progress-text">Step {currentStep + 1} of {totalSteps}</span>
                </div>

                {/* Content */}
                <div className="walkthrough-content">
                    <h3 className="walkthrough-title">{step.title}</h3>
                    <p className="walkthrough-text" style={{ whiteSpace: 'pre-line' }}>{step.content}</p>
                </div>

                {/* Navigation */}
                <div className="walkthrough-nav">
                    <button className="walkthrough-btn secondary" onClick={() => { onClose(); setCurrentStep(0); }}>
                        Skip Tour
                    </button>
                    <div className="walkthrough-nav-main">
                        <button
                            className="walkthrough-btn"
                            onClick={prevStep}
                            disabled={currentStep === 0}
                        >
                            ← Back
                        </button>
                        <button
                            className="walkthrough-btn primary"
                            onClick={nextStep}
                        >
                            {currentStep === totalSteps - 1 ? 'Finish 🎉' : 'Next →'}
                        </button>
                    </div>
                </div>

                {/* Step indicators */}
                <div className="walkthrough-dots">
                    {WALKTHROUGH_STEPS.map((_, i) => (
                        <button
                            key={i}
                            className={`dot ${i === currentStep ? 'active' : ''} ${i < currentStep ? 'completed' : ''}`}
                            onClick={() => setCurrentStep(i)}
                            aria-label={`Go to step ${i + 1}`}
                        />
                    ))}
                </div>

                <div className="walkthrough-hint">
                    ← → arrow keys to navigate • Esc to exit
                </div>
            </div>
        </div>
    )
}

export default Walkthrough
