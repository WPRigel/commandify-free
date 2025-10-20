import { useEffect } from '@wordpress/element';

function useKeyboard(bindings, enabled = true) {
    useEffect(() => {
        if (!enabled) return;

        const handleKeyDown = (event) => {
            const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;

            for (const [combo, handler] of Object.entries(bindings)) {
                const keys = combo.toLowerCase().split('+');
                const modKey = keys.includes('mod') ? (isMac ? 'meta' : 'ctrl') : null;

                const matches = keys.every(key => {
                    if (key === 'mod') {
                        return modKey === 'meta' ? event.metaKey : event.ctrlKey;
                    }
                    if (key === 'ctrl') return event.ctrlKey;
                    if (key === 'alt') return event.altKey;
                    if (key === 'shift') return event.shiftKey;
                    return event.key.toLowerCase() === key;
                });

                if (matches) {
                    handler(event);
                    break;
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [bindings, enabled]);
}

export default useKeyboard;

