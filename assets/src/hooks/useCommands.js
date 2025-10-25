import { useState, useEffect } from '@wordpress/element';

function useCommands() {
    const [commands, setCommands] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Get commands from global object (passed via wp_localize_script)
        const loadCommands = () => {
            if (window.commandifyData && window.commandifyData.commands) {
                setCommands([...window.commandifyData.commands]); // Create new array reference to trigger re-render
                setLoading(false);
            } else {
                setError('Commands not available');
                setLoading(false);
            }
        };

        // Load commands initially
        loadCommands();

        // Listen for toggle updates to refresh commands
        const handleToggleUpdate = () => {
            loadCommands();
        };
        window.addEventListener('commandify-toggle-updated', handleToggleUpdate);

        return () => window.removeEventListener('commandify-toggle-updated', handleToggleUpdate);
    }, []);

    return { commands, loading, error };
}

export default useCommands;

