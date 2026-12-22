const test = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const os = require( 'node:os' );
const path = require( 'node:path' );
const { validateRelease } = require( '../../scripts/validate-release.cjs' );
const { verifyReleasePackage } = require( '../../scripts/verify-release-package.cjs' );
const project = path.resolve( __dirname, '../..' );
const version = JSON.parse( fs.readFileSync( path.join( project, 'package.json' ) ) ).version;

function fixture( callback ) {
	const root = fs.mkdtempSync( path.join( os.tmpdir(), 'commandify-release-test-' ) );
	try {
		for ( const file of [ 'commandify.php', 'readme.txt', 'package.json', 'package-lock.json', 'languages/commandify.pot' ] ) {
			fs.mkdirSync( path.dirname( path.join( root, file ) ), { recursive: true } );
			fs.copyFileSync( path.join( project, file ), path.join( root, file ) );
		}
		callback( root );
	} finally {
		fs.rmSync( root, { recursive: true, force: true } );
	}
}

test( 'release accepts the real metadata and refuses malformed or prerelease tags', () => {
	assert.equal( validateRelease( project, `v${ version }` ), version );
	for ( const tag of [ version, 'v01.1.0', 'v1.1.0-beta.1', 'v1.1', 'v1.1.0\n', 'v1.1.0;echo unsafe' ] ) {
		assert.throws( () => validateRelease( project, tag ) );
	}
} );

for ( const [ label, file, replace ] of [
	[ 'plugin header', 'commandify.php', ( text ) => text.replace( /Version: \S+/, 'Version: 0.0.0' ) ],
	[ 'runtime', 'commandify.php', ( text ) => text.replace( /'COMMANDIFY_VERSION', '[^']+'/, "'COMMANDIFY_VERSION', '0.0.0'" ) ],
	[ 'stable tag', 'readme.txt', ( text ) => text.replace( /Stable tag: \S+/, 'Stable tag: 0.0.0' ) ],
	[ 'package', 'package.json', ( text ) => JSON.stringify( { ...JSON.parse( text ), version: '0.0.0' } ) ],
	[ 'translations', 'languages/commandify.pot', ( text ) => text.replace( /Project-Id-Version: Commandify [^\\]+/, 'Project-Id-Version: Commandify 0.0.0' ) ],
] ) {
	test( `release rejects a stale ${ label } version`, () => fixture( ( root ) => {
		const target = path.join( root, file );
		fs.writeFileSync( target, replace( fs.readFileSync( target, 'utf8' ) ) );
		assert.throws( () => validateRelease( root, `v${ version }` ), /does not match/ );
	} ) );
}

test( 'release rejects a stale version in either package lock record', () => fixture( ( root ) => {
	const target = path.join( root, 'package-lock.json' );
	const lock = JSON.parse( fs.readFileSync( target, 'utf8' ) );
	fs.writeFileSync( target, JSON.stringify( { ...lock, version: '0.0.0' } ) );
	assert.throws( () => validateRelease( root, `v${ version }` ), /lockfile version.*does not match/ );
	lock.packages[ '' ].version = '0.0.0';
	fs.writeFileSync( target, JSON.stringify( lock ) );
	assert.throws( () => validateRelease( root, `v${ version }` ), /lockfileRoot version.*does not match/ );
} ) );

test( 'release rejects Pro package identity and missing changelog', () => fixture( ( root ) => {
	const pkgFile = path.join( root, 'package.json' );
	const pkg = JSON.parse( fs.readFileSync( pkgFile ) );
	fs.writeFileSync( pkgFile, JSON.stringify( { ...pkg, name: 'commandify-pro' } ) );
	assert.throws( () => validateRelease( root, `v${ version }` ), /only for.*Free/ );
	fs.writeFileSync( pkgFile, JSON.stringify( pkg ) );
	const readme = path.join( root, 'readme.txt' );
	fs.writeFileSync( readme, fs.readFileSync( readme, 'utf8' ).replace( `= ${ version } =`, '= 0.0.0 =' ) + `\n== Upgrade Notice ==\n= ${ version } =\nUpgrade notice is not a changelog.\n` );
	assert.throws( () => validateRelease( root, `v${ version }` ), /changelog/ );
} ) );

function runtimeFixture( callback ) {
	const root = fs.mkdtempSync( path.join( os.tmpdir(), 'commandify-package-test-' ) );
	try {
		for ( const file of [ 'commandify.php', 'readme.txt', 'includes/Registry.php', 'assets/build/index.js', 'assets/build/index.css', 'assets/build/index.asset.php', 'vendor/autoload.php', 'languages/commandify.pot' ] ) {
			fs.mkdirSync( path.dirname( path.join( root, file ) ), { recursive: true } );
			fs.writeFileSync( path.join( root, file ), 'fixture' );
		}
		callback( root );
	} finally {
		fs.rmSync( root, { recursive: true, force: true } );
	}
}

test( 'deployment package must include built assets and the runtime autoloader', () => runtimeFixture( ( root ) => {
	assert.doesNotThrow( () => verifyReleasePackage( root ) );
	fs.unlinkSync( path.join( root, 'vendor/autoload.php' ) );
	assert.throws( () => verifyReleasePackage( root ), /Missing runtime file/ );
} ) );

for ( const extra of [ 'pro/bootstrap.php', 'commandify-pro.php', 'assets/src/index.js', 'vendor/freemius/start.php', 'vendor/easy-digital-downloads/edd-sl-sdk.php', 'vendor/phpunit/phpunit.php', 'secret.json' ] ) {
	test( `deployment package refuses ${ extra }`, () => runtimeFixture( ( root ) => {
		const target = path.join( root, extra );
		fs.mkdirSync( path.dirname( target ), { recursive: true } );
		fs.writeFileSync( target, 'must not publish' );
		assert.throws( () => verifyReleasePackage( root ) );
	} ) );
}

test( 'deployment package refuses symlinks and development Composer installs', () => runtimeFixture( ( root ) => {
	const link = path.join( root, 'includes/linked.php' );
	fs.symlinkSync( '../commandify.php', link );
	assert.throws( () => verifyReleasePackage( root ), /Non-runtime/ );
	fs.unlinkSync( link );
	fs.mkdirSync( path.join( root, 'vendor/composer' ) );
	fs.writeFileSync( path.join( root, 'vendor/composer/installed.json' ), JSON.stringify( { dev: true } ) );
	assert.throws( () => verifyReleasePackage( root ), /--no-dev/ );
} ) );
