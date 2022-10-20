<?php
/**
 * Main plugin class.
 *
 * @package ChiliDevs\SpotSearch
 *
 * @since 1.0.0
 */

declare(strict_types=1);

namespace ChiliDevs\SpotSearch\Inc;

use ChiliDevs\SpotSearch\Inc\Traits\Singleton;
use ChiliDevs\SpotSearch\Inc\Admin;

/**
 * Class Plugin.
 */
class Plugin {

	use Singleton;

	/**
	 * Fire the plugin initialization step.
	 *
	 * @return void
	 */
	public function run(): void {
		add_action( 'init', [ $this, 'load_class' ], 10 );
	}

	/**
	 * Run the activator from installer
	 *
	 * @return void
	 */
	public function activator(): void {
        // phpcs:ignore;
		// register_activation_hook( dirname( __FILE__, 2 ) . '/user-insider.php', [ Installer::class, 'activation' ] );
	}

	/**
	 * Run the deactivator from installer
	 *
	 * @return void
	 */
	public function deactivator(): void {
        // phpcs:ignore;
		// register_deactivation_hook( dirname( __FILE__, 2 ) . '/user-insider.php', [ Installer::class, 'activation' ] );
	}

	/**
	 * Load class when plugin is loaded.
	 *
	 * @return void
	 */
	public function load_class(): void {
		if ( is_admin() ) {
			new Admin();
		}
	}
}
