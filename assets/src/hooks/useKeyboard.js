import { useEffect } from '@wordpress/element';

function useKeyboard( bindings, enabled = true ) {
	useEffect( () => {
		if ( ! enabled ) {
			return;
		}

		const handleKeyDown = ( event ) => {
			const isMac = navigator.platform.toUpperCase().indexOf( 'MAC' ) >= 0;

			for ( const [ combo, handler ] of Object.entries( bindings ) ) {
				const keys = combo.toLowerCase().split( '+' ).map( k => k.trim() );

				// Separate modifiers from the main key
				const modifiers = keys.filter( key =>
					key === 'mod' || key === 'ctrl' || key === 'alt' || key === 'shift'
				);
				const mainKey = keys.find( key =>
					key !== 'mod' && key !== 'ctrl' && key !== 'alt' && key !== 'shift'
				);

				// Check required modifiers are pressed
				let modifiersMatch = true;

				// Check mod (Cmd on Mac, Ctrl on Windows/Linux)
				if ( modifiers.includes( 'mod' ) ) {
					modifiersMatch = modifiersMatch && ( isMac ? event.metaKey : event.ctrlKey );
				}

				// Check ctrl (explicit Ctrl key)
				if ( modifiers.includes( 'ctrl' ) ) {
					modifiersMatch = modifiersMatch && event.ctrlKey;
				}

				// Check alt (Option on Mac, Alt on Windows/Linux)
				// On Mac, Option key should trigger event.altKey, but use getModifierState as fallback
				if ( modifiers.includes( 'alt' ) ) {
					// Use getModifierState which is more reliable, especially on Mac
					const altPressed = ( event.getModifierState && event.getModifierState( 'Alt' ) ) || event.altKey;
					modifiersMatch = modifiersMatch && altPressed;
				}

				// Check shift
				if ( modifiers.includes( 'shift' ) ) {
					modifiersMatch = modifiersMatch && event.shiftKey;
				}

				// Check main key - use event.code for reliable matching, especially on Mac with Option
				let mainKeyMatches = true;
				if ( mainKey ) {
					// Convert event.code to match our key format
					// event.code is like "KeyP", "KeyK", "Space", "Digit1", etc.
					let codeKey = '';
					if ( event.code ) {
						codeKey = event.code.toLowerCase()
							.replace( /^key/, '' )
							.replace( /^digit/, '' )
							.replace( /^numpad/, '' );
					}

					// Also check event.key as fallback (but be careful on Mac with Option)
					const keyValue = event.key ? event.key.toLowerCase() : '';

					// Handle special keys
					if ( mainKey === 'space' ) {
						mainKeyMatches = codeKey === 'space' || keyValue === ' ' || keyValue === 'space';
					} else {
						// On Mac with Option, event.key might be a special character
						// So prioritize event.code which is more reliable
						if ( isMac && event.altKey ) {
							// Use code primarily, but also check key as fallback
							mainKeyMatches = codeKey === mainKey;
						} else {
							// Match either by code or by key value
							mainKeyMatches = codeKey === mainKey || keyValue === mainKey;
						}
					}
				}

				// All conditions must match
				if ( modifiersMatch && mainKeyMatches ) {
					handler( event );
					break;
				}
			}
		};

		document.addEventListener( 'keydown', handleKeyDown );
		return () => document.removeEventListener( 'keydown', handleKeyDown );
	}, [ bindings, enabled ] );
}

export default useKeyboard;

