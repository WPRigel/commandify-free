<?php
/**
 * User Api Controller class.
 *
 * Setup and bootstrap all User related apis and enpoint
 *
 * @package ChiliDevs\SpotSearch
 * @since 1.0.0
 */

declare(strict_types=1);

namespace ChiliDevs\SpotSearch\Inc\Rest;

use ChiliDevs\SpotSearch\Inc\Traits\Singleton;

/**
 * Class User Api Controller.
 */
class User_Controller {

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
		add_action( 'wp_spotsearch_rest_api_init', [ $this, 'add_edit_link_user_response' ] );
	}

	/**
	 * Register all rest routes.
	 *
	 * @return void
	 */
	public function add_edit_link_user_response( $request ): void {
		global $wp_request;
		error_log( print_r( 'Yes user controller loaded', true ) );
		register_rest_field(
			'user',
            'edit_link',
            array(
                'get_callback'      => [ $this, 'add_edit_link_callback' ],
                'update_callback'   => null,
                'schema'            => null,
            )
        );
	}

	/**
	 * Add edit link in user resonse.
	 */
	public function add_edit_link_callback( $user, $field_name, $request ) {
		if ( ! $request->get_header( 'X-WP-Spot-Search') || empty( $user['id'] ) ) {
			return false;
		}

		return get_edit_user_link( $user['id'] );
	}

}
