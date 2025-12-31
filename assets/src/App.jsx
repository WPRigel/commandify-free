import { useState } from '@wordpress/element';
import { createPortal } from 'react-dom';
import CommandPalette from './components/CommandPalette';
import ErrorBoundary from './components/ErrorBoundary';
import useKeyboard from './hooks/useKeyboard';

function App() {
	const [ isOpen, setIsOpen ] = useState( false );
	const [ preferences, setPreferences ] = useState( window.commandifyData?.preferences || {} );

	// Get keyboard shortcut from preferences
	const keyboardShortcut = preferences.keyboard_shortcut || 'mod+k';

	useKeyboard( {
		[ keyboardShortcut ]: ( e ) => {
			e.preventDefault();
			setIsOpen( ( prev ) => ! prev );
		},
	}, true );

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
			/>
		</ErrorBoundary>,
		document.body,
	);
}

export default App;

