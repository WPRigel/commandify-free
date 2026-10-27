const fs = require( 'node:fs' );
const path = require( 'node:path' );

/**
 * Check the exact staging directory passed to 10up's BUILD_DIR.
 *
 * @param {string} root Extracted plugin directory.
 */
function verifyReleasePackage( root ) {
	const allowed = new Set( [ 'assets', 'includes', 'languages', 'vendor', 'commandify.php', 'readme.txt', 'composer.json', 'composer.lock' ] );
	const required = [ 'commandify.php', 'readme.txt', 'includes/Registry.php', 'assets/build/index.js', 'assets/build/index.css', 'assets/build/index.asset.php', 'vendor/autoload.php', 'languages/commandify.pot' ];
	for ( const entry of fs.readdirSync( root ) ) {
		if ( ! allowed.has( entry ) ) {
			throw new Error( `Unexpected release entry: ${ entry }` );
		}
	}
	for ( const file of required ) {
		if ( ! fs.statSync( path.join( root, file ), { throwIfNoEntry: false } )?.isFile() ) {
			throw new Error( `Missing runtime file: ${ file }` );
		}
	}
	const walk = ( directory ) => {
		for ( const entry of fs.readdirSync( directory, { withFileTypes: true } ) ) {
			const file = path.join( directory, entry.name );
			const relative = path.relative( root, file ).split( path.sep ).join( '/' );
			if ( entry.isSymbolicLink() || /(^|\/)(?:pro|commandify-pro|freemius|easy-digital-downloads|node_modules|tests|phpunit|\.git)(\/|$)/i.test( relative ) || relative.startsWith( 'assets/src/' ) ) {
				throw new Error( `Non-runtime or Pro content in release: ${ relative }` );
			}
			if ( entry.isDirectory() ) {
				walk( file );
			}
		}
	};
	walk( root );
	const installedFile = path.join( root, 'vendor/composer/installed.json' );
	if ( fs.existsSync( installedFile ) && JSON.parse( fs.readFileSync( installedFile, 'utf8' ) ).dev !== false ) {
		throw new Error( 'Release Composer dependencies must be installed with --no-dev.' );
	}
}

module.exports = { verifyReleasePackage };

if ( require.main === module ) {
	try {
		if ( ! process.argv[ 2 ] ) {
			throw new Error( 'Pass the extracted commandify package directory.' );
		}
		verifyReleasePackage( path.resolve( process.argv[ 2 ] ) );
		console.log( 'Commandify Free runtime package verified.' );
	} catch ( error ) {
		console.error( error.message );
		process.exitCode = 1;
	}
}
