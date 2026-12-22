const test = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const { setup, item } = require( './palette-harness.cjs' );

const LAUNCHER = '#wp-admin-bar-commandify-launcher a';
const html = '<ul><li id="wp-admin-bar-commandify-launcher"><a href="#"><span class="ab-icon"></span></a></li><li><a id="other" href="#">Other</a></li></ul>';
const mount = ( t ) => setup( t, [ item( 'One' ) ], { fullApp: true, html } );
const palettes = () => document.querySelectorAll( '.commandify-palette' ).length;

test( 'the toolbar button opens one palette, focuses the search and gets focus back', async ( t ) => {
	const ui = await mount( t );
	for ( let round = 0; round < 3; round++ ) {
		await ui.click( LAUNCHER );
		assert.equal( palettes(), 1 );
		assert.ok( ui.focused().matches( '.commandify-search-input' ) );
		await ui.press( 'Escape' );
		assert.equal( palettes(), 0 );
		assert.ok( ui.focused().matches( LAUNCHER ) );
	}
} );

test( 'Enter on the toolbar button opens the palette and runs nothing', async ( t ) => {
	const ui = await mount( t );
	await ui.focus( LAUNCHER );
	await ui.press( 'Enter' );
	assert.equal( palettes(), 1 );
	assert.deepEqual( ui.executed(), [] );
} );

test( 'the click does not follow the link, and other toolbar links are left alone', async ( t ) => {
	const ui = await mount( t );
	const click = ( selector ) => ui.act( async () => {
		const event = new window.MouseEvent( 'click', { bubbles: true, cancelable: true } );
		ui.$( selector ).dispatchEvent( event );
		click.prevented = event.defaultPrevented;
	} );
	await click( '#other' );
	assert.equal( click.prevented, false );
	assert.equal( palettes(), 0 );
	await click( `${ LAUNCHER } .ab-icon` );
	assert.equal( click.prevented, true );
	assert.equal( palettes(), 1 );
} );

test( 'the shortcut and the button control the same palette', async ( t ) => {
	const ui = await mount( t );
	const shortcut = () => ui.press( 'k', { code: 'KeyK', [ /MAC/i.test( navigator.platform ) ? 'metaKey' : 'ctrlKey' ]: true } );
	await ui.click( LAUNCHER );
	await shortcut();
	assert.equal( palettes(), 0 );
	await shortcut();
	assert.equal( palettes(), 1 );
	await ui.click( LAUNCHER );
	assert.equal( palettes(), 1 );
} );
