import { useEffect, useRef } from '@wordpress/element';

function useKeyboard( bindings, enabled = true ) {
	const lastKeyPressRef = useRef( {} ); // Track last key press time for double-tap detection

	useEffect( () => {
		if ( ! enabled ) {
			return;
		}

		const handleKeyDown = ( event ) => {
			// Don't intercept if user is typing in an input field, textarea, or contenteditable element
			// UNLESS it's a modifier combo (like Cmd+K) - those should work even when typing
			const target = event.target;
			const isEditable = target && (
				target.tagName === 'INPUT' ||
				target.tagName === 'TEXTAREA' ||
				target.isContentEditable ||
				( target.closest && target.closest( '[contenteditable="true"]' ) )
			);

			// Check if this is a modifier combo (Cmd/Ctrl/Alt + key)
			const hasModifier = event.metaKey || event.ctrlKey || event.altKey;

			// If user is typing in an editable field and it's NOT a modifier combo, don't intercept
			if ( isEditable && ! hasModifier ) {
				return;
			}

			const isMac = navigator.platform.toUpperCase().indexOf( 'MAC' ) >= 0;

			// Handle double-tap shortcuts (e.g., "shift+shift", "cmd+cmd", "ctrl+ctrl", "alt+alt")
			for ( const [ combo, handler ] of Object.entries( bindings ) ) {
				const keys = combo.toLowerCase().split( '+' ).map( ( k ) => k.trim() );

				// Check if this is a double-tap shortcut (same key twice)
				if ( keys.length === 2 && keys[ 0 ] === keys[ 1 ] ) {
					const doubleTapKey = keys[ 0 ];
					let isDoubleTap = false;
					let keyPressed = false;

					// Determine which key was pressed
					if ( doubleTapKey === 'shift' && event.shiftKey && event.key === 'Shift' ) {
						keyPressed = true;
					} else if ( doubleTapKey === 'cmd' && event.metaKey && ( event.key === 'Meta' || event.key === 'OS' ) ) {
						keyPressed = true;
					} else if ( doubleTapKey === 'ctrl' && event.ctrlKey && event.key === 'Control' ) {
						keyPressed = true;
					} else if ( doubleTapKey === 'alt' && event.altKey && ( event.key === 'Alt' || event.key === 'Option' ) ) {
						keyPressed = true;
					} else if ( doubleTapKey === 'mod' ) {
						// mod = Cmd on Mac, Ctrl on Windows/Linux
						if ( isMac && event.metaKey && ( event.key === 'Meta' || event.key === 'OS' ) ) {
							keyPressed = true;
						} else if ( ! isMac && event.ctrlKey && event.key === 'Control' ) {
							keyPressed = true;
						}
					}

					if ( keyPressed ) {
						const now = Date.now();
						const lastPress = lastKeyPressRef.current[ doubleTapKey ];
						const doubleTapDelay = 400; // 400ms window for double-tap

						if ( lastPress && ( now - lastPress ) < doubleTapDelay ) {
							// Double-tap detected!
							isDoubleTap = true;
							lastKeyPressRef.current[ doubleTapKey ] = 0; // Reset to prevent triple-tap
						} else {
							// First tap - record timestamp
							lastKeyPressRef.current[ doubleTapKey ] = now;
						}

						if ( isDoubleTap ) {
							event.preventDefault();
							event.stopPropagation();
							event.stopImmediatePropagation();
							handler( event );
							return; // Exit early, double-tap handled
						} else {
							continue; // Wait for second tap
						}
					}
				}
			}

			// Handle regular shortcuts
			for ( const [ combo, handler ] of Object.entries( bindings ) ) {
				const keys = combo.toLowerCase().split( '+' ).map( ( k ) => k.trim() );

				// Skip double-tap shortcuts (already handled above)
				if ( keys.length === 2 && keys[ 0 ] === keys[ 1 ] ) {
					continue;
				}

				// Separate modifiers from the main key
				const modifiers = keys.filter( ( key ) =>
					key === 'mod' || key === 'ctrl' || key === 'alt' || key === 'shift',
				);
				const mainKey = keys.find( ( key ) =>
					key !== 'mod' && key !== 'ctrl' && key !== 'alt' && key !== 'shift',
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
					// Prevent default and stop propagation to prevent other handlers (like Elementor) from intercepting
					event.preventDefault();
					event.stopPropagation();
					event.stopImmediatePropagation();
					handler( event );
					break;
				}
			}
		};

		// Use capture phase (true) to catch events before Elementor and other handlers
		// This ensures our handler runs first, especially in Elementor editor
		document.addEventListener( 'keydown', handleKeyDown, true );

		// Also listen to events inside Elementor's preview iframe
		// Elementor uses an iframe for the preview, and keyboard events inside it won't bubble to main document
		let iframeCleanup = null;
		const setupIframeListener = () => {
			// Check if Elementor preview iframe exists
			const previewIframe = document.getElementById( 'elementor-preview-iframe' );
			if ( previewIframe && previewIframe.contentWindow && previewIframe.contentWindow.document ) {
				try {
					const iframeDoc = previewIframe.contentWindow.document;
					iframeDoc.addEventListener( 'keydown', handleKeyDown, true );
					iframeCleanup = () => {
						iframeDoc.removeEventListener( 'keydown', handleKeyDown, true );
					};
				} catch ( e ) {
					// Cross-origin iframe or not ready yet - ignore
				}
			}
		};

		// Try to setup iframe listener immediately
		setupIframeListener();

		// Also try after a short delay in case iframe loads later
		const iframeTimeout = setTimeout( setupIframeListener, 500 );

		// Watch for iframe being added dynamically
		const observer = new MutationObserver( () => {
			if ( ! iframeCleanup ) {
				setupIframeListener();
			}
		} );
		observer.observe( document.body, { childList: true, subtree: true } );

		return () => {
			document.removeEventListener( 'keydown', handleKeyDown, true );
			clearTimeout( iframeTimeout );
			observer.disconnect();
			if ( iframeCleanup ) {
				iframeCleanup();
			}
		};
	}, [ bindings, enabled ] );
}

export default useKeyboard;

