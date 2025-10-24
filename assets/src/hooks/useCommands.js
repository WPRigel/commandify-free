import { useState, useEffect } from '@wordpress/element';

function useCommands() {
    const [commands, setCommands] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Get commands from global object (passed via wp_localize_script)
        if (window.commandifyData && window.commandifyData.commands) {
            setCommands(window.commandifyData.commands);
            setLoading(false);
        } else {
            setError('Commands not available');
            setLoading(false);
        }
    }, []);

    return { commands, loading, error };
}

export default useCommands;

