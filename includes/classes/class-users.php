<?php
/**
 * Users class
 *
 * Manage all user related functionality
 *
 * @package ChiliDevs\SpotSearch
 */

declare(strict_types=1);

namespace ChiliDevs\SpotSearch\Inc;

use ChiliDevs\SpotSearch\Inc\Traits\Singleton;

/**
 * Users class.
 */
class Users {

	use Singleton;

	/**
	 * Load automatically when class initiate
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
		add_action( 'wp_spot_search_get_search_data', [ $this, 'add_user_seearch_data' ] );
	}

	/**
	 * Add user related search data.
	 *
	 * @param array $search_data Get all search data.
	 *
	 * @return array
	 */
	public function add_user_seearch_data( array $search_data ): array {
		$users_search_data = [
			[
				'title'     => 'View Posts',
				'slug'      => 'wp-action-view-posts',
				'group'     => 'Posts Action',
				'type'      => 'action',
				'terms'     => [ 'posts', 'actions', 'View', 'View posts' ],
				'component' => 'Posts'
			],
			[
				'title'     => 'Edit User',
				'slug'      => 'wp-action-edit-user',
				'group'     => 'Users Action',
				'type'      => 'action',
				'terms'     => [ 'users', 'actions', 'Edit', 'Edit users' ],
				'component' => 'Users'
			],
			[
				'title'     => 'Delete User',
				'slug'      => 'wp-action-delete-user',
				'group'     => 'Users Action',
				'type'      => 'action',
				'terms'     => [ 'users', 'actions', 'Delete', 'Delete users' ],
				'component' => 'Users'
			],
		];

		return array_merge( $search_data, $users_search_data );
	}

}
