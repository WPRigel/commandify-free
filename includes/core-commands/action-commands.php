<?php
namespace WpRigel\Commandify;

defined( 'ABSPATH' ) || exit;

/**
 * Register action commands
 * Hooks into commandify_register_commands at priority 30 (after search and navigation)
 */
add_action(
	'commandify_register_commands',
	function () {
		// Clear Cache.
		commandify_register_command(
			[
				'id'              => 'clear-cache',
				'title'           => __( 'Clear Cache', 'commandify' ),
				'description'     => __( 'Clear all WordPress caches', 'commandify' ),
				'type'            => 'action',
				'callback'        => function () {
					wp_cache_flush();

					return [
						'success' => true,
						'message' => __( 'All caches cleared successfully! Object cache, transients, and opcache flushed.', 'commandify' ),
						'data'    => [
							'timestamp' => current_time( 'mysql' ),
						],
					];
				},
				'category'        => 'tools',
				'icon'            => 'dashicons-update',
				'keywords'        => [ 'cache', 'clear', 'flush', 'performance' ],
				'capability'      => 'manage_options',
				'priority'        => 30,
				'loading_message' => __( 'Clearing cache...', 'commandify' ),
			]
		);

		// Check for Updates.
		commandify_register_command(
			[
				'id'              => 'check-updates',
				'title'           => __( 'Check for Updates', 'commandify' ),
				'description'     => __( 'Check for WordPress, plugin, and theme updates', 'commandify' ),
				'type'            => 'action',
				'callback'        => function () {
					wp_update_plugins();
					wp_update_themes();
					wp_version_check();

					$update_plugins = get_site_transient( 'update_plugins' );
					$update_themes  = get_site_transient( 'update_themes' );
					$update_core    = get_site_transient( 'update_core' );

					$plugin_updates = ! empty( $update_plugins->response ) ? count( $update_plugins->response ) : 0;
					$theme_updates  = ! empty( $update_themes->response ) ? count( $update_themes->response ) : 0;
					$core_updates   = ! empty( $update_core->updates ) && isset( $update_core->updates[0] ) ? 1 : 0;

					$total = $plugin_updates + $theme_updates + $core_updates;

					$message_parts = [];
					if ( $core_updates > 0 ) {
						/* translators: %d: Number of WordPress updates */
						$message_parts[] = sprintf( __( '%d WordPress update', 'commandify' ), $core_updates );
					}
					if ( $plugin_updates > 0 ) {
						/* translators: %d: Number of plugin updates */
						$message_parts[] = sprintf( __( '%d plugin update(s)', 'commandify' ), $plugin_updates );
					}
					if ( $theme_updates > 0 ) {
						/* translators: %d: Number of theme updates */
						$message_parts[] = sprintf( __( '%d theme update(s)', 'commandify' ), $theme_updates );
					}

					$message = $total > 0
					/* translators: %s: List of available updates */
					? sprintf( __( 'Found: %s', 'commandify' ), implode( ', ', $message_parts ) )
						: __( 'Everything is up to date!', 'commandify' );

					return [
						'success' => true,
						'message' => $message,
						'data'    => [
							'total'          => $total,
							'plugin_updates' => $plugin_updates,
							'theme_updates'  => $theme_updates,
							'core_updates'   => $core_updates,
						],
					];
				},
				'category'        => 'tools',
				'icon'            => 'dashicons-update',
				'keywords'        => [ 'updates', 'check', 'upgrade', 'version' ],
				'capability'      => 'update_plugins',
				'priority'        => 25,
				'loading_message' => __( 'Checking for updates...', 'commandify' ),
			]
		);

		// Empty Trash.
		commandify_register_command(
			[
				'id'              => 'empty-trash',
				'title'           => __( 'Empty Trash', 'commandify' ),
				'description'     => __( 'Permanently delete all trashed items', 'commandify' ),
				'type'            => 'action',
				'callback'        => 'WpRigel\Commandify\empty_trash_callback',
				'category'        => 'tools',
				'icon'            => 'dashicons-trash',
				'keywords'        => [ 'trash', 'empty', 'delete', 'clean' ],
				'capability'      => 'delete_posts',
				'priority'        => 20,
				'loading_message' => __( 'Emptying trash...', 'commandify' ),
				'confirm'         => [
					'title'        => __( 'Empty Trash?', 'commandify' ),
					'message'      => __( 'This will permanently delete all items in the trash. This action cannot be undone.', 'commandify' ),
					'confirm_text' => __( 'Empty Trash', 'commandify' ),
					'cancel_text'  => __( 'Cancel', 'commandify' ),
					'destructive'  => true,
				],
			]
		);
	}
);

