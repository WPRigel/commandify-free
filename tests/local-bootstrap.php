<?php
/** CLI-only development bootstrap. Does not change the site's configuration. */
if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) {
	exit( 1 );
}
define( 'COMMANDIFY_DEV_MODE', true );
define( 'WP_HTTP_BLOCK_EXTERNAL', true );
