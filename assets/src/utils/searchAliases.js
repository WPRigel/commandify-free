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
 * Phase 5: Automatic synonym matching for better search UX
 *
 * Format: Each key is a word that might appear in command titles
 * Values are arrays of synonyms that should also match that command
 */
const SYNONYM_PATTERNS = {
	// CRUD operations
	add: [ 'create', 'new', 'make', 'insert' ],
	create: [ 'add', 'new', 'make', 'insert' ],
	edit: [ 'modify', 'change', 'update', 'alter' ],
	delete: [ 'remove', 'trash', 'erase', 'destroy' ],
	remove: [ 'delete', 'trash', 'erase', 'destroy' ],
	trash: [ 'delete', 'remove', 'erase' ],
	view: [ 'see', 'show', 'display', 'preview' ],
	show: [ 'view', 'see', 'display', 'preview' ],

	// Search operations
	search: [ 'find', 'locate', 'look', 'seek' ],
	find: [ 'search', 'locate', 'look', 'seek' ],

	// Plugin/Theme operations
	activate: [ 'enable', 'turn on', 'start' ],
	enable: [ 'activate', 'turn on', 'start' ],
	deactivate: [ 'disable', 'turn off', 'stop' ],
	disable: [ 'deactivate', 'turn off', 'stop' ],
	install: [ 'add', 'download', 'setup' ],
	uninstall: [ 'remove', 'delete', 'erase' ],

	// System operations
	update: [ 'upgrade', 'refresh', 'renew' ],
	upgrade: [ 'update', 'refresh', 'renew' ],
	clear: [ 'clean', 'flush', 'empty', 'purge' ],
	clean: [ 'clear', 'flush', 'empty', 'purge' ],
	flush: [ 'clear', 'clean', 'empty', 'purge' ],
	empty: [ 'clear', 'clean', 'flush', 'purge' ],
	check: [ 'verify', 'test', 'validate' ],

	// Navigation
	switch: [ 'change', 'swap', 'toggle' ],
	change: [ 'switch', 'swap', 'modify' ],
	go: [ 'navigate', 'visit', 'open' ],
	open: [ 'go', 'navigate', 'visit' ],

	// Content types
	post: [ 'article', 'blog', 'entry' ],
	page: [ 'document', 'content' ],
	plugin: [ 'extension', 'addon', 'module' ],
	theme: [ 'template', 'design', 'skin' ],
	user: [ 'member', 'account', 'profile' ],
};

export { STOP_WORDS, SYNONYM_PATTERNS };
