import { useState, useEffect } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';

function useCommands() {
    const [commands, setCommands] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCommands = async () => {
            try {
                setLoading(true);
                const response = await apiFetch({
                    path: '/commandify/v1/commands'
                });
                setCommands(response.data || []);
                setError(null);
            } catch (err) {
                setError(err.message);
                setCommands([]);
            } finally {
                setLoading(false);
            }
        };

        fetchCommands();
    }, []);

    return { commands, loading, error };
}

export default useCommands;

