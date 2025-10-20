import { useState, useEffect, useMemo } from '@wordpress/element';
import useDebounce from './useDebounce';

function getMatchScore(command, query) {
    const searchTerm = query.toLowerCase();
    const title = (command.title || '').toLowerCase();
    const description = (command.description || '').toLowerCase();
    const category = Array.isArray(command.category)
        ? command.category.join(' ').toLowerCase()
        : (command.category || '').toLowerCase();
    const keywords = Array.isArray(command.keywords) ? command.keywords : [];

    if (!searchTerm) {
        return 0;
    }

    if (title === searchTerm) {
        return 100;
    }

    if (title.startsWith(searchTerm)) {
        return 80;
    }

    if (title.includes(searchTerm)) {
        return 60;
    }

    for (const keyword of keywords) {
        if ((keyword || '').toLowerCase().includes(searchTerm)) {
            return 50;
        }
    }

    if (description.includes(searchTerm) || category.includes(searchTerm)) {
        return 40;
    }

    return 0;
}

function useSearch(query, commands) {
    const [results, setResults] = useState(commands);
    const debouncedQuery = useDebounce(query, 150);

    const baseCommands = useMemo(() => {
        if (!Array.isArray(commands)) {
            return [];
        }

        return [...commands].sort((a, b) => {
            const priorityA = typeof a.priority === 'number' ? a.priority : 0;
            const priorityB = typeof b.priority === 'number' ? b.priority : 0;

            if (priorityA === priorityB) {
                return (a.title || '').localeCompare(b.title || '');
            }

            return priorityB - priorityA;
        });
    }, [commands]);

    useEffect(() => {
        if (!debouncedQuery) {
            setResults(baseCommands);
            return;
        }

        const ranked = baseCommands
            .map((command) => ({
                command,
                score: getMatchScore(command, debouncedQuery)
            }))
            .filter((item) => item.score > 0)
            .sort((a, b) => {
                if (b.score === a.score) {
                    const priorityA = typeof a.command.priority === 'number' ? a.command.priority : 0;
                    const priorityB = typeof b.command.priority === 'number' ? b.command.priority : 0;

                    if (priorityA === priorityB) {
                        return (a.command.title || '').localeCompare(b.command.title || '');
                    }

                    return priorityB - priorityA;
                }

                return b.score - a.score;
            })
            .map((item) => item.command);

        setResults(ranked);
    }, [debouncedQuery, baseCommands]);

    return { results, searching: false };
}

export default useSearch;

