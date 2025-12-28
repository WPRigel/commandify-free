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
	modify: [ 'edit', 'change', 'update', 'alter' ],
	delete: [ 'remove', 'trash', 'erase', 'destroy' ],
	remove: [ 'delete', 'trash', 'erase', 'destroy' ],
	trash: [ 'delete', 'remove', 'erase' ],
	view: [ 'see', 'show', 'display', 'preview', 'open' ],
	show: [ 'view', 'see', 'display', 'preview' ],
	preview: [ 'view', 'see', 'show', 'display' ],
	save: [ 'update', 'publish', 'submit' ],
	update: [ 'save', 'publish', 'edit' ],
	publish: [ 'update', 'save', 'post' ],

	// Search operations
	search: [ 'find', 'locate', 'look', 'seek' ],
	find: [ 'search', 'locate', 'look', 'seek' ],

	// Plugin/Theme operations
	activate: [ 'enable', 'turn on', 'start', 'on' ],
	enable: [ 'activate', 'turn on', 'start', 'on' ],
	deactivate: [ 'disable', 'turn off', 'stop', 'off' ],
	disable: [ 'deactivate', 'turn off', 'stop', 'off' ],
	install: [ 'add', 'download', 'setup' ],
	uninstall: [ 'remove', 'delete', 'erase' ],

	// Settings/Discussion operations
	toggle: [ 'switch', 'change', 'flip' ],
	approve: [ 'moderate', 'review', 'accept' ],
	moderate: [ 'approve', 'review', 'manage' ],
	allow: [ 'enable', 'permit', 'accept' ],
	disallow: [ 'disable', 'prevent', 'block' ],
	hide: [ 'conceal', 'invisible', 'private' ],
	visible: [ 'public', 'show', 'display' ],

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

	// WooCommerce specific
	product: [ 'item', 'goods', 'merchandise' ],
	order: [ 'purchase', 'transaction', 'sale' ],
	customer: [ 'buyer', 'shopper', 'client' ],
	stock: [ 'inventory', 'quantity' ],
	pending: [ 'awaiting', 'processing', 'unpaid' ],
	failed: [ 'declined', 'unsuccessful', 'error' ],
	shop: [ 'store', 'catalog', 'products' ],

	// Contact Form 7 specific
	submission: [ 'entry', 'message', 'response', 'inquiry', 'lead' ],
	form: [ 'contact', 'questionnaire', 'survey' ],
	flamingo: [ 'inbox', 'messages' ],

	// Bricks specific
	builder: [ 'editor', 'visual', 'constructor' ],
	template: [ 'layout', 'design', 'pattern' ],
	regenerate: [ 'rebuild', 'refresh', 'recreate' ],

	// Elementor specific
	widget: [ 'element', 'block', 'component' ],
	library: [ 'collection', 'repository', 'storage' ],
	experiment: [ 'beta', 'lab', 'test', 'experimental' ],

	// User Switching specific
	impersonate: [ 'become', 'login as', 'act as' ],
	original: [ 'default', 'primary', 'main' ],
};

export { STOP_WORDS, SYNONYM_PATTERNS };
