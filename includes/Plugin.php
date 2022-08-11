<?php
/**
 * Main plugin class.
 *
 * @package ChiliDevs\SpotSearch
 * @since 1.0.0
 */

declare(strict_types=1);

namespace ChiliDevs\SpotSearch;

use ChiliDevs\SpotSearch\Admin\Admin;

/**
 * Class Plugin.
 *
 * @package ChiliDevs\SpotSearch
 */
class Plugin {

	/**
	 * Plugin version.
	 *
	 * @var string
	 */
	public $version = '1.0.0';

	/**
	 * Plugin directory path.
	 *
	 * @var string
	 */
	public $path;

	/**
	 * Plugin's url.
	 *
	 * @var string
	 */
	public $url;

	/**
	 * Assets directory path.
	 *
	 * @var string
	 */
	public $assets_dir;

	/**
	 * Fire the plugin initialization step.
	 *
	 * @return void
	 */
	public function run(): void {
		$this->path       = dirname( __FILE__, 2 );
		$this->url        = plugin_dir_url( trailingslashit( dirname( __FILE__, 2 ) ) . 'wp-spot-search.php' );
		$this->assets_dir = trailingslashit( $this->path ) . 'assets/';

		$this->define_constant();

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
	 * Define all necessary constant.
	 *
	 * @return void
	 */
	public function define_constant(): void {
		define( 'WPSS_VERSION', $this->version );
		define( 'WPSS_DIR', $this->assets_dir . 'build/' );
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
