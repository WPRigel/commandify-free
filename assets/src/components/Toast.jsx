import { useEffect } from '@wordpress/element';

function Toast({ toast, onClose }) {
    const { id, message, type } = toast;

    useEffect(() => {
        const timer = setTimeout(() => {
            onClose(id);
        }, 4000);

        return () => clearTimeout(timer);
    }, [id, onClose]);

    return (
        <div className={`commandify-toast commandify-toast-${type}`}>
            <div className="commandify-toast-icon">
                {type === 'success' && <span className="dashicons dashicons-yes-alt"></span>}
                {type === 'error' && <span className="dashicons dashicons-dismiss"></span>}
                {type === 'info' && <span className="dashicons dashicons-info"></span>}
            </div>
            <div className="commandify-toast-message">{message}</div>
            <button
                className="commandify-toast-close"
                onClick={() => onClose(id)}
                aria-label="Close notification"
            >
                <span className="dashicons dashicons-no-alt"></span>
            </button>
        </div>
    );
}

function ToastContainer({ toasts, onClose }) {
    if (toasts.length === 0) {
        return null;
    }

    return (
        <div className="commandify-toast-container">
            {toasts.map(toast => (
                <Toast key={toast.id} toast={toast} onClose={onClose} />
            ))}
        </div>
    );
}

export default ToastContainer;
export { Toast };

