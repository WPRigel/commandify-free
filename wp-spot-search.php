<?php
/**
Plugin Name: WP Spot Search
Plugin URI: https://wpspotsearch.com
Description: Search and manage everything in one place
Version: 1.0.0
Author: sabbir1991
Author URI: http://github.com/sabbir1991
License: GPL2
*/

/**
 * Copyright (c) YEAR sabbir1991 (email: sabbir.081070@gmail.com). All rights reserved.
 *
 * Released under the GPL license
 * http://www.opensource.org/licenses/gpl-license.php
 *
 * This is an add-on for WordPress
 * http://wordpress.org/
 *
 * **********************************************************************
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 51 Franklin St, Fifth Floor, Boston, MA  02110-1301  USA
 * **********************************************************************
 */

declare(strict_types=1);

// don't call the file directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Define all constant.
define( 'WPSS_VERSION', '1.0.0' );
define( 'WPSS_PATH', untrailingslashit( plugin_dir_path( __FILE__ ) ) );
define( 'WPSS_URL', untrailingslashit( plugin_dir_url( __FILE__ ) ) );
define( 'WPSS_BUILD_DIR', WPSS_PATH . 'assets/build/' );

/**
 * Autoload the dependencies.
 *
 * @return bool
 */
function autoload(): bool {
	static $loaded;

	if ( wp_validate_boolean( $loaded ) ) {
		return $loaded;
	}

	$autoload_file = __DIR__ . '/includes/helpers/autoloader.php';;

	if ( file_exists( $autoload_file ) && is_readable( $autoload_file ) ) {
		require_once $autoload_file;
		$loaded = true;
		return $loaded;
	}

	$loaded = false;
	return $loaded;
}

/**
 * Don't load anything if composer autoload
 * not loaded.
 */
if ( ! autoload() ) {
	return;
}

/**
 * Initialize the plugin.
 */
add_action(
	'plugins_loaded',
	function() {
		\ChiliDevs\SpotSearch\Inc\plugin::get_instance()->run();
	}
);
