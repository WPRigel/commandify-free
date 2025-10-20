import { useEffect } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

function ConfirmDialog({ isOpen, onConfirm, onCancel, title, message, confirmText, cancelText, destructive }) {
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                onCancel();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                onConfirm();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onConfirm, onCancel]);

    if (!isOpen) {
        return null;
    }

    return (
        <div className="commandify-confirm-overlay">
            <div className="commandify-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
                <div className="commandify-confirm-header">
                    <h3 id="confirm-title">{title || __('Confirm Action', 'commandify')}</h3>
                </div>
                <div className="commandify-confirm-body">
                    <p>{message}</p>
                </div>
                <div className="commandify-confirm-footer">
                    <button
                        type="button"
                        className="commandify-confirm-cancel"
                        onClick={onCancel}
                    >
                        {cancelText || __('Cancel', 'commandify')}
                    </button>
                    <button
                        type="button"
                        className={`commandify-confirm-button ${destructive ? 'is-destructive' : ''}`}
                        onClick={onConfirm}
                        autoFocus
                    >
                        {confirmText || __('Confirm', 'commandify')}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmDialog;

