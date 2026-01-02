import { useState, useEffect, useMemo, useRef } from '@wordpress/element';
import useDebounce from './useDebounce';
import { buildSearchIndex } from '../utils/searchIndexBuilder';
import { searchCommands } from '../utils/fuzzySearch';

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
				// eslint-disable-next-line no-console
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
				// eslint-disable-next-line no-console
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
			// For empty queries, still use fuzzy search to apply context boost
			const commandsToUse = searchCommands( '', indexedCommands ); // Empty query applies context boost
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
			setResults( indexedCommands );
			setSearchTime( 0 );
			return;
		}

		const start = performance.now();

		// Use fuzzy search algorithm
		const filtered = searchCommands( debouncedQuery, indexedCommands );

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

