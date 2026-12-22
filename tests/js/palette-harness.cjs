const fs = require( 'node:fs' );
const path = require( 'node:path' );
const Module = require( 'node:module' );
const babel = require( '@babel/core' );
const { JSDOM } = require( 'jsdom' );

const SRC = path.resolve( 'assets/src' );
const item = ( id ) => ( { id, title: id, type: 'action' } );

// Mounts the real palette, or the whole app, with a controllable fetch.
async function setup( t, commands, { startOpen = true, fullApp = false, html = '' } = {} ) {
	const dom = new JSDOM( `<button id="opener">Open</button>${ html }<div id="root"></div>`, { url: 'http://localhost/wp-admin/' } );
	const { window } = dom;
	const requests = [];
	const globals = {
		window,
		document: window.document,
		CustomEvent: window.CustomEvent,
		MutationObserver: window.MutationObserver,
		commandifyData: { apiUrl: '/api', nonce: 'fixture', commands },
		IS_REACT_ACT_ENVIRONMENT: true,
		fetch: ( url, { body, signal } = {} ) => new Promise( ( resolve, reject ) => {
			requests.push( {
				url,
				...JSON.parse( body || '{}' ),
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
		const [ isOpen, set ] = useState( startOpen );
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
		// Like a browser: the focused element gets the key, and Enter clicks a button or link unless that is prevented.
		press: ( key, options = {} ) => act( async () => {
			const target = window.document.activeElement;
			const event = new window.KeyboardEvent( 'keydown', { key, bubbles: true, cancelable: true, ...options } );
			if ( target.dispatchEvent( event ) && key === 'Enter' && [ 'BUTTON', 'A' ].includes( target.tagName ) ) {
				target.click();
			}
		} ),
		$,
		focused: () => window.document.activeElement,
		focus: ( selector ) => act( async () => $( selector ).focus() ),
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
	const Main = fullApp ? require( path.join( SRC, 'App.jsx' ) ).default : App;
	await act( async () => root.render( createElement( Main ) ) );
	await ui.wait();
	return ui;
}

module.exports = { setup, item };
