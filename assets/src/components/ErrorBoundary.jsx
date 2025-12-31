/**
 * Error Boundary Component
 * Catches React errors and displays user-friendly messages
 * Prevents the entire app from crashing due to component errors
 */

import { Component } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

class ErrorBoundary extends Component {
	constructor( props ) {
		super( props );
		this.state = {
			hasError: false,
			error: null,
			errorInfo: null,
		};
	}

	static getDerivedStateFromError( error ) {
		// Update state so the next render will show the fallback UI
		return { hasError: true };
	}

	componentDidCatch( error, errorInfo ) {
		// Log error only in debug mode
		if ( window.commandifyData?.debug ) {
			// eslint-disable-next-line no-console
			console.error( '[Commandify Error]', error, errorInfo );
		}

		this.setState( {
			error,
			errorInfo,
		} );
	}

	handleReset = () => {
		this.setState( {
			hasError: false,
			error: null,
			errorInfo: null,
		} );

		// Close the palette and reopen to reset state
		if ( this.props.onReset ) {
			this.props.onReset();
		}
	};

	render() {
		if ( this.state.hasError ) {
			return (
				<div className="commandify-error-boundary">
					<div className="commandify-error-icon">
						<span className="dashicons dashicons-warning"></span>
					</div>
					<h3 className="commandify-error-title">
						{__( 'Something went wrong', 'commandify' )}
					</h3>
					<p className="commandify-error-message">
						{__( 'The command palette encountered an error. Please try again.', 'commandify' )}
					</p>
					{window.commandifyData?.debug && this.state.error && (
						<details className="commandify-error-details">
							<summary>{__( 'Error Details (Debug Mode)', 'commandify' )}</summary>
							<pre className="commandify-error-stack">
								{this.state.error.toString()}
								{'\n\n'}
								{this.state.errorInfo?.componentStack}
							</pre>
						</details>
					)}
					<div className="commandify-error-actions">
						<button
							className="commandify-error-button commandify-error-button-primary"
							onClick={this.handleReset}
						>
							{__( 'Try Again', 'commandify' )}
						</button>
						<button
							className="commandify-error-button"
							onClick={() => window.location.reload()}
						>
							{__( 'Reload Page', 'commandify' )}
						</button>
					</div>
				</div>
			);
		}

		return this.props.children;
	}
}

export default ErrorBoundary;
