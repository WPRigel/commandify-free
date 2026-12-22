const test = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const vm = require( 'node:vm' );
const babel = require( '@babel/core' );
const { JSDOM } = require( 'jsdom' );

const code = babel.transformSync( fs.readFileSync( 'assets/src/hooks/useKeyboard.js', 'utf8' ), {
	plugins: [ '@babel/plugin-transform-modules-commonjs' ],
	configFile: false,
	babelrc: false,
} ).code;

function setup( t, combo, platform = 'MacIntel' ) {
	const dom = new JSDOM( '<input><textarea></textarea><div contenteditable="true"><p>Text</p></div><iframe id="elementor-preview-iframe"></iframe>' );
	const { document } = dom.window;
	const clock = { now: 10000 };
	const state = { count: 0, clock, document, dom };
	const exports = {};
	let cleanup;
	vm.runInNewContext( code, {
		exports,
		require: () => ( { useRef: ( current ) => ( { current } ), useEffect: ( effect ) => {
			cleanup = effect();
		} } ),
		document,
		navigator: { platform },
		MutationObserver: dom.window.MutationObserver,
		setTimeout,
		clearTimeout,
		Date: { now: () => clock.now },
	} );
	exports.default( { [ combo ]: () => state.count++ } );
	t.after( () => {
		cleanup();
		dom.window.close();
	} );

	// Returns true when the event was left alone for WordPress, other plugins and the browser.
	state.press = ( key, init = {}, target = document.body ) => {
		let reached = false;
		const listener = () => {
			reached = true;
		};
		const { KeyboardEvent } = target.ownerDocument.defaultView;
		const event = new KeyboardEvent( 'keydown', { key, bubbles: true, cancelable: true, ...init } );
		target.addEventListener( 'keydown', listener );
		target.dispatchEvent( event );
		target.removeEventListener( 'keydown', listener );
		assert.equal( reached, ! event.defaultPrevented );
		return reached;
	};
	return state;
}

const MODIFIER_FLAGS = [ 'metaKey', 'ctrlKey', 'altKey', 'shiftKey' ];
const PRESETS = {
	'mod+k': [ 'KeyK', [ 'mod' ] ],
	'mod+p': [ 'KeyP', [ 'mod' ] ],
	'mod+e': [ 'KeyE', [ 'mod' ] ],
	'mod+shift+k': [ 'KeyK', [ 'mod', 'shiftKey' ] ],
	'alt+space': [ 'Space', [ 'altKey' ] ],
	'mod+shift+p': [ 'KeyP', [ 'mod', 'shiftKey' ] ],
	'mod+shift+e': [ 'KeyE', [ 'mod', 'shiftKey' ] ],
	'mod+alt+k': [ 'KeyK', [ 'mod', 'altKey' ] ],
	'mod+alt+p': [ 'KeyP', [ 'mod', 'altKey' ] ],
};

for ( const [ platform, modFlag ] of [ [ 'MacIntel', 'metaKey' ], [ 'Win32', 'ctrlKey' ] ] ) {
	test( `presets match only their exact modifiers on ${ platform }`, ( t ) => {
		for ( const [ combo, [ eventCode, needed ] ] of Object.entries( PRESETS ) ) {
			const flags = needed.map( ( flag ) => flag === 'mod' ? modFlag : flag );
			const state = setup( t, combo, platform );
			const key = eventCode === 'Space' ? ' ' : eventCode.slice( 3 ).toLowerCase();
			for ( let mask = 0; mask < 16; mask++ ) {
				const pressed = MODIFIER_FLAGS.filter( ( flag, index ) => mask & ( 1 << index ) );
				const exact = pressed.length === flags.length && flags.every( ( flag ) => pressed.includes( flag ) );
				const before = state.count;
				const reached = state.press( key, { code: eventCode, ...Object.fromEntries( pressed.map( ( flag ) => [ flag, true ] ) ) } );
				assert.equal( state.count - before, exact ? 1 : 0, `${ combo } with ${ pressed }` );
				assert.equal( reached, ! exact );
			}
			assert.equal( state.press( 'j', { code: 'KeyJ', ...Object.fromEntries( flags.map( ( flag ) => [ flag, true ] ) ) } ), true );
		}
	} );
}

test( 'Option characters on Mac still match by physical key', ( t ) => {
	const state = setup( t, 'mod+alt+k' );
	state.press( '˚', { code: 'KeyK', metaKey: true, altKey: true } );
	assert.equal( state.count, 1 );
} );

