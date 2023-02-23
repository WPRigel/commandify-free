<?php
/**
 * Posts Api Controller class.
 *
 * Setup and bootstrap all User related apis and enpoint
 *
 * @package ChiliDevs\SpotSearch
 * @since 1.0.0
 */

declare(strict_types=1);

namespace ChiliDevs\SpotSearch\Inc\Rest;

use WP_REST_Server;
use WP_REST_Controller;
use WP_REST_Request;
use WP_REST_Response;
use WP_Query;
use ChiliDevs\SpotSearch\Inc\Traits\Singleton;

/**
 * Class Posts Api Controller.
 */
class Post_Controller extends WP_REST_Controller {

	use Singleton;

	/**
	 * Route base.
	 *
	 * @var string
	 */
	protected $rest_base = 'posts';

	/**
	 * Register all routes for users
	 *
	 * @return void
	 */
	public function register_routes(): void {
		register_rest_route(
			'wpss/v1',
			'/' . $this->rest_base,
			[
				[
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => [ $this, 'get_posts' ],
					'args'                => $this->get_collection_params(),
					'permission_callback' => function() {
						return current_user_can( 'manage_options' );
					},
				],
			]
		);
	}

	/**
	 * Get posts depending on args.
	 *
	 * @param WP_REST_Request $request Request object.
	 *
	 * @return WP_REST_Response
	 */
	public function get_posts( WP_REST_Request $request ): WP_REST_Response {
		$params = $request->get_params();

		$args = array(
			'post_type'              => $params['post_type'] ?? 'post',
			'post_status'            => $params['status'] ?? 'any',
			's'                      => $params['s'] ?? '',
			'paged'                  => $params['page'],
			'posts_per_page'         => $params['per_page'] ?? 50,
			'fields'                 => 'ids',
			'update_post_meta_cache' => false,
			'update_post_term_cache' => false,
		);

		// Filter for changing search param.
		add_filter( 'posts_search', [ $this, 'search_filter' ], 10, 2 );

		$query = new WP_Query( $args );

		// Removed filter for rollback the query params.
		remove_filter( 'posts_search', [ $this, 'search_filter' ], 10, 2 );

		$response = rest_ensure_response( $this->set_response_params( $query->posts ) );

		return $this->format_collection_response( $response, $request, $query->found_posts );
	}

	/**
	 * Filter the default search param.
	 *
	 * @param string $sql Search string sql string.
	 * @param object $wp_query WP_Query object.
	 *
	 * @return string
	 */
	public function search_filter( string $sql, object $wp_query ): string {
		if ( ! empty( $wp_query->query['s'] ) ) {
			global $wpdb;

			$term = $wpdb->esc_like( $wp_query->query['s'] );
			$like = "%{$term}%";

			$sql = $wpdb->prepare( " AND ((({$wpdb->posts}.post_title LIKE %s) OR ({$wpdb->posts}.ID LIKE %s)))", $like, $like );
		}

		return $sql;
	}

	/**
	 * Set response params.
	 *
	 * @param array $post_ids Array of post ids.
	 *
	 * @return array
	 */
    public function set_response_params( $posts ) {
		if ( empty( $posts ) ) {
			return [];
		}

		$response = [];

		foreach( $posts as $post_id ) {
			$post_status = get_post_status_object( get_post_status( $post_id ) );
			$response[] = apply_filters(
				'wpspot_search_rest_post_response_fields',
				[
					'id'        => $post_id,
					'title'     => get_the_title( $post_id ),
					'post_type' => get_post_type( $post_id ),
					'status'    => [
						'label' => $post_status->label,
						'name'  => $post_status->name,
					],
					'link'      => get_permalink( $post_id ),
					'edit_link' => get_edit_post_link( $post_id, 'edit' ),
				],
				$post_id
			);
		}

	sabbuir

		return $response;
	}

	/**
	 * Format collection response with pagination.
	 *
	 * @param WP_REST_Response $response Rest Respone object.
	 * @param WP_REST_Request  $request Rest request object.
	 * @param int              $total_items Count total items.
	 *
	 * @return WP_REST_Response
	 */
	public function format_collection_response( $response, $request, $total_items ): WP_REST_Response {
		if ( 0 === $total_items ) {
			return $response;
		}

		// Store pagation values for headers then unset for count query.
		$per_page = (int) ( ! empty( $request['per_page'] ) ? $request['per_page'] : 20 );
		$page     = (int) ( ! empty( $request['page'] ) ? $request['page'] : 1 );

		$response->header( 'X-WP-Total', (int) $total_items );

		$max_pages = ceil( $total_items / $per_page );

		$response->header( 'X-WP-TotalPages', (int) $max_pages );
		$base = add_query_arg( $request->get_query_params(), rest_url( sprintf( '/%s/%s', $this->namespace, $this->rest_base ) ) );

		if ( $page > 1 ) {
			$prev_page = $page - 1;

			if ( $prev_page > $max_pages ) {
				$prev_page = $max_pages;
			}

			$prev_link = add_query_arg( 'page', $prev_page, $base );
			$response->link_header( 'prev', $prev_link );
		}

		if ( $max_pages > $page ) {
			$next_page = $page + 1;
			$next_link = add_query_arg( 'page', $next_page, $base );
			$response->link_header( 'next', $next_link );
		}

		return $response;
	}

}
