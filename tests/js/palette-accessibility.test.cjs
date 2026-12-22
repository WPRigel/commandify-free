const test = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const { setup, item } = require( './palette-harness.cjs' );

const SUBMENU = { id: 'plugin', title: 'Plugin', type: 'submenu', actions: [ item( 'Activate' ), item( 'Delete' ) ] };
const INPUT = '.commandify-search-input';

// Never pass elements to assert.equal: on failure it prints the whole document, which takes minutes.
const assertFocused = ( ui, element, message = 'expected focus' ) => assert.ok( element && ui.focused() === element, `${ message }, but focus is on ${ ui.focused().outerHTML.slice( 0, 100 ) }` );

test( 'focus moves in on open and returns on close', async ( t ) => {
	const ui = await setup( t, [ item( 'One' ) ], { startOpen: false } );
	await ui.focus( '#opener' );
	await ui.setOpen( true );
	assertFocused( ui, ui.$( INPUT ) );
	const dialog = ui.$( '.commandify-palette' );
	assert.equal( dialog.getAttribute( 'role' ), 'dialog' );
	assert.equal( dialog.getAttribute( 'aria-modal' ), 'true' );
	assert.ok( dialog.getAttribute( 'aria-label' ) );

	await ui.press( 'Escape' );
	assert.ok( ! ui.$( '.commandify-palette' ) );
	assertFocused( ui, ui.$( '#opener' ) );
} );

test( 'closing keeps focus that an action moved on purpose', async ( t ) => {
	const ui = await setup( t, [ item( 'One' ) ], { startOpen: false } );
	await ui.focus( '#opener' );
	await ui.setOpen( true );
	const target = document.body.appendChild( document.createElement( 'input' ) );
	await ui.act( async () => target.focus() );
	await ui.setOpen( false );
	assertFocused( ui, target );
} );

test( 'the combobox points at the list and the active option', async ( t ) => {
	const ui = await setup( t, [ item( 'one:a' ), item( 'two' ) ] );
	const input = ui.$( INPUT );
	const active = () => document.getElementById( input.getAttribute( 'aria-activedescendant' ) );
	assert.ok( input.getAttribute( 'aria-label' ) );
	assert.equal( input.getAttribute( 'aria-expanded' ), 'true' );
	assert.equal( document.getElementById( input.getAttribute( 'aria-controls' ) ).getAttribute( 'role' ), 'listbox' );
	assert.match( active().textContent, /one:a/ );
	await ui.press( 'ArrowDown' );
	assert.match( active().textContent, /two/ );
	assert.equal( active().getAttribute( 'aria-selected' ), 'true' );

	await ui.type( 'zzzz' );
	await ui.wait();
	assert.equal( input.getAttribute( 'aria-expanded' ), 'false' );
	assert.equal( input.hasAttribute( 'aria-activedescendant' ), false );
	assert.equal( input.hasAttribute( 'aria-controls' ), false );
	await ui.press( 'ArrowUp' );
	await ui.press( 'Enter' );
	assert.deepEqual( ui.executed(), [] );
} );

test( 'Tab stays inside the palette', async ( t ) => {
	const ui = await setup( t, [ item( 'One' ) ] );
	await ui.press( 'Tab', { shiftKey: true } );
	assertFocused( ui, ui.$( '.commandify-footer-help' ) );
	await ui.press( 'Tab' );
	assertFocused( ui, ui.$( INPUT ) );
	await ui.act( async () => ui.focused().blur() );
	await ui.press( 'Tab' );
	assertFocused( ui, ui.$( INPUT ), 'focus on the page comes back in' );
} );

test( 'Enter on a focused button activates that button only', async ( t ) => {
	const ui = await setup( t, [ SUBMENU ] );
	await ui.press( 'Enter' );
	assert.ok( ui.$( '.commandify-back-button' ).getAttribute( 'aria-label' ) );
	await ui.focus( '.commandify-back-button' );
	await ui.press( 'Enter' );
	assert.deepEqual( ui.executed(), [] );
	assert.match( ui.list().join(), /Plugin/ );
	assertFocused( ui, ui.$( INPUT ), 'focus is not lost with the back button' );

	await ui.focus( '.commandify-footer-help' );
	await ui.press( 'ArrowDown' );
	assertFocused( ui, ui.$( INPUT ), 'arrows return to the list' );
} );

test( 'keys in the help panel do not reach the palette', async ( t ) => {
	const ui = await setup( t, [ SUBMENU ] );
	await ui.press( 'Enter' );
	await ui.focus( '.commandify-footer-help' );
	await ui.press( 'Enter' );
	assertFocused( ui, ui.$( '.commandify-help-search input' ) );
	await ui.press( 'Enter' );
	await ui.press( 'Backspace' );
	assert.deepEqual( ui.executed(), [] );
	assert.match( ui.list().join(), /Activate/ );
	await ui.focus( '.commandify-help-close' );
	await ui.press( 'Tab', { shiftKey: true } );
	assertFocused( ui, ui.$( '.commandify-help-footer a' ), 'Tab stays inside the help panel' );

	await ui.press( 'Escape' );
	assert.ok( ! ui.$( '.commandify-help-panel' ) );
	assert.match( ui.list().join(), /Activate/, 'Escape closes only the help panel' );
	assertFocused( ui, ui.$( '.commandify-footer-help' ) );
} );

