const test = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const Module = require( 'node:module' );
const babel = require( '@babel/core' );
const { JSDOM } = require( 'jsdom' );

const SRC = path.resolve( 'assets/src' );
const SEARCH = { id: 'search-posts', title: 'Search Posts', type: 'search', min_chars: 0 };
const item = ( id ) => ( { id, title: id, type: 'action' } );

// Mounts the real palette, with a controllable fetch.
async function setup( t, commands = [ SEARCH ] ) {
	const dom = new JSDOM( '<div id="root"></div>', { url: 'http://localhost/wp-admin/' } );
	const { window } = dom;
	const requests = [];
	const globals = {
		window,
		document: window.document,
		CustomEvent: window.CustomEvent,
		commandifyData: { apiUrl: '/api', nonce: 'fixture', commands },
		IS_REACT_ACT_ENVIRONMENT: true,
		fetch: ( url, { body, signal } = {} ) => new Promise( ( resolve, reject ) => {
			requests.push( {
				...JSON.parse( body ),
				signal,
				reject,
				reply: ( data, ok = true ) => resolve( { ok, status: ok ? 200 : 500, json: async () => data } ),
			} );
		} ),
	};
	window.commandifyData = globals.commandifyData;
	window.matchMedia = () => ( { matches: false, addEventListener() {}, removeEventListener() {} } );
	// Left in place after each test, because toast timers outlive it. Every test file has its own process.
	Object.assign( global, globals );

	const extensions = [ '.js', '.jsx' ];
	const original = extensions.map( ( ext ) => Module._extensions[ ext ] );
	extensions.forEach( ( ext, index ) => {
		Module._extensions[ ext ] = ( module, file ) => {
			if ( ! file.startsWith( SRC ) ) {
				return original[ index ]( module, file );
			}
			// Needs @wordpress/components, which only WordPress provides.
			if ( file.endsWith( 'FormModal.jsx' ) ) {
				module.exports = { __esModule: true, default: () => null };
				return;
			}
			module._compile( babel.transformSync( fs.readFileSync( file, 'utf8' ), {
				filename: file,
				presets: [ [ '@babel/preset-react', { runtime: 'automatic' } ] ],
				plugins: [ '@babel/plugin-transform-modules-commonjs' ],
				configFile: false,
				babelrc: false,
			} ).code, file );
		};
	} );
	const { createElement, createRoot, useState } = require( '@wordpress/element' );
	const { act } = require( 'react-dom/test-utils' );
	const CommandPalette = require( path.join( SRC, 'components/CommandPalette.jsx' ) ).default;
	const root = createRoot( window.document.getElementById( 'root' ) );

	let setOpen;
	function App() {
		const [ isOpen, set ] = useState( true );
		setOpen = set;
		return createElement( CommandPalette, { isOpen, onClose: () => set( false ), preferences: { debounce_delay: 20 } } );
	}

	t.after( async () => {
		await act( async () => root.unmount() );
		Object.keys( require.cache ).filter( ( file ) => file.startsWith( SRC ) ).forEach( ( file ) => delete require.cache[ file ] );
		extensions.forEach( ( ext, index ) => {
			if ( original[ index ] ) {
				Module._extensions[ ext ] = original[ index ];
			} else {
				delete Module._extensions[ ext ];
			}
		} );
	} );

	const $ = ( selector ) => window.document.querySelector( selector );
	const ui = {
		requests,
		wait: ( ms = 40 ) => act( async () => new Promise( ( resolve ) => setTimeout( resolve, ms ) ) ),
		press: ( key ) => act( async () => {
			window.document.dispatchEvent( new window.KeyboardEvent( 'keydown', { key, bubbles: true, cancelable: true } ) );
		} ),
		type: ( value ) => act( async () => {
			const input = $( '.commandify-search-input' );
			Object.getOwnPropertyDescriptor( window.HTMLInputElement.prototype, 'value' ).set.call( input, value );
			input.dispatchEvent( new window.Event( 'input', { bubbles: true } ) );
		} ),
		reply: ( request, ids, ok ) => act( async () => request.reply( { success: true, results: ids.map( ( id ) => typeof id === 'string' ? item( id ) : id ) }, ok ) ),
		setOpen: ( value ) => act( async () => setOpen( value ) ),
		click: ( selector ) => act( async () => $( selector ).click() ),
		list: () => [ ...window.document.querySelectorAll( '.commandify-results .commandify-command:not(.commandify-skeleton)' ) ].map( ( node ) => node.textContent ),
		selected: () => $( '.commandify-command.is-selected' )?.textContent,
		loading: () => !! $( '.commandify-search-loading' ),
		searches: () => requests.filter( ( request ) => 'search_query' in request ),
		executed: () => requests.filter( ( request ) => ! ( 'search_query' in request ) ).map( ( request ) => request.command_id ),
		act,
	};
	await act( async () => root.render( createElement( App ) ) );
	await ui.wait();
	return ui;
}

