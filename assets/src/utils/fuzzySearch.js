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
 * Calculate context relevance boost for a command
 * Phase 8: Context-aware scoring based on current screen/page
 * @param {Object} command - Command object
 * @param {Object} context - Current context from window.commandifyData
 * @returns {number} Context boost (0-15 points)
 */
export function calculateContextBoost( command, context ) {
	if ( ! context || ! command ) {
		return 0;
	}

	let boost = 0;
	const { currentScreen, postType, adminPage, isBlockEditor } = context;

	// 1. Post type context matching
	if ( postType ) {
		// Boost commands related to current post type
		const titleLower = ( command.title || '' ).toLowerCase();
		const categoryLower = ( command.category || '' ).toLowerCase();

		if ( 'post' === postType ) {
			if (
				titleLower.includes( 'post' ) ||
				categoryLower.includes( 'post' )
			) {
				boost += 10;
			}
		} else if ( 'page' === postType ) {
			if (
				titleLower.includes( 'page' ) ||
				categoryLower.includes( 'page' )
			) {
				boost += 10;
			}
		} else {
			// Custom post type
			if (
				titleLower.includes( postType ) ||
				categoryLower.includes( postType )
			) {
				boost += 10;
			}
		}

		// Boost general post-related actions when editing any post
		if ( currentScreen && currentScreen.includes( '-edit' ) ) {
			if (
				titleLower.includes( 'publish' ) ||
				titleLower.includes( 'save' ) ||
				titleLower.includes( 'preview' ) ||
				titleLower.includes( 'trash' )
			) {
				boost += 8;
			}
		}
	}

	// 2. Admin page context matching (high boost to override priority)
	if ( adminPage ) {
		const titleLower = ( command.title || '' ).toLowerCase();

		if ( adminPage.includes( 'plugins' ) && titleLower.includes( 'plugin' ) ) {
			boost += 150;
		} else if ( adminPage.includes( 'themes' ) && titleLower.includes( 'theme' ) ) {
			boost += 150;
		} else if ( adminPage.includes( 'users' ) && titleLower.includes( 'user' ) ) {
			boost += 150;
		} else if ( adminPage.includes( 'options' ) && titleLower.includes( 'settings' ) ) {
			boost += 150;
		} else if ( adminPage.includes( 'upload' ) && titleLower.includes( 'media' ) ) {
			boost += 150;
		} else if ( adminPage.includes( 'edit-comments' ) && titleLower.includes( 'comment' ) ) {
			boost += 150;
		}
	}

	// 3. Screen context matching
	if ( currentScreen ) {
		const titleLower = ( command.title || '' ).toLowerCase();
		const categoryLower = ( command.category || '' ).toLowerCase();

		// Dashboard screen
		if ( currentScreen.includes( 'dashboard' ) ) {
			if ( titleLower.includes( 'dashboard' ) || categoryLower.includes( 'dashboard' ) ) {
				boost += 10;
			}
		}

		// Tools screen
		if ( currentScreen.includes( 'tools' ) ) {
			if ( titleLower.includes( 'tools' ) || categoryLower.includes( 'tools' ) ) {
				boost += 10;
			}
		}

		// Settings screens
		if ( currentScreen.includes( 'settings' ) || currentScreen.includes( 'options' ) ) {
			if ( titleLower.includes( 'settings' ) || categoryLower.includes( 'settings' ) ) {
				boost += 10;
			}
		}
	}

	// 4. Block editor context
	if ( isBlockEditor ) {
		const titleLower = ( command.title || '' ).toLowerCase();
		if ( titleLower.includes( 'editor' ) || titleLower.includes( 'block' ) ) {
			boost += 8;
		}
	}

	// Cap maximum context boost at 200 points
	const finalBoost = Math.min( 200, boost );

	// Debug logging
	if ( finalBoost > 0 && window.commandifyData?.debug ) {
		console.log(
			`[Commandify] Context boost: "${ command.title }" +${ finalBoost } (screen: ${ currentScreen }, postType: ${ postType }, page: ${ adminPage })`
		);
	}

	return finalBoost;
}

/**
 * Search commands with fuzzy matching
 * @param {string} query - Search query
 * @param {Array} commands - Indexed commands with searchData
 * @returns {Array} Filtered and sorted commands
 */
