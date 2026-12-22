const fs = require( 'node:fs' );
const os = require( 'node:os' );
const path = require( 'node:path' );
const { spawnSync } = require( 'node:child_process' );

const root = process.cwd();
const pkg = JSON.parse( fs.readFileSync( path.join( root, 'package.json' ), 'utf8' ) );
const slug = pkg.name;
const temporary = fs.mkdtempSync( path.join( os.tmpdir(), `${ slug }-package-` ) );
const stage = path.join( temporary, slug );
const output = path.join( root, 'artifacts', `${ slug }.zip` );
const run = ( command, args, cwd ) => {
	const result = spawnSync( command, args, { cwd, stdio: 'inherit', env: { ...process.env, COMPOSER_ROOT_VERSION: pkg.version } } );
	if ( result.error ) {
		throw result.error;
	}
	if ( result.status !== 0 ) {
		throw new Error( `${ command } failed: ${ result.status }` );
	}
};
try {
	fs.mkdirSync( stage );
	for ( const file of [ 'assets/build', 'assets/js', 'includes', 'src', 'languages', `${ slug }.php`, 'readme.txt', 'composer.json', 'composer.lock' ] ) {
		const source = path.join( root, file );
		if ( fs.existsSync( source ) ) {
			fs.cpSync( source, path.join( stage, file ), { recursive: true } );
		}
	}
	// Install production dependencies in staging; keep the developer checkout intact.
	run( 'composer', [ 'install', '--no-dev', '--prefer-dist', '--no-interaction', '--no-progress', '--optimize-autoloader' ], stage );
	fs.mkdirSync( path.dirname( output ), { recursive: true } );
	fs.rmSync( output, { force: true } );
	run( 'zip', [ '-q', '-r', output, slug ], temporary );
	console.log( `Created ${ output }` );
} finally {
	fs.rmSync( temporary, { recursive: true, force: true } );
}