// Opens the first command and answers its initial empty query.
async function openSearch( ui, ids = [ 'A1', 'A2', 'A3' ] ) {
	await ui.press( 'Enter' );
	await ui.wait();
	await ui.reply( ui.searches().at( -1 ), ids );
}

test( 'Enter never runs a result of an earlier query', async ( t ) => {
	const ui = await setup( t );
	await openSearch( ui );
	assert.equal( ui.list().length, 3 );

	await ui.type( 'b' );
	assert.equal( ui.list().length, 0, 'old results are gone during the debounce' );
	assert.equal( ui.loading(), true );
	await ui.press( 'Enter' );
	await ui.wait();
	await ui.press( 'ArrowUp' );
	await ui.press( 'Enter' );
	assert.deepEqual( ui.executed(), [] );

	await ui.reply( ui.searches().at( -1 ), [ 'B1', 'B2' ] );
	assert.match( ui.selected(), /B1/ );
	await ui.press( 'Enter' );
	assert.deepEqual( ui.executed(), [ 'B1' ] );
} );

test( 'late and aborted replies are ignored', async ( t ) => {
	const ui = await setup( t );
	await openSearch( ui );
	await ui.type( 'b' );
	await ui.wait();
	const late = ui.searches().at( -1 );
	await ui.type( 'c' );
	assert.equal( late.signal.aborted, true );
	await ui.reply( late, [ 'B1' ] );
	assert.equal( ui.list().length, 0 );
	assert.equal( ui.loading(), true );
	await ui.wait();
	await ui.reply( ui.searches().at( -1 ), [ 'C1' ] );
	assert.match( ui.list().join(), /C1/ );
	assert.equal( ui.loading(), false );
} );

test( 'failed and malformed replies stop loading and show no old results', async ( t ) => {
	const ui = await setup( t );
	await openSearch( ui );
	const failures = [
		( request ) => request.reply( {}, false ),
		( request ) => request.reject( new TypeError( 'Failed to fetch' ) ),
		( request ) => request.reply( { success: true } ),
		( request ) => request.reply( null ),
	];
	for ( const [ index, fail ] of failures.entries() ) {
		await ui.type( `fail ${ index }` );
		await ui.wait();
		await ui.act( async () => fail( ui.searches().at( -1 ) ) );
		assert.equal( ui.loading(), false );
		assert.equal( ui.list().length, 0 );
	}
	await ui.press( 'Enter' );
	assert.deepEqual( ui.executed(), [] );

	await ui.type( 'works' );
	await ui.wait();
	await ui.reply( ui.searches().at( -1 ), [ 'W1' ] );
	assert.equal( ui.list().length, 1 );
} );

test( 'a query below min_chars clears results and loading without a request', async ( t ) => {
	const ui = await setup( t, [ { ...SEARCH, min_chars: 3 } ] );
	await ui.press( 'Enter' );
	await ui.wait();
	assert.equal( ui.searches().length, 0 );
	assert.equal( ui.loading(), false );
	await ui.type( 'abc' );
	await ui.wait();
	assert.equal( ui.searches().length, 1 );
	assert.equal( ui.loading(), true );
	await ui.type( 'ab' );
	assert.equal( ui.loading(), false );
	await ui.reply( ui.searches()[ 0 ], [ 'A1' ] );
	await ui.wait();
	assert.equal( ui.list().length, 0 );
	assert.equal( ui.searches().length, 1 );
} );

