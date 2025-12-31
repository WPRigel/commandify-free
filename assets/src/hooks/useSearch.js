import { useState, useEffect, useMemo, useRef } from '@wordpress/element';
import useDebounce from './useDebounce';
import { buildSearchIndex } from '../utils/searchIndexBuilder';
import { searchCommands as fuzzySearchCommands } from '../utils/fuzzySearch';

/**
 * Feature flag for fuzzy search
 * Phase 1: Enabled for testing navigation commands
 * Phase 10: Will be read from user settings
 */
const ENABLE_FUZZY_SEARCH = true;

/**
 * Generate stable key for commands based on search-relevant properties only
 * This prevents unnecessary search index rebuilds when non-search properties change
 * (e.g., toggle_state, setting.current_value, state_label)
 *
 * @param {Array} commands - Commands array
 * @returns {string} Stable key that only changes when search-relevant properties change
 */
function getCommandsIndexKey( commands ) {
	if ( ! Array.isArray( commands ) || commands.length === 0 ) {
		return '0';
	}

	// Create hash from search-relevant properties only:
	// - id, title, description, category (indexed in searchData)
	// - aliases, synonyms, keywords (indexed in searchData)
	// Excludes: toggle_state, state_label, setting.current_value, icon, callback, priority
	return commands
		.map( ( cmd ) => {
			const parts = [
				cmd.id || '',
				cmd.title || '',
				cmd.description || '',
				cmd.category || '',
				Array.isArray( cmd.aliases ) ? cmd.aliases.join( ',' ) : '',
				Array.isArray( cmd.synonyms ) ? cmd.synonyms.join( ',' ) : '',
				Array.isArray( cmd.keywords ) ? cmd.keywords.join( ',' ) : '',
			];
			return parts.join( '|' );
		} )
		.join( '::' );
}

/**
 * Custom lightweight search algorithm
 * Only matches in title and keywords for accurate results
 * @param commands
 * @param query
 */
function searchCommands( commands, query ) {
	const searchQuery = query.toLowerCase().trim();
	const searchWords = searchQuery.split( /\s+/ ).filter( ( w ) => w.length > 0 );

	// Special handling: if query is exactly "go to" or "navigate", only show navigation commands
	const isNavigateQuery = searchQuery === 'go to' || searchQuery === 'navigate';

	const scored = commands.map( ( cmd ) => {
		let score = 0;
		const title = ( cmd.title || '' ).toLowerCase();
		const keywords = Array.isArray( cmd.keywords ) ? cmd.keywords.map( ( k ) => k.toLowerCase() ) : [];
		const category = ( cmd.category || '' ).toLowerCase();

		// Filter for navigate-only queries
		if ( isNavigateQuery ) {
			if ( category !== 'navigation' ) {
				return { cmd, score: 0 };
			}
			score += 2000; // Very high priority for navigation category
		}

		// Split title into words (by space, dash, arrow)
		const titleWords = title.split( /[\s\-→]+/ ).filter( ( w ) => w.length > 0 );

		// 1. Exact match in title (highest priority)
		if ( title === searchQuery ) {
			score += 1000;
		}

		// 2. Title starts with query (very high priority)
		if ( title.startsWith( searchQuery ) ) {
			score += 800;
		}

		// 3. All search words must match in title or keywords
		// This is the key change - check if ALL words in the query exist
		const allWordsMatch = searchWords.every( ( searchWord ) => {
			// Check if word exists in title words (starts with or exact match)
			const inTitle = titleWords.some( ( tw ) =>
				tw === searchWord || tw.startsWith( searchWord ) || title.includes( searchWord ),
			);

			// Check if word exists in keywords
			const inKeywords = keywords.some( ( k ) =>
				k === searchWord || k.startsWith( searchWord ) || k.includes( searchWord ),
			);

			return inTitle || inKeywords;
		} );

		// If not all words match, return 0 score (exclude this result)
		if ( ! allWordsMatch && ! isNavigateQuery ) {
			return { cmd, score: 0 };
		}

		// 4. Word boundary matches in title (high priority)
		// Count how many search words are found at word boundaries
		let wordBoundaryMatches = 0;
		searchWords.forEach( ( searchWord ) => {
			if ( titleWords.some( ( tw ) => tw.startsWith( searchWord ) ) ) {
				wordBoundaryMatches++;
				score += 300;
			}
		} );

		// 5. Exact word match in title (high priority)
		searchWords.forEach( ( searchWord ) => {
			if ( titleWords.some( ( tw ) => tw === searchWord ) ) {
				score += 250;
			}
		} );

		// 6. Title contains full query phrase (medium-high priority)
		if ( title.includes( searchQuery ) ) {
			score += 150;
		}

		// 7. Keyword exact match (medium priority)
		if ( keywords.some( ( k ) => k === searchQuery ) ) {
			score += 120;
		}

		// 8. Keyword starts with query (medium priority)
		if ( keywords.some( ( k ) => k.startsWith( searchQuery ) ) ) {
			score += 80;
		}

		// 9. Keyword contains query words (lower medium priority)
		searchWords.forEach( ( searchWord ) => {
			if ( keywords.some( ( k ) => k.includes( searchWord ) ) ) {
				score += 30;
			}
		} );

		// 10. Category match (medium priority)
		if ( category === searchQuery ) {
			score += 60;
		}

		// 11. Bonus for matching more words
		if ( wordBoundaryMatches === searchWords.length ) {
			score += 100; // All words matched at boundaries
		}

		// Boost score by priority if set
		const priorityBoost = typeof cmd.priority === 'number' ? cmd.priority * 5 : 0;
		score += priorityBoost;

		return { cmd, score };
	} );

	// Filter out zero scores and sort by score descending
	return scored
		.filter( ( item ) => item.score > 0 )
		.sort( ( a, b ) => b.score - a.score )
		.map( ( item ) => item.cmd );
}

