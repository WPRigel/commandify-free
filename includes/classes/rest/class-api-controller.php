<?php
/**
 * API Container class.
 *
 * Setup and bootstrap all API enpoint instance
 *
 * @package ChiliDevs\SpotSearch
 * @since 1.0.0
 */

declare(strict_types=1);

namespace ChiliDevs\SpotSearch\Inc\Rest;

use ChiliDevs\SpotSearch\Inc\Traits\Singleton;

/**
 * Class Api.
 */
class Api_Controller {

	use Singleton;

	/**
	 * Load class hooks
	 *
	 * @return void
	 */
	public function __construct() {

		$this->setup_hooks();
	}

	/**
	 * Load all hooks.
	 *
	 * @return void
	 */
	public function setup_hooks(): void {
		add_action( 'rest_api_init', [ $this, 'register_rest_routes' ], 10 );
	}

	/**
	 * Register all rest routes.
	 *
	 * @return void
	 */
	public function register_rest_routes(): void {
		foreach ( $this->map_classes() as $class ) {
			$class_instance = $class::get_instance();

			if ( method_exists( $class_instance, 'register_routes' ) ) {
				$class_instance->register_routes();
			}
		}

		/**
		 * Do other stuffs during rest api int.
		 */
		do_action( 'wp_spotsearch_rest_api_init' );
	}

	/**
	 * Register all classes for load rest routes
	 *
	 * @return array
	 */
	public function map_classes(): array {
		return [
			User_Controller::class,
			Post_Controller::class,
		];
	}

}
