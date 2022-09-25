const path = require( 'path' );
const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

module.exports = {
	...defaultConfig,

	entry: {
		main: './assets/src/index.js',
	},

	output: {
		...defaultConfig.output,
		filename: '[name].js',
		path: path.resolve( __dirname, 'assets/build' ),
		chunkFilename: 'chunks/[chunkhash].js',
	},
	resolve: {
		fallback: {
			fs: false,
		},
	},
};