function useSearch( query, commands, debounceDelay = 150 ) {
	const [ results, setResults ] = useState( commands );
	const [ searchTime, setSearchTime ] = useState( 0 );
	const debouncedQuery = useDebounce( query, debounceDelay );

	const sortedCommands = useMemo( () => {
		if ( ! Array.isArray( commands ) ) {
			return [];
		}

		return [ ...commands ].sort( ( a, b ) => {
			const priorityA = typeof a.priority === 'number' ? a.priority : 0;
			const priorityB = typeof b.priority === 'number' ? b.priority : 0;

			if ( priorityA === priorityB ) {
				return ( a.title || '' ).localeCompare( b.title || '' );
			}

			return priorityB - priorityA;
		} );
	}, [ commands ] );

	// Build search index for fuzzy search (only when enabled)
	// Memoized: only rebuilds when search-relevant properties change
	// Uses stable index key to prevent rebuilds on toggle/setting updates
	const commandsIndexKey = useMemo( () => getCommandsIndexKey( sortedCommands ), [ sortedCommands ] );

	// Use ref-based cache for explicit control and to avoid stale data
	// Cache stores searchData separately to avoid stale command properties (toggle_state, etc.)
	const searchDataCacheRef = useRef( {
		key: null,
		searchDataMap: null, // Map of command.id -> searchData
	} );

	const indexedCommands = useMemo( () => {
		if ( ! ENABLE_FUZZY_SEARCH ) {
			return sortedCommands;
		}

		if ( ! Array.isArray( sortedCommands ) || sortedCommands.length === 0 ) {
			return [];
		}

		const start = performance.now();
		let searchDataMap;

		// Check if we can reuse cached searchData
		if (
			searchDataCacheRef.current.key === commandsIndexKey &&
			searchDataCacheRef.current.searchDataMap !== null
		) {
			// Cache hit - reuse searchData but attach to fresh commands
			searchDataMap = searchDataCacheRef.current.searchDataMap;
			if ( window.commandifyData?.debug ) {
				console.log( `[Commandify] Search index cache hit (key: ${ commandsIndexKey.substring( 0, 20 ) }...)` );
			}
		} else {
			// Cache miss - build new searchData
			const indexed = buildSearchIndex( sortedCommands );
			searchDataMap = new Map();
			indexed.forEach( ( cmd ) => {
				if ( cmd.id && cmd.searchData ) {
					searchDataMap.set( cmd.id, cmd.searchData );
				}
			} );

			// Update cache
			searchDataCacheRef.current = {
				key: commandsIndexKey,
				searchDataMap,
			};

			const duration = performance.now() - start;
			if ( window.commandifyData?.debug ) {
				console.log( `[Commandify] Search index built in ${ duration.toFixed( 2 ) }ms for ${ sortedCommands.length } commands` );
			}
		}

		// Always attach searchData to the LATEST command objects to avoid stale toggle_state
		return sortedCommands.map( ( command ) => {
			const searchData = searchDataMap.get( command.id );
			if ( searchData ) {
				return { ...command, searchData };
			}
			return command;
		} );
		// Note: We intentionally spread command here to create a new reference
		// This ensures React detects changes when toggle_state is mutated
		// Depend on both commandsIndexKey and sortedCommands
		// commandsIndexKey: stable key based on search-relevant properties only
		// sortedCommands: ensures useMemo triggers to run cache check
		// Cache check prevents rebuilds when commandsIndexKey is unchanged (toggle/setting updates)
	}, [ commandsIndexKey, sortedCommands ] );

	useEffect( () => {
		if ( ! debouncedQuery ) {
			// Phase 8: For empty queries, still use fuzzy search to apply context boost
			const commandsToUse = ENABLE_FUZZY_SEARCH
				? fuzzySearchCommands( '', indexedCommands ) // Empty query applies context boost
				: sortedCommands;
			setResults( commandsToUse );
			setSearchTime( 0 );
			return;
		}

		// Special queries that should bypass search and let filters handle them
		const specialQueries = [
			debouncedQuery.trim().startsWith( '>' ), // Namespace mode
			debouncedQuery.trim().toLowerCase().startsWith( 'toggle' ), // Toggle prefix
		];

		if ( specialQueries.some( Boolean ) ) {
			// Don't filter - return all commands so filters can process them
			const commandsToUse = ENABLE_FUZZY_SEARCH ? indexedCommands : sortedCommands;
			setResults( commandsToUse );
			setSearchTime( 0 );
			return;
		}

		const start = performance.now();
		let filtered;

		if ( ENABLE_FUZZY_SEARCH ) {
			// Use fuzzy search algorithm
			filtered = fuzzySearchCommands( debouncedQuery, indexedCommands );
		} else {
			// Use existing search algorithm
			filtered = searchCommands( sortedCommands, debouncedQuery );
		}

		const duration = performance.now() - start;

		setResults( filtered );
		setSearchTime( duration );
	}, [ debouncedQuery, sortedCommands, indexedCommands ] );

	return {
		results,
		searching: false,
		searchTime,
	};
}

export default useSearch;