export function searchCommands( query, commands ) {
	// Phase 8: Get context for context-aware scoring
	const context = window.commandifyData || {};

	// Handle empty query: return commands sorted by priority + context
	if ( ! query || query.trim() === '' ) {
		return commands
			.filter( ( cmd ) => ! cmd.hide?.() )
			.map( ( cmd ) => {
				// Phase 8: Apply context boost even for empty queries
				const contextBoost = calculateContextBoost( cmd, context );
				return {
					...cmd,
					contextBoost,
					effectivePriority: ( typeof cmd.priority === 'number' ? cmd.priority : 0 ) + contextBoost,
				};
			} )
			.sort( ( a, b ) => {
				// Sort by effective priority (priority + context boost)
				if ( a.effectivePriority !== b.effectivePriority ) {
					return b.effectivePriority - a.effectivePriority;
				}
				// Alphabetically if same priority
				return ( a.title || '' ).localeCompare( b.title || '' );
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
				// Phase 8: Apply context boost even for single character queries
				const contextBoost = calculateContextBoost( command, context );
				const finalScore = 80 + contextBoost;

				results.push( {
					...command,
					matchScore: finalScore,
					matchType: 'word-start',
					contextBoost, // Store for debugging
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
			// Phase 8: Apply context boost to matched commands
			const contextBoost = calculateContextBoost( command, context );
			const finalScore = matchResult.score + contextBoost;

			results.push( {
				...command,
				matchScore: finalScore,
				matchType: matchResult.type,
				contextBoost, // Store for debugging
			} );
		}
	} );

	// Debug logging for "new post" search
	if ( window.commandifyData?.debug && queryLower.includes( 'new' ) && queryLower.includes( 'post' ) ) {
		console.log( '[Fuzzy Search] Query:', queryLower );
		console.log( '[Fuzzy Search] Results before sort:', results.slice( 0, 10 ).map( r => ( {
			title: r.title,
			matchScore: r.matchScore,
			matchType: r.matchType,
			contextBoost: r.contextBoost,
			priority: r.priority,
		} ) ) );
	}

	// Sort by score (highest first), then by priority, then alphabetically
	const sorted = results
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

	// Debug logging after sort
	if ( window.commandifyData?.debug && queryLower.includes( 'new' ) && queryLower.includes( 'post' ) ) {
		console.log( '[Fuzzy Search] Results after sort:', sorted.slice( 0, 10 ).map( r => ( {
			title: r.title,
			matchScore: r.matchScore,
			matchType: r.matchType,
			contextBoost: r.contextBoost,
			priority: r.priority,
		} ) ) );
	}

	return sorted;
}

/**
 * Calculate match score for a command against a query
 * Phase 1: Exact, alias, acronym, word start, contains
 * Phase 9: Multi-word query support - all words must match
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

	// Phase 9: Split query into words for multi-word search
	const queryWords = query.split( /\s+/ ).filter( ( w ) => w.length > 0 );
	const isSingleWord = queryWords.length === 1;

	// For single-word queries, use existing logic
	if ( isSingleWord ) {
		return calculateSingleWordMatch( query, command, searchData );
	}

	// For multi-word queries, all words must match
	return calculateMultiWordMatch( queryWords, command, searchData, query );
}

/**
 * Calculate match score for single-word queries
 * @param {string} query - Search query (lowercase, trimmed)
 * @param {Object} command - Command object
 * @param {Object} searchData - Pre-built search data
 * @returns {{score: number, type: string}} Match result
 */
function calculateSingleWordMatch( query, command, searchData ) {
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

	// Phase 9: Keywords matching (65 points)
	// Check if query matches any keywords
	if ( searchData.keywords && searchData.keywords.length > 0 && 65 > bestScore ) {
		const keywordExactMatch = searchData.keywords.some( ( k ) => k === query );
		const keywordStartsWith = searchData.keywords.some( ( k ) => k.startsWith( query ) );
		const keywordContains = searchData.keywords.some( ( k ) => k.includes( query ) );

		if ( keywordExactMatch ) {
			bestScore = 65;
			matchType = 'keyword-exact';
		} else if ( keywordStartsWith && 64 > bestScore ) {
			bestScore = 64;
			matchType = 'keyword-starts';
		} else if ( keywordContains && 63 > bestScore ) {
			bestScore = 63;
			matchType = 'keyword-contains';
		}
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

	// Phase 9: Description matching (35 points) - Lowest priority
	// Only match if nothing better found
	if ( searchData.descriptionWords && searchData.descriptionWords.length > 0 && 35 > bestScore ) {
		const descriptionMatch = searchData.descriptionWords.some( ( w ) =>
			w.includes( query ) || query.includes( w )
		);

		if ( descriptionMatch ) {
			bestScore = 35;
			matchType = 'description';
		}
	}

	// Phase 9: Category matching (30 points) - Lowest priority
	// Only match if nothing better found
	if ( searchData.category && 30 > bestScore ) {
		if ( searchData.category === query ) {
			bestScore = 32;
			matchType = 'category-exact';
		} else if ( searchData.category.includes( query ) ) {
			bestScore = 30;
			matchType = 'category-contains';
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
 * Calculate match score for multi-word queries
 * Phase 9: All query words must match somewhere in the command
 * @param {Array<string>} queryWords - Array of query words
 * @param {Object} command - Command object
 * @param {Object} searchData - Pre-built search data
 * @param {string} fullQuery - Full query string for phrase matching
 * @returns {{score: number, type: string}} Match result
 */
function calculateMultiWordMatch( queryWords, command, searchData, fullQuery ) {
	// Check if full phrase matches first (highest priority)
	if ( searchData.titleLower === fullQuery ) {
		return { score: 100, type: 'exact' };
	}

	if ( searchData.aliases && searchData.aliases.includes( fullQuery ) ) {
		return { score: 95, type: 'alias' };
	}

	// For each word, find where it matches
	const wordMatches = queryWords.map( ( word ) => {
		return findWordMatch( word, searchData, command );
	} );

	// If ANY word doesn't match, exclude this command
	if ( wordMatches.some( ( m ) => m.score === 0 ) ) {
		return { score: 0, type: 'none' };
	}

	// Calculate combined score based on where words matched
	let totalScore = 0;
	let matchType = 'multi-word';

	// Count matches by location
	const titleMatches = wordMatches.filter( ( m ) => m.location === 'title' ).length;
	const keywordMatches = wordMatches.filter( ( m ) => m.location === 'keyword' ).length;
	const descriptionMatches = wordMatches.filter( ( m ) => m.location === 'description' ).length;

	// Scoring strategy:
	// - All words in title: 85 points (high priority)
	// - Mix of title + keywords: 75 points
	// - Any word in description: Lower score significantly
	if ( titleMatches === queryWords.length ) {
		// All words found in title
		totalScore = 85;
		matchType = 'multi-word-title';

		// Bonus if title contains the full phrase
		if ( searchData.titleLower.includes( fullQuery ) ) {
			totalScore = 90;
			matchType = 'multi-word-phrase';
		}

		// Phase 9: Boost default WordPress post types over custom post types
		// When searching "new post", prioritize "Posts → Add post" over "Musing → Add new"
		const titleLower = searchData.titleLower;
		const isDefaultPostType =
			titleLower.includes( 'posts →' ) ||
			titleLower.includes( 'pages →' ) ||
			titleLower.includes( '→ post' ) ||
			titleLower.includes( '→ page' );

		if ( isDefaultPostType ) {
			// Check if query contains default post type keywords
			const queryHasPostType =
				queryWords.includes( 'post' ) ||
				queryWords.includes( 'page' );

			if ( queryHasPostType ) {
				totalScore += 10; // Boost default post types
			}
		}
	} else if ( titleMatches > 0 && keywordMatches > 0 ) {
		// Words split between title and keywords
		totalScore = 75;
		matchType = 'multi-word-mixed';
	} else if ( keywordMatches === queryWords.length ) {
		// All words in keywords
		totalScore = 70;
		matchType = 'multi-word-keywords';
	} else if ( descriptionMatches > 0 ) {
		// Some words only in description - very low priority
		totalScore = 38;
		matchType = 'multi-word-description';
	} else {
		// Fallback - at least all words matched somewhere
		totalScore = 60;
		matchType = 'multi-word-mixed';
	}

	// Apply priority boost (small)
	if (
		totalScore > 0 &&
		totalScore < 95 &&
		typeof command.priority === 'number'
	) {
		const priorityBoost = Math.min( 5, command.priority * 0.1 );
		totalScore = Math.min( 94, totalScore + priorityBoost );
	}

	return { score: totalScore, type: matchType };
}

/**
 * Find best match location for a single word
 * @param {string} word - Single query word
 * @param {Object} searchData - Pre-built search data
 * @param {Object} command - Command object
 * @returns {{score: number, location: string}} Match info
 */
function findWordMatch( word, searchData, command ) {
	// Check title (highest priority)
	if ( searchData.titleLower && searchData.titleLower.includes( word ) ) {
		return { score: 80, location: 'title' };
	}

	// Check word starts
	if ( searchData.wordStarts && searchData.wordStarts.some( ( w ) => w.startsWith( word ) ) ) {
		return { score: 80, location: 'title' };
	}

	// Phase 9: Check synonyms - if query word is a synonym for any title word
	// Example: searching "new" should match "Add Post" because "new" is synonym for "add"
	if ( searchData.wordStarts ) {
		const synonymMatch = searchData.wordStarts.some( ( titleWord ) => {
			// Check if this title word has synonyms defined
			if ( SYNONYM_PATTERNS[ titleWord ] ) {
				// Check if the query word matches any of the synonyms
				return SYNONYM_PATTERNS[ titleWord ].includes( word );
			}
			return false;
		} );

		if ( synonymMatch ) {
			return { score: 75, location: 'title' }; // Slightly lower than exact match
		}
	}

	// Check keywords
	if ( searchData.keywords && searchData.keywords.length > 0 ) {
		if ( searchData.keywords.some( ( k ) => k === word || k.includes( word ) ) ) {
			return { score: 65, location: 'keyword' };
		}
	}

	// Check description (lowest priority)
	if ( searchData.descriptionWords && searchData.descriptionWords.length > 0 ) {
		if ( searchData.descriptionWords.some( ( w ) => w.includes( word ) || word.includes( w ) ) ) {
			return { score: 35, location: 'description' };
		}
	}

	// Check category
	if ( searchData.category && searchData.category.includes( word ) ) {
		return { score: 30, location: 'category' };
	}

	// No match found
	return { score: 0, location: 'none' };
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
