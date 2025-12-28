/**
 * Search Configuration
 *
 * Global search configuration and helper functions
 * Phase 1: Command-level aliases and synonyms
 *
 * @package Commandify
 */

/**
 * Stop words to filter from acronym generation
 */
const STOP_WORDS = [ 'the', 'a', 'an', 'in', 'on', 'at', 'for', 'to', 'of' ];

/**
 * Global synonym patterns for title-based synonym generation
 * Phase 5: Will be used for automatic synonym generation
 */
const SYNONYM_PATTERNS = {
	// Phase 5: Will add automatic synonym patterns
	// e.g., 'add': ['create', 'new', 'make']
};

export { STOP_WORDS, SYNONYM_PATTERNS };