test( 'closing drops the search, and reopening starts clean', async ( t ) => {
	const ui = await setup( t );
	await openSearch( ui );
	await ui.type( 'b' );
	await ui.wait();
	const pending = ui.searches().at( -1 );
	await ui.setOpen( false );
	assert.equal( pending.signal.aborted, true );
	await ui.setOpen( true );
	await ui.reply( pending, [ 'B1' ] );
	await ui.wait();
	assert.match( ui.list().join(), /Search Posts/ );

	await ui.press( 'Enter' );
	assert.equal( ui.list().length, 0, 'results from before closing are not reused' );
	assert.equal( ui.loading(), true );
} );

test( 'going back from a submenu fetches the parent list again', async ( t ) => {
	const ui = await setup( t );
	const nested = { id: 'inner', title: 'Inner', type: 'submenu', actions: [ item( 'Deep' ) ] };
	await openSearch( ui, [ 'A1', { id: 'post', title: 'Post', type: 'submenu', actions: [ item( 'Edit' ), nested ] } ] );
	await ui.press( 'ArrowDown' );
	await ui.press( 'Enter' );
	assert.equal( ui.list().length, 2 );
	await ui.type( 'inn' );
	assert.equal( ui.list().length, 1 );
	await ui.press( 'Enter' );
	assert.match( ui.list().join(), /Deep/ );

	await ui.press( 'Escape' );
	assert.match( ui.list().join(), /Inner/, 'the parent submenu shows its own items' );
	await ui.press( 'Escape' );
	assert.equal( ui.list().length, 0 );
	assert.equal( ui.loading(), true );
	await ui.wait();
	await ui.reply( ui.searches().at( -1 ), [ 'Fresh' ] );
	assert.match( ui.selected(), /Fresh/, 'selection stays inside a shorter list' );
	await ui.press( 'Escape' );
	assert.match( ui.list().join(), /Search Posts/ );
} );

test( 'an action in a list fetches that list again', async ( t ) => {
	const ui = await setup( t );
	await openSearch( ui, [ { ...item( 'Toggle' ), has_dynamic_callback: true }, 'A2' ] );
	await ui.press( 'Enter' );
	await ui.act( async () => ui.requests.at( -1 ).reply( { success: true } ) );
	assert.equal( ui.list().length, 0 );
	await ui.wait();
	assert.equal( ui.searches().length, 2 );
	await ui.reply( ui.searches().at( -1 ), [ 'A2' ] );
	assert.equal( ui.list().length, 1 );
} );

test( 'updated actions replace the submenu, but not a view opened since', async ( t ) => {
	const commands = [ { id: 'plugin', title: 'Plugin', type: 'submenu', actions: [ item( 'Install' ) ] } ];
	const ui = await setup( t, commands );
	const updated = { success: true, updated_actions: [ item( 'Activate' ), item( 'View' ) ] };
	await ui.press( 'Enter' );
	await ui.type( 'inst' );
	await ui.press( 'Enter' );
	await ui.act( async () => ui.requests.at( -1 ).reply( updated ) );
	assert.match( ui.list().join(), /Activate.*View/ );

	await ui.setOpen( false );
	await ui.setOpen( true );
	await ui.wait( 450 );
	await ui.press( 'Enter' );
	await ui.press( 'Enter' );
	await ui.click( '.commandify-back-button' );
	await ui.act( async () => ui.requests.at( -1 ).reply( updated ) );
	assert.match( ui.list().join(), /Plugin/ );
	assert.doesNotMatch( ui.list().join(), /Activate/ );
	await ui.wait( 450 );
} );

test( 'preloaded results are filtered at once without a request', async ( t ) => {
	const ui = await setup( t, [ { ...SEARCH, instant_results: true, static_results: [ item( 'Header' ), item( 'Footer' ) ] } ] );
	await ui.press( 'Enter' );
	assert.equal( ui.list().length, 2 );
	await ui.type( 'foot' );
	await ui.press( 'Enter' );
	assert.deepEqual( ui.executed(), [ 'Footer' ] );
	assert.equal( ui.searches().length, 0 );
} );
