const fs = require( 'node:fs' );
const path = require( 'node:path' );

/**
 * Validate the metadata consumed by GitHub, WordPress and the runtime.
 *
 * @param {string} root Plugin source directory.
 * @param {string} tag  Release tag, including its v prefix.
 * @return {string} Validated numeric version.
 */
function validateRelease( root, tag ) {
	const match = /^v((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))$/.exec( tag );
	if ( ! match ) {
		throw new Error( 'Release tag must use vMAJOR.MINOR.PATCH, for example v1.1.0.' );
	}
	const version = match[ 1 ];
	const read = ( file ) => fs.readFileSync( path.join( root, file ), 'utf8' );
	const plugin = read( 'commandify.php' );
	const readme = read( 'readme.txt' );
	const pkg = JSON.parse( read( 'package.json' ) );
	const lock = JSON.parse( read( 'package-lock.json' ) );
	const pot = read( 'languages/commandify.pot' );
	const versions = {
		plugin: /^[ \t]*\*[ \t]*Version:[ \t]*([^\r\n]+)/m.exec( plugin )?.[ 1 ]?.trim(),
		runtime: /define\(\s*'COMMANDIFY_VERSION',\s*'([^']+)'\s*\)/.exec( plugin )?.[ 1 ],
		readme: /^Stable tag:[ \t]*([^\r\n]+)/m.exec( readme )?.[ 1 ]?.trim(),
		package: pkg.version,
		lockfile: lock.version,
		lockfileRoot: lock.packages?.[ '' ]?.version,
		translations: /Project-Id-Version: Commandify ([^\\]+)\\n/.exec( pot )?.[ 1 ],
	};
	if ( pkg.name !== 'commandify' ) {
		throw new Error( 'This release workflow is only for the Commandify Free package.' );
	}
	for ( const [ source, actual ] of Object.entries( versions ) ) {
		if ( actual !== version ) {
			throw new Error( `${ source } version ${ actual || '(missing)' } does not match ${ tag }.` );
		}
	}
	const changelog = ( readme.split( /^== Changelog ==[ \t]*\r?$/m )[ 1 ] || '' ).split( /^== /m )[ 0 ];
	if ( ! changelog.split( /\r?\n/ ).some( ( line ) => line.trim() === `= ${ version } =` ) ) {
		throw new Error( `readme.txt needs a changelog heading: = ${ version } =` );
	}
	return version;
}

module.exports = { validateRelease };

if ( require.main === module ) {
	try {
		const root = process.cwd();
		const pkg = JSON.parse( fs.readFileSync( path.join( root, 'package.json' ), 'utf8' ) );
		console.log( validateRelease( root, process.argv[ 2 ] || `v${ pkg.version }` ) );
	} catch ( error ) {
		console.error( error.message );
		process.exitCode = 1;
	}
}
