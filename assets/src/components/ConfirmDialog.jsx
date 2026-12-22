import { useEffect, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import useDialogFocus from '../hooks/useDialogFocus';

function ConfirmDialog( { isOpen, onConfirm, onCancel, title, message, confirmText, cancelText, destructive } ) {
	const confirmRef = useRef( null );
	const dialogRef = useDialogFocus( { isOpen, initialFocusRef: confirmRef } );

	useEffect( () => {
		if ( ! isOpen ) {
			return;
		}

		const handleKeyDown = ( e ) => {
			if ( e.key === 'Escape' ) {
				e.preventDefault();
				onCancel();
			} else if ( e.key === 'Enter' && e.repeat ) {
				// Still held from opening this dialog. A new press clicks the focused button.
				e.preventDefault();
			}
		};

		document.addEventListener( 'keydown', handleKeyDown );
		return () => document.removeEventListener( 'keydown', handleKeyDown );
	}, [ isOpen, onCancel ] );

	if ( ! isOpen ) {
		return null;
	}

	return (
		<div className="commandify-confirm-overlay">
			<div className="commandify-confirm-dialog" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="commandify-confirm-title" aria-describedby="commandify-confirm-message">
				<div className="commandify-confirm-header">
					<h3 id="commandify-confirm-title">{title || __( 'Confirm Action', 'commandify' )}</h3>
				</div>
				<div className="commandify-confirm-body">
					<p id="commandify-confirm-message">{message}</p>
				</div>
				<div className="commandify-confirm-footer">
					<button
						type="button"
						className="commandify-confirm-cancel"
						onClick={onCancel}
					>
						{cancelText || __( 'Cancel', 'commandify' )}
					</button>
					<button
						type="button"
						className={`commandify-confirm-button ${ destructive ? 'is-destructive' : '' }`}
						onClick={onConfirm}
						ref={confirmRef}
					>
						{confirmText || __( 'Confirm', 'commandify' )}
					</button>
				</div>
			</div>
		</div>
	);
}

export default ConfirmDialog;

