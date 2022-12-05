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
 * Posts class.
 */
class Posts {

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
		add_action( 'wp_spot_search_get_search_data', [ $this, 'add_posts_seearch_data' ] );
	}

		/**
	 * Add user related search data.
	 *
	 * @param array $search_data Get all search data.
	 *
	 * @return array
	 */
	public function add_posts_seearch_data( array $search_data ): array {
		$users_search_data = [
			[
				'title'     => 'View Post',
				'slug'      => 'wp-action-view-post',
				'group'     => 'Posts Action',
				'type'      => 'action',
				'terms'     => [ 'posts', 'actions', 'View', 'View posts' ],
				'component' => 'Posts'
			],
			[
				'title'     => 'Edit Post',
				'slug'      => 'wp-action-edit-post',
				'group'     => 'Posts Action',
				'type'      => 'action',
				'terms'     => [ 'posts', 'actions', 'Edit', 'Edit post' ],
				'component' => 'Posts'
			],
			[
				'title'     => 'Delete Post',
				'slug'      => 'wp-action-delete-post',
				'group'     => 'Posts Action',
				'type'      => 'action',
				'terms'     => [ 'posts', 'actions', 'Delete', 'Delete post' ],
				'component' => 'Posts'
			],
		];

		// When trash supported.
		if ( defined( 'EMPTY_TRASH_DAYS' ) && EMPTY_TRASH_DAYS > 0 ) {
			$users_search_data[] = [
				'title'     => 'Trash Post',
				'slug'      => 'wp-action-trash-post',
				'group'     => 'Posts Action',
				'type'      => 'action',
				'terms'     => [ 'posts', 'actions', 'Trash', 'Trash post' ],
				'component' => 'Posts'
			];
		}

		return array_merge( $search_data, $users_search_data );
	}

}