test( 'the confirmation runs only from its confirm button', async ( t ) => {
	const ui = await setup( t, [ { ...item( 'Trash' ), confirm: true } ] );
	await ui.press( 'Enter' );
	assertFocused( ui, ui.$( '.commandify-confirm-button' ) );
	await ui.press( 'Enter', { repeat: true } );
	assert.deepEqual( ui.executed(), [], 'a held Enter does not confirm' );
	await ui.focus( '.commandify-confirm-cancel' );
	await ui.press( 'Enter' );
	assert.ok( ! ui.$( '.commandify-confirm-dialog' ) );
	assert.deepEqual( ui.executed(), [] );
	assertFocused( ui, ui.$( INPUT ) );

	await ui.press( 'Enter' );
	await ui.press( 'Enter' );
	assert.deepEqual( ui.executed(), [ 'Trash' ] );
	assertFocused( ui, ui.$( INPUT ) );
} );

test( 'closing the palette also closes the dialogs above it', async ( t ) => {
	const ui = await setup( t, [ { ...item( 'Trash' ), confirm: true } ], { startOpen: false } );
	await ui.focus( '#opener' );
	await ui.setOpen( true );
	await ui.press( 'Enter' );
	await ui.setOpen( false );
	assert.ok( ! ui.$( '.commandify-confirm-dialog' ) );
	assertFocused( ui, ui.$( '#opener' ) );
	await ui.setOpen( true );
	assert.ok( ! ui.$( '.commandify-confirm-dialog' ) );
} );

test( 'disabled rows are announced as disabled and never run', async ( t ) => {
	const ui = await setup( t, [ { ...item( 'Locked' ), disabled: true }, item( 'Open' ) ] );
	assert.equal( ui.$( '[role="option"]' ).getAttribute( 'aria-disabled' ), 'true' );
	await ui.press( 'Enter' );
	await ui.click( '[role="option"]' );
	assert.deepEqual( ui.executed(), [] );
	await ui.press( 'ArrowDown' );
	await ui.press( 'Enter', { isComposing: true } );
	await ui.press( 'Enter', { repeat: true } );
	assert.deepEqual( ui.executed(), [] );
	await ui.press( 'Enter' );
	assert.deepEqual( ui.executed(), [ 'Open' ] );
} );

test( 'the arrow keys follow the order of grouped results', async ( t ) => {
	const { addFilter, removeFilter } = require( '@wordpress/hooks' );
	const groups = { A1: 'A', B1: '7', A2: 'A' };
	addFilter( 'commandify.commands', 'test', ( commands ) => commands.map( ( command ) => ( { ...command, group: groups[ command.id ] } ) ) );
	t.after( () => removeFilter( 'commandify.commands', 'test' ) );
	const ui = await setup( t, [ item( 'A1' ), item( 'B1' ), item( 'A2' ) ] );
	const shown = ui.list();
	assert.match( shown.join(), /A1.*A2.*B1/ );
	for ( const row of shown ) {
		assert.equal( ui.selected(), row );
		await ui.press( 'ArrowDown' );
	}
	assert.equal( ui.selected(), shown[ 0 ] );
	assert.equal( ui.$( '[role="group"]' ).getAttribute( 'aria-label' ), 'A' );
	await ui.press( 'ArrowDown' );
	await ui.press( 'Enter' );
	assert.deepEqual( ui.executed(), [ 'A2' ] );
} );

test( 'favorites can be toggled with the keyboard', async ( t ) => {
	const ui = await setup( t, [ item( 'One' ), item( 'Two' ) ], { startOpen: false } );
	window.commandifyPro = { features: { favorites: true } };
	await ui.act( async () => window.dispatchEvent( new window.CustomEvent( 'commandify-pro-loaded' ) ) );
	await ui.setOpen( true );
	await ui.type( 'Two' );
	await ui.wait();
	assert.match( ui.selected(), /Two/ );
	await ui.focus( '.commandify-footer-favorite' );
	assert.equal( ui.$( '.commandify-favorite-btn' ).tabIndex, -1 );
	await ui.press( 'Enter' );
	assert.match( ui.requests.at( -1 ).url, /\/favorites\/Two$/ );
	await ui.act( async () => ui.requests.at( -1 ).reply( { success: true, is_favorite: true } ) );
	assertFocused( ui, ui.$( INPUT ) );
	assert.match( ui.$( '.commandify-toast' ).textContent, /Added to favorites/ );
	assert.match( ui.$( '.commandify-footer-favorite' ).textContent, /★/ );
} );
