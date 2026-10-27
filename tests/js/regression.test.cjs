const test = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const vm = require( 'node:vm' );
const babel = require( '@babel/core' );
const { JSDOM } = require( 'jsdom' );

function load( file, globals = {}, modules = {} ) {
	const code = babel.transformSync( fs.readFileSync( file, 'utf8' ), {
		plugins: [ '@babel/plugin-transform-modules-commonjs' ],
		configFile: false,
		babelrc: false,
	} ).code;
	const exports = {};
	vm.runInNewContext( code, {
		exports,
		require: ( name ) => modules[ name ] || require( name ),
		URLSearchParams,
		AbortController,
		...globals,
	} );
	return exports;
}

const config = { apiUrl: 'http://localhost/wp-json/commandify/v1', nonce: 'fixture', postId: 17 };

test( 'form/action execution follows all batches and preserves form fields', async () => {
	const requests = [];
	const { executeCommand } = load( 'assets/src/services/api.js', {
		window: { commandifyData: config },
		fetch: async ( url, options ) => {
			requests.push( JSON.parse( options.body ) );
			return { ok: true, json: async () => ( { success: true, data: { continue: requests.length < 3, offset: requests.length * 200 } } ) };
		},
	} );
	await executeCommand( { command_id: 'empty-trash', post_type: 'post' } );
	assert.equal( requests.length, 3 );
	assert.deepEqual( requests.map( ( request ) => request.offset || 0 ), [ 0, 200, 400 ] );
	assert.ok( requests.every( ( request ) => request.post_type === 'post' ) );
} );

test( 'batch jobs stop on non-progress and preserve server error messages', async () => {
	let response = { ok: true, json: async () => ( { success: true, data: { continue: true, offset: 0 } } ) };
	const { executeCommand } = load( 'assets/src/services/api.js', {
		window: { commandifyData: config },
		fetch: async () => response,
	} );
	await assert.rejects( executeCommand( {} ), /no progress/ );
	response = { ok: false, json: async () => ( { message: 'Permission denied' } ) };
	await assert.rejects( executeCommand( {} ), /Permission denied/ );
} );

test( 'frontend actions use the localized post ID', () => {
	const { getCurrentPostId } = load( 'assets/src/services/api.js', { window: { commandifyData: config, location: { search: '' } } } );
	assert.equal( getCurrentPostId(), 17 );
} );

test( 'rich HTML removes executable URLs, embedded documents and handlers', () => {
	const dom = new JSDOM( '' );
	const purify = require( 'dompurify' )( dom.window );
	const { sanitizeHtml } = load( 'assets/src/utils/htmlSanitizer.js', {}, { dompurify: purify } );
	const result = sanitizeHtml( '<p>Safe</p><a href="javascript:alert(1)">x</a><img src="x" onerror="alert(1)"><iframe srcdoc="evil"></iframe><svg onload="alert(1)"></svg><form><input></form>' );
	assert.match( result, /<p>Safe<\/p>/ );
	assert.doesNotMatch( result, /javascript:|onerror|onload|iframe|srcdoc|<svg|<form|<input/i );
} );

test( 'pattern lookups cannot overwrite a newer query with a stale response', async () => {
	let filter;
	const timers = [];
	const resolvers = [];
	const events = [];
	const win = {
		commandifyPro: { patterns: { post: { regex: '^#(\\d+)$', endpoint: '/pattern', param_name: 'id' } } },
		addEventListener() {},
		dispatchEvent: ( event ) => events.push( event.type ),
	};
	load( 'pro/assets/src/js/dynamic-patterns.js', {
		window: win,
		console,
		CustomEvent: class { constructor( type ) { this.type = type; } },
		setTimeout: ( callback ) => { timers.push( callback ); return timers.length; },
		clearTimeout() {},
	}, {
		'@wordpress/hooks': { addFilter: ( name, namespace, callback ) => { filter = callback; } },
		'@wordpress/i18n': { __: ( text ) => text },
		'@wordpress/api-fetch': () => new Promise( ( resolve ) => resolvers.push( resolve ) ),
	} );
	filter( [], { query: '#1', isOpen: true } );
	timers.shift()();
	filter( [], { query: '#2', isOpen: true } );
	timers.shift()();
	resolvers[ 0 ]( { found: true, command: { id: 'stale', title: 'Old result' } } );
	await new Promise( setImmediate );
	let result = filter( [], { query: '#2', isOpen: true } );
	assert.ok( result.every( ( command ) => command.id !== 'stale' ) );
	resolvers[ 1 ]( { found: true, command: { id: 'latest', title: 'New result' } } );
	await new Promise( setImmediate );
	result = filter( [], { query: '#2', isOpen: true } );
	assert.equal( result[ 0 ].id, 'latest' );
	assert.ok( events.includes( 'commandify-pattern-updated' ) );
} );

test( 'smart grouping preserves setting-based toggles for the toggle namespace', () => {
	const filters = [];
	const win = { commandifyData: { commands: [], currentScreen: '' }, addEventListener() {}, dispatchEvent() {} };
	const globals = { window: win, document: { readyState: 'complete' }, setTimeout() {}, setInterval() {}, clearInterval() {} };
	const modules = {
		'@wordpress/hooks': { addFilter: ( name, namespace, callback, priority = 10 ) => filters.push( { callback, priority } ), addAction() {} },
		'@wordpress/i18n': { __: ( text ) => text },
		'@wordpress/data': { select: () => ( {} ) },
		'@wordpress/api-fetch': () => Promise.resolve( {} ),
		'../../../../assets/src/utils/fuzzySearch': { calculateContextBoost: () => 0 },
	};
	load( 'pro/assets/src/js/smart-default-view.js', globals, modules );
	load( 'pro/assets/src/js/toggle-commands.js', globals, modules );
	let commands = [ { id: 'toggle-comments', title: 'Comments', type: 'setting', setting: { field_type: 'toggle' } } ];
	for ( const { callback } of filters.sort( ( a, b ) => a.priority - b.priority ) ) {
		commands = callback( commands, { query: 'toggle comments', isOpen: true } );
	}
	assert.equal( commands.length, 1 );
	assert.equal( commands[ 0 ].id, 'toggle-comments' );
} );
