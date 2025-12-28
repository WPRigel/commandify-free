/**
 * Fuzzy Search Algorithm
 *
 * Core search algorithm with scoring and matching
 * Phase 1: Basic scoring (exact, alias, acronym, word start, contains)
 * Phase 5: Synonym matching for natural language search
 * Uses command.aliases and command.synonyms from command objects
 *
 * @package Commandify
 */

import { SYNONYM_PATTERNS } from './searchAliases';

/**
 * Search commands with fuzzy matching
 * @param {string} query - Search query
 * @param {Array} commands - Indexed commands with searchData
 * @returns {Array} Filtered and sorted commands
 */
export function searchCommands( query, commands ) {
	// Handle empty query: return commands sorted by priority
	if ( ! query || query.trim() === '' ) {
		return commands
			.filter( ( cmd ) => ! cmd.hide?.() )
			.sort( ( a, b ) => {
				const priorityA =
					typeof a.priority === 'number' ? a.priority : 0;
				const priorityB =
					typeof b.priority === 'number' ? b.priority : 0;

				if ( priorityA === priorityB ) {
					return ( a.title || '' ).localeCompare( b.title || '' );
				}
				return priorityB - priorityA;
			} );
	}

	// Handle special queries that bypass fuzzy search
	const trimmedQuery = query.trim();
	const specialQueries = [
		trimmedQuery.startsWith( '>' ), // Namespace mode
		trimmedQuery.toLowerCase().startsWith( 'toggle' ), // Toggle prefix
	];

	if ( specialQueries.some( Boolean ) ) {
		// Return all commands (filters will handle them)
		return commands.filter( ( cmd ) => ! cmd.hide?.() );
	}

	const queryLower = trimmedQuery.toLowerCase();
	const results = [];
	const MAX_RESULTS = 50; // Limit results for performance

	// Early termination: If query is very short, use simpler matching
	if ( queryLower.length <= 1 ) {
		// For single character, only match word starts
		commands.forEach( ( command ) => {
			if ( command.hide?.() ) {
				return;
			}
			if ( ! command.searchData ) {
				return;
			}

			const wordStartMatch = command.searchData.wordStarts.some( ( w ) =>
				w.startsWith( queryLower )
			);

			if ( wordStartMatch ) {
				results.push( {
					...command,
					matchScore: 80,
					matchType: 'word-start',
				} );
			}
		} );

		return results
			.sort( ( a, b ) => b.matchScore - a.matchScore )
			.slice( 0, MAX_RESULTS );
	}

	// Full fuzzy search for longer queries
	commands.forEach( ( command ) => {
		if ( command.hide?.() ) {
			return;
		}
		if ( ! command.searchData ) {
			// Fallback to basic matching if searchData missing
			const titleLower = ( command.title || '' ).toLowerCase();
			if ( titleLower.includes( queryLower ) ) {
				results.push( {
					...command,
					matchScore: 50,
					matchType: 'contains',
				} );
			}
			return;
		}

		const matchResult = calculateMatchScore( queryLower, command );

		if ( matchResult.score > 0 ) {
			results.push( {
				...command,
				matchScore: matchResult.score,
				matchType: matchResult.type,
			} );
		}
	} );

	// Sort by score (highest first), then by priority, then alphabetically
	return results
		.sort( ( a, b ) => {
			if ( b.matchScore !== a.matchScore ) {
				return b.matchScore - a.matchScore;
			}
			// Secondary sort by priority
			const priorityA =
				typeof a.priority === 'number' ? a.priority : 0;
			const priorityB =
				typeof b.priority === 'number' ? b.priority : 0;
			if ( priorityA !== priorityB ) {
				return priorityB - priorityA;
			}
			// Tertiary sort alphabetically
			return ( a.title || '' ).localeCompare( b.title || '' );
		} )
		.slice( 0, MAX_RESULTS );
}

/**
 * Calculate match score for a command against a query
 * Phase 1: Exact, alias, acronym, word start, contains
 * @param {string} query - Search query (lowercase, trimmed)
 * @param {Object} command - Command object with searchData
 * @returns {{score: number, type: string}} Match result with score and type
 */
function calculateMatchScore( query, command ) {
	// Validate inputs
	if ( ! command || ! command.searchData ) {
		return { score: 0, type: 'none' };
	}

	const { searchData } = command;
	let bestScore = 0;
	let matchType = 'none';

	// 1. Exact title match (100 points) - Highest priority
	if ( searchData.titleLower === query ) {
		return { score: 100, type: 'exact' };
	}

	// 2. Command alias match (95 points) - Very high priority
	// Check if query matches any of the command's defined aliases
	if ( searchData.aliases && searchData.aliases.includes( query ) ) {
		// Debug logging
		if ( window.commandifyData?.debug ) {
			console.log( `[Commandify] Alias match: "${ query }" → "${ command.title }"` );
		}
		return { score: 95, type: 'alias' };
	}

	// 3. Exact acronym match (90 points)
	if ( searchData.acronyms && searchData.acronyms.includes( query ) ) {
		bestScore = 90;
		matchType = 'acronym-exact';
	}

	// 4. Acronym starts with query (85 points)
	if ( searchData.acronyms ) {
		const acronymPartial = searchData.acronyms.find( ( a ) =>
			a.startsWith( query )
		);
		if ( acronymPartial && 85 > bestScore ) {
			bestScore = 85;
			matchType = 'acronym-partial';
		}
	}

	// 5. Word start match (80 points)
	if ( searchData.wordStarts ) {
		const wordStartMatch = searchData.wordStarts.some( ( w ) =>
			w.startsWith( query )
		);
		if ( wordStartMatch && 80 > bestScore ) {
			bestScore = 80;
			matchType = 'word-start';
		}
	}

	// Phase 5: Synonym matching (75 points)
	// Check if query is a synonym for any word in the command title
	if ( searchData.wordStarts && 75 > bestScore ) {
		const synonymMatch = searchData.wordStarts.some( ( titleWord ) => {
			// Check if this title word has synonyms defined
			if ( SYNONYM_PATTERNS[ titleWord ] ) {
				// Check if the query matches any of the synonyms
				return SYNONYM_PATTERNS[ titleWord ].includes( query );
			}
			return false;
		} );

		if ( synonymMatch ) {
			bestScore = 75;
			matchType = 'synonym';

			// Debug logging
			if ( window.commandifyData?.debug ) {
				console.log(
					`[Commandify] Synonym match: "${ query }" → "${ command.title }"`
				);
			}
		}
	}

	// 6. Title contains query (70 points)
	if (
		searchData.titleLower &&
		searchData.titleLower.includes( query ) &&
		70 > bestScore
	) {
		bestScore = 70;
		matchType = 'contains';
	}

	// Phase 7: Fuzzy character matching will be added here

	// 7. Boost by command priority (if set) - Only boost non-perfect matches
	if (
		bestScore > 0 &&
		bestScore < 95 &&
		typeof command.priority === 'number'
	) {
		const priorityBoost = Math.min( 5, command.priority * 0.1 ); // Cap boost at 5 points
		bestScore = Math.min( 94, bestScore + priorityBoost ); // Ensure doesn't exceed priority-alias threshold
	}

	return { score: bestScore, type: matchType };
}
