const test = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const { setup, item } = require( './palette-harness.cjs' );

const withIcon = ( icon ) => ( { ...item( 'One' ), icon } );
const ICON = '.commandify-command-icon';

test( 'a WordPress menu SVG is drawn as a shape, so a white icon is visible on a white row', async ( t ) => {
	const icon = 'data:image/svg+xml;base64,' + Buffer.from( '<svg xmlns="http://www.w3.org/2000/svg" fill="#fff"/>' ).toString( 'base64' );
	const ui = await setup( t, [ withIcon( icon ) ] );
	assert.ok( ui.$( `${ ICON }-svg` ).getAttribute( 'style' ).includes( icon ) );
	assert.ok( ! ui.$( `${ ICON } img` ) );
} );

for ( const icon of [
	'https://ps.w.org/example/assets/icon.svg',
	'data:image/png;base64,iVBORw0KGgo=',
	'data:image/svg+xml,%3Csvg%3E%3C/svg%3E',
] ) {
	test( `other images keep their own colors: ${ icon.slice( 0, 24 ) }`, async ( t ) => {
		const ui = await setup( t, [ withIcon( icon ) ] );
		assert.equal( ui.$( `${ ICON } img` ).getAttribute( 'src' ), icon );
		assert.ok( ! ui.$( `${ ICON }-svg, ${ ICON } .is-menu-icon` ) );
	} );
}

test( 'a menu icon from an image file gets a dark background like the admin menu', async ( t ) => {
	const icon = 'http://localhost/wp-content/plugins/example/menu-icon.svg';
	const ui = await setup( t, [ { ...withIcon( icon ), type: 'navigation', category: 'navigation' } ] );
	assert.equal( ui.$( `${ ICON } img.is-menu-icon` ).getAttribute( 'src' ), icon );
} );
