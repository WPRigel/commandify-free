import { useEffect, useRef } from '@wordpress/element';

const DOUBLE_TAP_DELAY = 400;
const MODIFIERS = [ 'mod', 'cmd', 'ctrl', 'alt', 'shift' ];
const MODIFIER_EVENT_KEYS = {
	cmd: [ 'Meta', 'OS' ],
	ctrl: [ 'Control' ],
	alt: [ 'Alt', 'Option' ],
	shift: [ 'Shift' ],
};

const parseCombo = ( combo ) => combo.toLowerCase().split( '+' ).map( ( key ) => key.trim() );
const isDoubleTapCombo = ( keys ) => keys.length === 2 && keys[ 0 ] === keys[ 1 ];

// The pressed modifiers must be exactly the configured ones, with no extras.
function modifiersMatch( event, keys, isMac ) {
	const needsMeta = keys.includes( 'cmd' ) || ( isMac && keys.includes( 'mod' ) );
	const needsCtrl = keys.includes( 'ctrl' ) || ( ! isMac && keys.includes( 'mod' ) );

	return event.metaKey === needsMeta &&
		event.ctrlKey === needsCtrl &&
		event.altKey === keys.includes( 'alt' ) &&
		event.shiftKey === keys.includes( 'shift' );
}

function mainKeyMatches( event, keys, isMac ) {
	const mainKey = keys.find( ( key ) => ! MODIFIERS.includes( key ) );

	// Modifier-only shortcuts must not claim every other key pressed with those modifiers.
	if ( mainKey === undefined ) {
		return Object.values( MODIFIER_EVENT_KEYS ).flat().includes( event.key );
	}

	// event.code is like "KeyP", "Space", "Digit1", etc.
	const codeKey = ( event.code || '' ).toLowerCase().replace( /^(key|digit|numpad)/, '' );
	const keyValue = ( event.key || '' ).toLowerCase();

	if ( mainKey === 'space' ) {
		return codeKey === 'space' || keyValue === ' ' || keyValue === 'space';
	}

	// On Mac with Option, event.key might be a special character, so only trust event.code.
	return codeKey === mainKey || ( ! ( isMac && event.altKey ) && keyValue === mainKey );
}

function consume( event ) {
	event.preventDefault();
	event.stopPropagation();
	event.stopImmediatePropagation();
}

function useKeyboard( bindings, enabled = true ) {
	const lastKeyPressRef = useRef( {} ); // Track last key press time for double-tap detection

	useEffect( () => {
		if ( ! enabled ) {
			return;
		}

		const handleKeyDown = ( event ) => {
			const isMac = navigator.platform.toUpperCase().indexOf( 'MAC' ) >= 0;
			const shortcuts = Object.entries( bindings ).map( ( [ combo, handler ] ) => [ parseCombo( combo ), handler ] );

			// Double-tap shortcuts (e.g., "shift+shift", "mod+mod") type nothing, so they also work in editable fields.
			for ( const [ keys, handler ] of shortcuts ) {
				// A held key is not a new tap.
				if ( ! isDoubleTapCombo( keys ) || event.repeat ) {
					continue;
				}

				const tapKey = keys[ 0 ];
				const modKey = isMac ? 'cmd' : 'ctrl';
				const eventKeys = MODIFIER_EVENT_KEYS[ tapKey === 'mod' ? modKey : tapKey ] || [];

				// Any other key in between (e.g., typing capital letters) cancels the pending tap.
				if ( ! eventKeys.includes( event.key ) || ! modifiersMatch( event, keys, isMac ) ) {
					lastKeyPressRef.current[ tapKey ] = 0;
					continue;
				}

				const now = Date.now();
				if ( now - ( lastKeyPressRef.current[ tapKey ] || 0 ) < DOUBLE_TAP_DELAY ) {
					lastKeyPressRef.current[ tapKey ] = 0; // Reset to prevent triple-tap
					consume( event );
					handler( event );
					return;
				}
				lastKeyPressRef.current[ tapKey ] = now;
			}

			// Don't intercept typing in editable fields, unless it's a modifier combo (like Cmd+K).
			const target = event.target;
			const isEditable = target && (
				target.tagName === 'INPUT' ||
				target.tagName === 'TEXTAREA' ||
				target.isContentEditable ||
				( target.closest && target.closest( '[contenteditable="true"]' ) )
			);
			if ( isEditable && ! ( event.metaKey || event.ctrlKey || event.altKey ) ) {
				return;
			}

			// Handle regular shortcuts
			for ( const [ keys, handler ] of shortcuts ) {
				if (
					! isDoubleTapCombo( keys ) &&
					modifiersMatch( event, keys, isMac ) &&
					mainKeyMatches( event, keys, isMac )
				) {
					// Consume repeats too, so holding the shortcut doesn't trigger the browser's or another plugin's action.
					consume( event );
					if ( ! event.repeat ) {
						handler( event );
					}
					break;
				}
			}
		};

		// A click between two taps (e.g., Shift+click twice) means they are not a double tap.
		const cancelPendingTap = () => {
			lastKeyPressRef.current = {};
		};
		document.addEventListener( 'mousedown', cancelPendingTap, true );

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
					iframeDoc.addEventListener( 'mousedown', cancelPendingTap, true );
					iframeCleanup = () => {
						iframeDoc.removeEventListener( 'keydown', handleKeyDown, true );
						iframeDoc.removeEventListener( 'mousedown', cancelPendingTap, true );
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
			document.removeEventListener( 'mousedown', cancelPendingTap, true );
			clearTimeout( iframeTimeout );
			observer.disconnect();
			if ( iframeCleanup ) {
				iframeCleanup();
			}
		};
	}, [ bindings, enabled ] );
}

export default useKeyboard;

