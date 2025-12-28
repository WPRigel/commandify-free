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

	// Phase 7: Fuzzy character matching (40-65 points)
	// Only activate if no good match found yet (score < 70)
	// This handles typos and partial matches
	if ( bestScore < 70 && query.length >= 3 ) {
		// Check against title
		const titleSimilarity = calculateSimilarity( query, searchData.titleLower );
		if ( titleSimilarity > 0.6 ) {
			// Require at least 60% similarity
			const fuzzyScore = Math.round( 40 + titleSimilarity * 25 ); // 40-65 points
			if ( fuzzyScore > bestScore ) {
				bestScore = fuzzyScore;
				matchType = 'fuzzy';

				// Debug logging
				if ( window.commandifyData?.debug ) {
					console.log(
						`[Commandify] Fuzzy match: "${ query }" → "${ command.title }" (similarity: ${ Math.round(
							titleSimilarity * 100
						) }%)`
					);
				}
			}
		}

		// Also check against individual words for better partial matching
		if ( bestScore < 70 && searchData.wordStarts ) {
			for ( const word of searchData.wordStarts ) {
				const wordSimilarity = calculateSimilarity( query, word );
				if ( wordSimilarity > 0.7 ) {
					// Higher threshold for single words
					const fuzzyScore = Math.round( 40 + wordSimilarity * 25 );
					if ( fuzzyScore > bestScore ) {
						bestScore = fuzzyScore;
						matchType = 'fuzzy';
					}
				}
			}
		}
	}

	// 8. Boost by command priority (if set) - Only boost non-perfect matches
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

/**
 * Calculate similarity between two strings using a character-based approach
 * Phase 7: Fuzzy character matching for typos and partial matches
 *
 * @param {string} str1 - First string (query)
 * @param {string} str2 - Second string (target)
 * @returns {number} Similarity score between 0 and 1
 */
function calculateSimilarity( str1, str2 ) {
	// Quick checks for performance
	if ( str1 === str2 ) {
		return 1.0;
	}
	if ( ! str1 || ! str2 ) {
		return 0;
	}
	if ( str1.length < 2 || str2.length < 2 ) {
		return 0;
	}

	// Convert to lowercase for case-insensitive comparison
	const s1 = str1.toLowerCase();
	const s2 = str2.toLowerCase();

	// Calculate character overlap using bigrams (character pairs)
	// This is similar to Dice's coefficient but simplified for performance
	const bigrams1 = getBigrams( s1 );
	const bigrams2 = getBigrams( s2 );

	if ( bigrams1.size === 0 || bigrams2.size === 0 ) {
		return 0;
	}

	// Count matching bigrams
	let matches = 0;
	for ( const bigram of bigrams1 ) {
		if ( bigrams2.has( bigram ) ) {
			matches++;
		}
	}

	// Dice's coefficient: (2 * matches) / (total bigrams)
	const similarity = ( 2.0 * matches ) / ( bigrams1.size + bigrams2.size );

	// Bonus for matching prefix (helps with partial typing)
	const prefixBonus = s2.startsWith( s1 ) ? 0.15 : 0;

	// Bonus for length similarity (penalize very different lengths)
	const lengthRatio = Math.min( s1.length, s2.length ) / Math.max( s1.length, s2.length );
	const lengthBonus = lengthRatio > 0.5 ? ( lengthRatio - 0.5 ) * 0.2 : 0;

	return Math.min( 1.0, similarity + prefixBonus + lengthBonus );
}

/**
 * Extract bigrams (character pairs) from a string
 * @param {string} str - Input string
 * @returns {Set} Set of bigrams
 */
function getBigrams( str ) {
	const bigrams = new Set();
	for ( let i = 0; i < str.length - 1; i++ ) {
		bigrams.add( str.slice( i, i + 2 ) );
	}
	return bigrams;
}
