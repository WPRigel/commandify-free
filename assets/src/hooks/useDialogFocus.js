import { useEffect, useLayoutEffect, useRef } from '@wordpress/element';

const TABBABLE = 'a[href], button:not([disabled]):not([tabindex="-1"]), input:not([disabled])';

// The focused element, also inside same-origin iframes such as the block editor canvas.
function getFocusedElement() {
	let element = document.activeElement;
	while ( element?.contentDocument?.activeElement && element.contentDocument.activeElement !== element.contentDocument.body ) {
		element = element.contentDocument.activeElement;
	}
	return element;
}

export function isFocusLost() {
	return ! document.activeElement || document.activeElement === document.body;
}

/**
 * Keyboard focus for a modal dialog: moves it in on open, keeps Tab inside, and gives it back on close.
 *
 * @param {Object}  options
 * @param {boolean} options.isOpen          Whether the dialog is open.
 * @param {Object}  options.initialFocusRef Element that gets focus on open.
 * @param {boolean} options.trapFocus       Set to false while another dialog is open on top.
 * @return {Object} Ref for the dialog element.
 */
function useDialogFocus( { isOpen, initialFocusRef, trapFocus = true } ) {
	const dialogRef = useRef( null );
	const previousFocusRef = useRef( null );

	// Moves focus during the tap that opens the dialog, or iOS does not show the on-screen keyboard.
	useLayoutEffect( () => {
		if ( isOpen ) {
			previousFocusRef.current = getFocusedElement();
			initialFocusRef.current?.focus();
		}
	}, [ isOpen, initialFocusRef ] );

	useEffect( () => {
		if ( ! isOpen ) {
			return undefined;
		}

		return () => {
			const previous = previousFocusRef.current;
			// An action may have moved focus on purpose, so only replace focus that was lost with the dialog.
			if ( ! previous?.isConnected || ! isFocusLost() ) {
				return;
			}
			if ( previous.ownerDocument !== document ) {
				previous.ownerDocument.defaultView?.frameElement?.focus( { preventScroll: true } );
			}
			previous.focus( { preventScroll: true } );
		};
	}, [ isOpen ] );

	useEffect( () => {
		if ( ! isOpen || ! trapFocus ) {
			return undefined;
		}

		const handleTab = ( event ) => {
			const tabbable = dialogRef.current ? [ ...dialogRef.current.querySelectorAll( TABBABLE ) ] : [];
			if ( event.key !== 'Tab' || ! tabbable.length ) {
				return;
			}
			const first = tabbable[ 0 ];
			const last = tabbable[ tabbable.length - 1 ];
			const isInside = dialogRef.current.contains( document.activeElement );

			if ( ! isInside || document.activeElement === ( event.shiftKey ? first : last ) ) {
				event.preventDefault();
				( event.shiftKey ? last : first ).focus();
			}
		};

		document.addEventListener( 'keydown', handleTab );
		return () => document.removeEventListener( 'keydown', handleTab );
	}, [ isOpen, trapFocus ] );

	return dialogRef;
}

export default useDialogFocus;
