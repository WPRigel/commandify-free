/**
 * Search Index Builder
 *
 * Builds searchable index for commands with acronyms and metadata
 * Phase 1: Uses command.aliases and command.synonyms
 *
 * @package Commandify
 */

import { STOP_WORDS, SYNONYM_PATTERNS } from './searchAliases';

/**
 * Build search index for all commands
 * @param {Array} commands - Array of command objects
 * @returns {Array} Commands with searchData attached
 */
export function buildSearchIndex( commands ) {
	// Error handling: Return original commands if indexing fails
	if ( ! Array.isArray( commands ) || commands.length === 0 ) {
		return [];
	}

	try {
		return commands.map( ( command ) => {
			// Skip indexing if command is invalid
			if ( ! command || ! command.title ) {
				return command;
			}

			try {
				const searchData = generateSearchData( command );
				return {
					...command,
					searchData,
				};
			} catch ( error ) {
				// Log warning in debug mode only
				if ( window.commandifyData?.debug ) {
					// eslint-disable-next-line no-console
					console.warn(
						'[Commandify] Failed to generate search data for command:',
						command.id,
						error
					);
				}
				return command; // Return original command if indexing fails
			}
		} );
	} catch ( error ) {
		// Log error in debug mode only
		if ( window.commandifyData?.debug ) {
			// eslint-disable-next-line no-console
			console.error( '[Commandify] Failed to build search index:', error );
		}
		return commands; // Fallback to original commands
	}
}

/**
 * Generate search data for a command
 * Phase 1: Extracts aliases and synonyms from command object
 * Phase 9: Added description, keywords, and category for multi-field search
 * @param {Object} command - Command object with title, aliases, synonyms, description, keywords, category
 * @returns {Object} Search data object
 */
function generateSearchData( command ) {
	const title = command.title || '';
	const titleLower = title.toLowerCase();
	const words = title.split( /[\s\-_/]+/ ).filter( ( w ) => w.length > 0 );

	// Extract aliases from command (array of strings)
	const aliases = Array.isArray( command.aliases )
		? command.aliases.map( ( a ) => a.toLowerCase() )
		: [];

	// Extract synonyms from command (array of strings)
	const synonyms = Array.isArray( command.synonyms )
		? command.synonyms.map( ( s ) => s.toLowerCase() )
		: [];

	// Phase 9: Extract description, keywords, and category for multi-field search
	const description = ( command.description || '' ).toLowerCase();
	const descriptionWords = description
		.split( /[\s\-_/,;.!?]+/ )
		.filter( ( w ) => w.length > 2 ); // Filter short words

	const keywords = Array.isArray( command.keywords )
		? command.keywords.map( ( k ) => k.toLowerCase() )
		: [];

	const category = ( command.category || '' ).toLowerCase();

	// Debug logging for posts/pages commands
	if ( window.commandifyData?.debug && aliases.length > 0 ) {
		if (
			title.toLowerCase().includes( 'post' ) ||
			title.toLowerCase().includes( 'page' )
		) {
			console.log( `[Commandify] Indexed: "${ title }"` );
			console.log( `  - Aliases: ${ aliases.join( ', ' ) }` );
			console.log( `  - Acronyms: ${ generateAcronyms( words ).join( ', ' ) }` );
		}
	}

	return {
		titleLower,
		acronyms: generateAcronyms( words ),
		aliases, // Command-defined aliases
		synonyms, // Command-defined synonyms
		synonymsLower: synonyms, // Keep for backward compatibility
		wordStarts: words.map( ( w ) => w.toLowerCase() ),
		boundaryPositions: calculateBoundaryPositions( title ),
		// Phase 9: Multi-field search data
		description,
		descriptionWords,
		keywords,
		category,
	};
}

/**
 * Generate acronyms from words
 * @param {Array} words - Array of words
 * @returns {Array} Array of acronym variations
 */
function generateAcronyms( words ) {
	const acronyms = [];

	// Full acronym (all first letters)
	const fullAcronym = words.map( ( w ) => w[ 0 ].toLowerCase() ).join( '' );
	acronyms.push( fullAcronym );

	// Without stop words
	const meaningfulWords = words.filter(
		( w ) => ! STOP_WORDS.includes( w.toLowerCase() )
	);
	if ( meaningfulWords.length < words.length ) {
		const shortAcronym = meaningfulWords
			.map( ( w ) => w[ 0 ].toLowerCase() )
			.join( '' );
		acronyms.push( shortAcronym );
	}

	// Progressive acronyms (for longer matches)
	if ( words.length > 2 ) {
		for ( let i = 2; i <= words.length; i++ ) {
			const partial = words
				.slice( 0, i )
				.map( ( w ) => w[ 0 ].toLowerCase() )
				.join( '' );
			if ( ! acronyms.includes( partial ) ) {
				acronyms.push( partial );
			}
		}
	}

	return [ ...new Set( acronyms ) ]; // Remove duplicates
}

/**
 * Generate synonyms for a title
 * Phase 1: Placeholder - will be implemented in Phase 5
 * @param {string} titleLower - Lowercase title
 * @param {Array} words - Array of words from title
 * @returns {Array} Array of synonym phrases
 */
function generateSynonyms( titleLower, words ) {
	// Phase 5: Will implement synonym generation
	// For now, return empty array
	return [];
}

/**
 * Calculate boundary positions in title
 * Phase 1: Basic implementation
 * Phase 7: Will add CamelCase detection
 * @param {string} title - Command title
 * @returns {Array} Array of boundary positions
 */
function calculateBoundaryPositions( title ) {
	const positions = [ 0 ]; // First character is always a boundary

	for ( let i = 1; i < title.length; i++ ) {
		const prevChar = title[ i - 1 ];

		// Space, hyphen, underscore, slash
		if ( [ ' ', '-', '_', '/' ].includes( prevChar ) ) {
			positions.push( i );
		}
	}

	return positions;
}
