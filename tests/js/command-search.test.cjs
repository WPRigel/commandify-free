const test = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const { setup: mount, item } = require( './palette-harness.cjs' );

const SEARCH = { id: 'search-posts', title: 'Search Posts', type: 'search', min_chars: 0 };
const setup = ( t, commands = [ SEARCH ] ) => mount( t, commands );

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