test( 'holding a shortcut fires once and keeps repeats from other handlers', ( t ) => {
	const state = setup( t, 'mod+k' );
	const init = { code: 'KeyK', metaKey: true };
	state.press( 'k', init );
	assert.equal( state.press( 'k', { ...init, repeat: true } ), false );
	assert.equal( state.count, 1 );
	state.press( 'k', init );
	assert.equal( state.count, 2 );
	assert.equal( state.press( 'j', { code: 'KeyJ', metaKey: true, repeat: true } ), true );
} );

test( 'modifier-only shortcuts do not claim other keys', ( t ) => {
	const state = setup( t, 'mod+shift' );
	assert.equal( state.press( 'p', { code: 'KeyP', metaKey: true, shiftKey: true } ), true );
	state.press( 'Shift', { metaKey: true, shiftKey: true } );
	assert.equal( state.count, 1 );
} );

for ( const [ combo, platform, key, flag ] of [
	[ 'shift+shift', 'MacIntel', 'Shift', 'shiftKey' ],
	[ 'alt+alt', 'Win32', 'Alt', 'altKey' ],
	[ 'mod+mod', 'MacIntel', 'Meta', 'metaKey' ],
	[ 'mod+mod', 'Win32', 'Control', 'ctrlKey' ],
] ) {
	test( `${ combo } needs two distinct presses on ${ platform }`, ( t ) => {
		const state = setup( t, combo, platform );
		const tap = ( init = {} ) => {
			state.clock.now += 100;
			return state.press( key, { [ flag ]: true, ...init } );
		};
		assert.equal( tap(), true );
		assert.equal( tap( { repeat: true } ), true );
		assert.equal( tap( { repeat: true } ), true );
		assert.equal( state.count, 0 );
		state.clock.now += 1000;
		tap();
		assert.equal( tap(), false );
		assert.equal( state.count, 1 );
		tap(); // Third tap starts over.
		assert.equal( state.count, 1 );
		state.clock.now += 400;
		tap(); // Too slow.
		assert.equal( state.count, 1 );
	} );
}

test( 'typing capitals or holding another modifier is not a double tap', ( t ) => {
	const state = setup( t, 'shift+shift' );
	const input = state.document.querySelector( 'input' );
	for ( const letter of [ 'A', 'B', 'C' ] ) {
		assert.equal( state.press( 'Shift', { shiftKey: true }, input ), true );
		assert.equal( state.press( letter, { shiftKey: true }, input ), true );
	}
	state.press( 'Shift', { shiftKey: true, ctrlKey: true }, input );
	state.press( 'Shift', { shiftKey: true, ctrlKey: true }, input );
	assert.equal( state.count, 0 );
} );

test( 'Shift+click twice is not a double tap', ( t ) => {
	const state = setup( t, 'shift+shift' );
	const frame = state.document.querySelector( 'iframe' ).contentDocument;
	for ( const target of [ state.document.body, frame.body ] ) {
		for ( let i = 0; i < 2; i++ ) {
			state.press( 'Shift', { shiftKey: true }, target );
			target.dispatchEvent( new target.ownerDocument.defaultView.MouseEvent( 'mousedown', { shiftKey: true, bubbles: true } ) );
		}
	}
	assert.equal( state.count, 0 );
} );

test( 'editable fields and the Elementor iframe allow shortcuts but not plain keys', ( t ) => {
	const targets = ( state ) => [
		...state.document.querySelectorAll( 'input, textarea, [contenteditable] p' ),
		state.document.querySelector( 'iframe' ).contentDocument.body,
	];
	const double = setup( t, 'shift+shift' );
	const regular = setup( t, 'mod+k' );
	targets( double ).forEach( ( target, index ) => {
		double.press( 'Shift', { shiftKey: true }, target );
		double.press( 'Shift', { shiftKey: true }, target );
		assert.equal( double.count, index + 1 );
	} );
	targets( regular ).forEach( ( target, index ) => {
		regular.press( 'k', { code: 'KeyK', metaKey: true }, target );
		assert.equal( regular.count, index + 1 );
	} );
	const plain = setup( t, 'k' );
	assert.equal( plain.press( 'k', { code: 'KeyK' }, plain.document.querySelector( 'input' ) ), true );
	plain.press( 'k', { code: 'KeyK' } );
	assert.equal( plain.count, 1 );
} );
