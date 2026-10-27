/**
 * Custom hook for managing dark mode functionality
 * Determines initial theme based on user preference
 */

import { useState, useEffect } from '@wordpress/element';

/**
 * Read preference from cookie or config and return theme
 *
 * @return {string} Theme value ('dark' or 'light')
 */
function getThemeFromPreference() {
	const darkModeConfig = window.commandifyData?.darkMode;

	// If dark mode is not enabled, use light theme
	if ( ! darkModeConfig || ! darkModeConfig.enabled ) {
		return 'light';
	}

	// Read preference from cookie first (for immediate updates without reload)
	// Fallback to config if cookie not found
	let preference = 'system';
	const cookieMatch = document.cookie.match( /(?:^|;\s*)commandify_dark_mode_preference=([^;]*)/ );
	if ( cookieMatch && cookieMatch[ 1 ] ) {
		preference = cookieMatch[ 1 ];
	} else {
		preference = darkModeConfig.preference || 'system';
	}

	if ( preference === 'dark' ) {
		return 'dark';
	} else if ( preference === 'light' ) {
		return 'light';
	} else if ( preference === 'system' ) {
		// Check system preference
		const prefersDark = window.matchMedia( '(prefers-color-scheme: dark)' ).matches;
		return prefersDark ? 'dark' : 'light';
	}

	return 'light';
}

/**
 * Custom hook for dark mode management
 *
 * @param {boolean} isOpen - Whether the palette is open (to re-read cookie when opening)
 * @return {Object} Object containing current theme
 */
const useDarkMode = ( isOpen = false ) => {
	const [ currentTheme, setCurrentTheme ] = useState( 'light' );

	// Update theme based on preference
	const updateTheme = () => {
		const theme = getThemeFromPreference();
		setCurrentTheme( theme );

		// Also update the data attribute on overlay
		const overlay = document.querySelector( '.commandify-overlay' );
		if ( overlay ) {
			overlay.setAttribute( 'data-commandify-theme', theme );
		}
	};

	useEffect( () => {
		// Initial theme setup
		updateTheme();

		// Re-read cookie when palette opens
		if ( isOpen ) {
			updateTheme();
		}

		// Listen for preference changes via command execution (only for dark mode commands)
		const handlePreferenceChange = ( event ) => {
			const { command, formData, result } = event.detail || {};
			// Only update if this is a dark mode command that succeeded
			if ( command?.namespace === 'dark-mode' && formData?.preference && result?.success ) {
				updateTheme();
			}
		};
		window.addEventListener( 'commandify-command-executed', handlePreferenceChange );

		// Get current preference for system preference listener
		const darkModeConfig = window.commandifyData?.darkMode;
		let preference = 'system';
		const cookieMatch = document.cookie.match( /(?:^|;\s*)commandify_dark_mode_preference=([^;]*)/ );
		if ( cookieMatch && cookieMatch[ 1 ] ) {
			preference = cookieMatch[ 1 ];
		} else if ( darkModeConfig ) {
			preference = darkModeConfig.preference || 'system';
		}

		// Listen for system preference changes (only if user preference is 'system')
		if ( preference === 'system' ) {
			const mediaQuery = window.matchMedia( '(prefers-color-scheme: dark)' );
			const handleSystemChange = ( e ) => {
				const newTheme = e.matches ? 'dark' : 'light';
				setCurrentTheme( newTheme );

				// Also update the data attribute on overlay
				const overlay = document.querySelector( '.commandify-overlay' );
				if ( overlay ) {
					overlay.setAttribute( 'data-commandify-theme', newTheme );
				}
			};

			// Modern browsers
			if ( mediaQuery.addEventListener ) {
				mediaQuery.addEventListener( 'change', handleSystemChange );
				return () => {
					mediaQuery.removeEventListener( 'change', handleSystemChange );
					window.removeEventListener( 'commandify-command-executed', handlePreferenceChange );
				};
			} else if ( mediaQuery.addListener ) {
				// Legacy browsers
				mediaQuery.addListener( handleSystemChange );
				return () => {
					mediaQuery.removeListener( handleSystemChange );
					window.removeEventListener( 'commandify-command-executed', handlePreferenceChange );
				};
			}
		}

		return () => {
			window.removeEventListener( 'commandify-command-executed', handlePreferenceChange );
		};
	}, [ isOpen ] );

	return { currentTheme };
};

export default useDarkMode;
