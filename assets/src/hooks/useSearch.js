import { useState, useEffect, useMemo } from '@wordpress/element';
import useDebounce from './useDebounce';

/**
 * Custom lightweight search algorithm
 * Scores commands based on multiple match types for fast performance
 */
function searchCommands(commands, query) {
    const searchQuery = query.toLowerCase().trim();
    const searchWords = searchQuery.split(/\s+/);

    // Special handling: if query is exactly "go to" or "navigate", only show navigation commands
    const isNavigateQuery = searchQuery === 'go to' || searchQuery === 'navigate';

    const scored = commands.map(cmd => {
        let score = 0;
        const title = (cmd.title || '').toLowerCase();
        const description = (cmd.description || '').toLowerCase();
        const keywords = Array.isArray(cmd.keywords) ? cmd.keywords.map(k => k.toLowerCase()) : [];
        const category = (cmd.category || '').toLowerCase();

        // Filter for navigate-only queries
        if (isNavigateQuery) {
            if (category !== 'navigation') {
                return { cmd, score: 0 };
            }
            score += 2000; // Very high priority for navigation category
        }

        // 1. Exact match in title (highest priority)
        if (title === searchQuery) {
            score += 1000;
        }

        // 2. Title starts with query (very high priority)
        if (title.startsWith(searchQuery)) {
            score += 500;
        }

        // 3. Word boundary match in title (high priority)
        const titleWords = title.split(/\s+/);
        searchWords.forEach(word => {
            if (titleWords.some(tw => tw.startsWith(word))) {
                score += 200;
            }
        });

        // 4. Title contains query (medium-high priority)
        if (title.includes(searchQuery)) {
            score += 100;
        }

        // 5. Keyword exact match (medium priority)
        if (keywords.some(k => k === searchQuery)) {
            score += 80;
        }

        // 6. Keyword contains query (medium priority)
        if (keywords.some(k => k.includes(searchQuery))) {
            score += 50;
        }

        // 7. Category match (medium priority)
        if (category.includes(searchQuery)) {
            score += 40;
        }

        // 8. Description contains query (lower priority)
        if (description.includes(searchQuery)) {
            score += 30;
        }

        // 9. Multi-word matching in description
        const descWords = description.split(/\s+/);
        searchWords.forEach(word => {
            if (descWords.some(dw => dw.includes(word))) {
                score += 10;
            }
        });

        // Boost score by priority if set
        const priorityBoost = typeof cmd.priority === 'number' ? cmd.priority * 5 : 0;
        score += priorityBoost;

        return { cmd, score };
    });

    // Filter out zero scores and sort by score descending
    return scored
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .map(item => item.cmd);
}

function useSearch(query, commands, debounceDelay = 150) {
    const [results, setResults] = useState(commands);
    const [searchTime, setSearchTime] = useState(0);
    const debouncedQuery = useDebounce(query, debounceDelay);

    const sortedCommands = useMemo(() => {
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
            setResults(sortedCommands);
            setSearchTime(0);
            return;
        }

        const start = performance.now();
        const filtered = searchCommands(sortedCommands, debouncedQuery);
        const duration = performance.now() - start;

        setResults(filtered);
        setSearchTime(duration);
    }, [debouncedQuery, sortedCommands]);

    return {
        results,
        searching: false,
        searchTime
    };
}

export default useSearch;

