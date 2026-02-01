import { Component } from 'react'

/**
 * Error Boundary Component
 * Catches JavaScript errors in child component tree and displays fallback UI
 */
class ErrorBoundary extends Component {
    constructor(props) {
        super(props)
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null
        }
    }

    static getDerivedStateFromError(error) {
        // Update state so the next render shows the fallback UI
        return { hasError: true, error }
    }

    componentDidCatch(error, errorInfo) {
        // Log error to console (in production, send to error tracking service)
        console.error('Error Boundary caught an error:', error, errorInfo)
        this.setState({ errorInfo })

        // You could also log to an error reporting service here
        // logErrorToService(error, errorInfo)
    }

    handleReset = () => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null
        })
    }

    render() {
        if (this.state.hasError) {
            // Custom fallback UI based on error type
            const isNetworkError = this.state.error?.message?.includes('fetch') ||
                this.state.error?.message?.includes('network')

            return (
                <div className="error-boundary" role="alert" aria-live="assertive">
                    <div className="error-boundary-content">
                        <div className="error-icon">
                            {isNetworkError ? '🌐' : '⚠️'}
                        </div>
                        <h2>
                            {isNetworkError
                                ? 'Connection Error'
                                : 'Something went wrong'}
                        </h2>
                        <p className="error-message">
                            {isNetworkError
                                ? 'Unable to connect to the server. Please check your connection and try again.'
                                : 'An unexpected error occurred in this section.'}
                        </p>

                        {/* Show error details in development */}
                        {process.env.NODE_ENV === 'development' && this.state.error && (
                            <details className="error-details">
                                <summary>Error Details</summary>
                                <pre>
                                    {this.state.error.toString()}
                                    {this.state.errorInfo?.componentStack}
                                </pre>
                            </details>
                        )}

                        <div className="error-actions">
                            <button
                                className="btn btn-primary"
                                onClick={this.handleReset}
                            >
                                Try Again
                            </button>
                            <button
                                className="btn btn-secondary"
                                onClick={() => window.location.reload()}
                            >
                                Reload Page
                            </button>
                        </div>
                    </div>
                </div>
            )
        }

        return this.props.children
    }
}

/**
 * Higher-order component to wrap any component with error boundary
 */
export function withErrorBoundary(WrappedComponent, fallbackName = 'Component') {
    return function WithErrorBoundary(props) {
        return (
            <ErrorBoundary>
                <WrappedComponent {...props} />
            </ErrorBoundary>
        )
    }
}

export default ErrorBoundary
