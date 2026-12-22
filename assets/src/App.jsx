import { useState, useEffect } from '@wordpress/element';
import { createPortal } from 'react-dom';
import CommandPalette from './components/CommandPalette';
import ErrorBoundary from './components/ErrorBoundary';
import useKeyboard from './hooks/useKeyboard';

function App() {
	const [ isOpen, setIsOpen ] = useState( false );
	const [ preferences, setPreferences ] = useState( window.commandifyData?.preferences || {} );
	const [ proBundleLoaded, setProBundleLoaded ] = useState( window.commandifyProBundleLoaded || false );
	const [ proDataReady, setProDataReady ] = useState( window.commandifyProDataReady || false );

	// Listen for Pro bundle and data becoming ready
	useEffect( () => {
		const handleProLoaded = () => {
			setProBundleLoaded( window.commandifyProBundleLoaded || false );
			setProDataReady( window.commandifyProDataReady || false );
		};
		window.addEventListener( 'commandify-pro-loaded', handleProLoaded );
		return () => window.removeEventListener( 'commandify-pro-loaded', handleProLoaded );
	}, [] );

	// Get keyboard shortcut from preferences
	const keyboardShortcut = preferences.keyboard_shortcut || 'mod+k';

	useKeyboard( {
		[ keyboardShortcut ]: ( e ) => {
			e.preventDefault();
			// Always allow opening - will show loading state if data not ready
			setIsOpen( ( prev ) => ! prev );
		},
	}, true );

	// The toolbar button. Listening on the document works even when the toolbar is printed after this script.
	useEffect( () => {
		const handleClick = ( event ) => {
			const launcher = event.target.closest?.( '#wp-admin-bar-commandify-launcher a' );
			if ( ! launcher ) {
				return;
			}
			event.preventDefault();
			// Safari does not focus a clicked link, and closing the palette returns focus to where it was.
			launcher.focus();
			setIsOpen( true );
		};
		document.addEventListener( 'click', handleClick );
		return () => document.removeEventListener( 'click', handleClick );
	}, [] );

	const handleErrorReset = () => {
		setIsOpen( false );
		// Small delay before reopening to ensure clean reset
		setTimeout( () => setIsOpen( true ), 100 );
	};

	return createPortal(
		<ErrorBoundary onReset={handleErrorReset}>
			<CommandPalette
				isOpen={isOpen}
				onClose={() => setIsOpen( false )}
				preferences={preferences}
				setPreferences={setPreferences}
				proBundleLoaded={proBundleLoaded}
				proDataReady={proDataReady}
			/>
		</ErrorBoundary>,
		document.body,
	);
}

export default App;