/**
 * Optimized empty trash callback using WP_Query and WP_Comment_Query
 * Deletes all trashed posts, pages, and comments
 *
 * @return array Response array with success status and message
 */
function empty_trash_callback() {
	$counts = [
		'posts'    => 0,
		'pages'    => 0,
		'comments' => 0,
	];

	// Get all public post types that support trash.
	$post_types = get_post_types( [ 'public' => true ], 'names' );

	// Query all trashed posts using WP_Query.
	$trashed_posts_query = new \WP_Query(
		[
			'post_status'            => 'trash',
			'post_type'              => $post_types,
			'posts_per_page'         => -1,
			'fields'                 => 'ids',
			'no_found_rows'          => true,
			'update_post_meta_cache' => false,
			'update_post_term_cache' => false,
			'orderby'                => 'ID',
			'order'                  => 'ASC',
		]
	);

	// Delete all trashed posts.
	if ( $trashed_posts_query->have_posts() ) {
		foreach ( $trashed_posts_query->posts as $post_id ) {
			$post_type = get_post_type( $post_id );

			if ( wp_delete_post( $post_id, true ) ) {
				if ( 'post' === $post_type ) {
					++$counts['posts'];
				} elseif ( 'page' === $post_type ) {
					++$counts['pages'];
				}
			}
		}
	}

	// Free up memory.
	wp_reset_postdata();

	// Query all trashed comments using WP_Comment_Query.
	$trashed_comments_query = new \WP_Comment_Query(
		[
			'status'  => 'trash',
			'fields'  => 'ids',
			'orderby' => 'comment_ID',
			'order'   => 'ASC',
		]
	);

	$trashed_comment_ids = $trashed_comments_query->comments;

	// Delete all trashed comments.
	if ( ! empty( $trashed_comment_ids ) ) {
		foreach ( $trashed_comment_ids as $comment_id ) {
			if ( wp_delete_comment( $comment_id, true ) ) {
				++$counts['comments'];
			}
		}
	}

	// Build response message.
	$total   = array_sum( $counts );
	$details = [];

	if ( $counts['posts'] > 0 ) {
		/* translators: %d: Number of posts */
		$details[] = sprintf( _n( '%d post', '%d posts', $counts['posts'], 'commandify' ), $counts['posts'] );
	}
	if ( $counts['pages'] > 0 ) {
		/* translators: %d: Number of pages */
		$details[] = sprintf( _n( '%d page', '%d pages', $counts['pages'], 'commandify' ), $counts['pages'] );
	}
	if ( $counts['comments'] > 0 ) {
		/* translators: %d: Number of comments */
		$details[] = sprintf( _n( '%d comment', '%d comments', $counts['comments'], 'commandify' ), $counts['comments'] );
	}

	$message = $total > 0
		/* translators: %s: List of deleted items */
		? sprintf( __( 'Permanently deleted: %s', 'commandify' ), implode( ', ', $details ) )
		: __( 'Trash is already empty', 'commandify' );

	return [
		'success' => true,
		'message' => $message,
		'data'    => [
			'total'     => $total,
			'breakdown' => $counts,
		],
	];
}
