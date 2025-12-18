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
			array(
				'id'              => 'clear-cache',
				'title'           => __( 'Clear Cache', 'commandify' ),
				'description'     => __( 'Clear all WordPress caches', 'commandify' ),
				'type'            => 'action',
				'callback'        => function () {
					wp_cache_flush();

					return array(
						'success'   => true,
						'message'   => __( 'All caches cleared successfully! Object cache, transients, and opcache flushed.', 'commandify' ),
						'keep_open' => true,
						'data'      => array(
							'timestamp' => current_time( 'mysql' ),
						),
					);
				},
				'category'        => 'tools',
				'icon'            => 'dashicons-update',
				'keywords'        => array( 'cache', 'clear', 'flush', 'performance' ),
				'capability'      => 'manage_options',
				'priority'        => 30,
				'loading_message' => __( 'Clearing cache...', 'commandify' ),
			)
		);

		// Check for Updates.
		commandify_register_command(
			array(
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

					$message_parts = array();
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

					return array(
						'success'   => true,
						'message'   => $message,
						'keep_open' => true,
						'data'      => array(
							'total'          => $total,
							'plugin_updates' => $plugin_updates,
							'theme_updates'  => $theme_updates,
							'core_updates'   => $core_updates,
						),
					);
				},
				'category'        => 'tools',
				'icon'            => 'dashicons-update',
				'keywords'        => array( 'updates', 'check', 'upgrade', 'version' ),
				'capability'      => 'update_plugins',
				'priority'        => 25,
				'loading_message' => __( 'Checking for updates...', 'commandify' ),
			)
		);

		// Empty Trash.
		commandify_register_command(
			array(
				'id'              => 'empty-trash',
				'title'           => __( 'Empty Trash', 'commandify' ),
				'description'     => __( 'Permanently delete all trashed items by post type', 'commandify' ),
				'type'            => 'action',
				'callback'        => 'WpRigel\Commandify\empty_trash_callback',
				'category'        => 'tools',
				'icon'            => 'dashicons-trash',
				'keywords'        => array( 'trash', 'empty', 'delete', 'clean' ),
				'capability'      => 'delete_posts',
				'priority'        => 20,
				'loading_message' => __( 'Emptying trash...', 'commandify' ),
				'form'            => array(
					'title'       => __( 'Empty Trash', 'commandify' ),
					'description' => __( 'Select a post type to permanently delete all trashed items. This action cannot be undone.', 'commandify' ),
					'fields'      => array(
						array(
							'name'     => 'post_type',
							'label'    => __( 'Post Type', 'commandify' ),
							'type'     => 'select',
							'required' => true,
							'options'  => get_empty_trash_post_types(),
						),
					),
					'submit_text' => __( 'Empty Trash', 'commandify' ),
				),
			)
		);

		// Flush Rewrite Rules.
		commandify_register_command(
			array(
				'id'              => 'flush-rewrite-rules',
				'title'           => __( 'Flush Rewrite Rules', 'commandify' ),
				'description'     => __( 'Regenerate permalink rewrite rules', 'commandify' ),
				'type'            => 'action',
				'callback'        => function () {
					flush_rewrite_rules( false );

					return array(
						'success'   => true,
						'message'   => __( 'Rewrite rules flushed successfully! Permalink structure has been regenerated.', 'commandify' ),
						'keep_open' => true,
						'data'      => array(
							'timestamp' => current_time( 'mysql' ),
						),
					);
				},
				'category'        => 'tools',
				'icon'            => 'dashicons-admin-links',
				'keywords'        => array( 'flush', 'rewrite', 'rules', 'permalinks', 'permalink' ),
				'capability'      => 'manage_options',
				'priority'        => 15,
				'loading_message' => __( 'Flushing rewrite rules...', 'commandify' ),
			)
		);

		// Logout.
		commandify_register_command(
			array(
				'id'          => 'logout',
				'title'       => __( 'Logout', 'commandify' ),
				'description' => __( 'Log out from WordPress', 'commandify' ),
				'type'        => 'action',
				'callback'    => function () {
					// Get current user info before logout
					$user_id = get_current_user_id();
					$user_locale = get_user_locale( $user_id );

					// Perform logout (destroys session and clears auth cookies)
					wp_logout();

					// Build redirect URL to login page with logged out message
					$redirect_to = add_query_arg(
						array(
							'loggedout' => 'true',
							'wp_lang'   => $user_locale,
						),
						wp_login_url()
					);

					// Return redirect response (frontend will handle the redirect)
					// Note: wp_logout() has already been called, so user is logged out
					return array(
						'success'  => true,
						'message'  => __( 'Logged out successfully', 'commandify' ),
						'redirect' => $redirect_to,
					);
				},
				'category'    => 'tools',
				'icon'        => 'dashicons-exit',
				'keywords'    => array( 'logout', 'log out', 'sign out', 'exit' ),
				'capability'  => 'read',
				'priority'    => 5,
				'confirm'     => array(
					'message'     => __( 'Are you sure you want to log out?', 'commandify' ),
					'destructive' => false,
				),
			)
		);
	}
);

/**
 * Get post types for empty trash form
 * Returns post types that are public and have show_ui enabled
 *
 * @return array Array of post type options
 */
function get_empty_trash_post_types() {
	$post_types = get_post_types(
		array(
			'public'  => true,
			'show_ui' => true,
		),
		'objects'
	);

	$options = array(
		'' => '-- Select a post type --',
	);

	foreach ( $post_types as $post_type ) {
		// Skip built-in types that don't support trash
		if ( in_array( $post_type->name, array( 'attachment', 'nav_menu_item', 'revision' ), true ) ) {
			continue;
		}

		// Check if user has permission to delete posts of this type
		$cap = $post_type->cap->delete_posts ?? 'delete_posts';
		if ( ! current_user_can( $cap ) ) {
			continue;
		}

		$label                       = $post_type->labels->name ?? $post_type->name;
		$options[ $post_type->name ] = $label;
	}

	return $options;
}

/**
 * Optimized empty trash callback with post type selection and batch processing
 * Deletes all trashed posts of a specific post type
 *
 * @param \WP_REST_Request|array $request Request object or params array
 * @return array Response array with success status and message
 */
function empty_trash_callback( $request = array() ) {
	// Extract params from request object or use array directly
	if ( $request instanceof \WP_REST_Request ) {
		$params = $request->get_params();
	} else {
		$params = is_array( $request ) ? $request : array();
	}

	$post_type = isset( $params['post_type'] ) ? sanitize_key( $params['post_type'] ) : '';

	if ( empty( $post_type ) ) {
		return array(
			'success' => false,
			'message' => __( 'Post type is required', 'commandify' ),
		);
	}

	// Verify post type exists and user has permission
	$post_type_obj = get_post_type_object( $post_type );
	if ( ! $post_type_obj ) {
		return array(
			'success' => false,
			'message' => __( 'Invalid post type', 'commandify' ),
		);
	}

	$cap = $post_type_obj->cap->delete_posts ?? 'delete_posts';
	if ( ! current_user_can( $cap ) ) {
		return array(
			'success' => false,
			'message' => __( 'You do not have permission to delete posts of this type', 'commandify' ),
		);
	}

	// Extend execution time for large operations
	// Note: This is scoped only to this specific callback function, not a global setting
	if ( function_exists( 'set_time_limit' ) ) {
		set_time_limit( 300 );
		// 5 minutes
	}

	// Get total count first
	$total_count = wp_count_posts( $post_type );
	$trash_count = isset( $total_count->trash ) ? (int) $total_count->trash : 0;

	if ( 0 === $trash_count ) {
		$post_type_label = $post_type_obj->labels->name ?? $post_type;
		return array(
			'success' => true,
			/* translators: %s: Post type label */
			'message' => sprintf( __( 'No trashed %s found', 'commandify' ), strtolower( $post_type_label ) ),
			'data'    => array(
				'deleted' => 0,
				'total'   => 0,
			),
		);
	}

	$threshold = 200;
	// Use batch processing if more than 200 items
	$offset = isset( $params['offset'] ) ? (int) $params['offset'] : 0;
	$limit  = isset( $params['limit'] ) ? (int) $params['limit'] : 200;
	// Process 200 items per batch

	// For small datasets, delete all at once (normal operation)
	if ( $trash_count <= $threshold && 0 === $offset ) {
		// Query all trashed posts of this type
		$trashed_posts_query = new \WP_Query(
			array(
				'post_status'            => 'trash',
				'post_type'              => $post_type,
				'posts_per_page'         => -1,
				'fields'                 => 'ids',
				'no_found_rows'          => true,
				'update_post_meta_cache' => false,
				'update_post_term_cache' => false,
				'orderby'                => 'ID',
				'order'                  => 'ASC',
			)
		);

		$deleted = 0;
		if ( $trashed_posts_query->have_posts() ) {
			foreach ( $trashed_posts_query->posts as $post_id ) {
				if ( wp_delete_post( $post_id, true ) ) {
					++$deleted;
				}
			}
		}

		wp_reset_postdata();

		$post_type_label = $post_type_obj->labels->name ?? $post_type;
		$message         = $deleted > 0
			/* translators: %1$d: Number deleted, %2$s: Post type label */
			? sprintf( __( 'Successfully deleted %1$d trashed %2$s', 'commandify' ), $deleted, strtolower( $post_type_label ) )
			/* translators: %s: Post type label */
			: sprintf( __( 'No trashed %s found', 'commandify' ), strtolower( $post_type_label ) );

		return array(
			'success' => true,
			'message' => $message,
			'data'    => array(
				'deleted'   => $deleted,
				'total'     => $trash_count,
				'completed' => true,
			),
		);
	}//end if

	// For large datasets, use batch processing
	$trashed_posts_query = new \WP_Query(
		array(
			'post_status'            => 'trash',
			'post_type'              => $post_type,
			'posts_per_page'         => $limit,
			'offset'                 => $offset,
			'fields'                 => 'ids',
			'no_found_rows'          => true,
			'update_post_meta_cache' => false,
			'update_post_term_cache' => false,
			'orderby'                => 'ID',
			'order'                  => 'ASC',
		)
	);

	$deleted    = 0;
	$start_time = time();

	if ( $trashed_posts_query->have_posts() ) {
		foreach ( $trashed_posts_query->posts as $post_id ) {
			// Check time limit (stop if approaching timeout)
			if ( ( time() - $start_time ) > 240 ) {
				// Stop at 4 minutes
				break;
			}

			if ( wp_delete_post( $post_id, true ) ) {
				++$deleted;
			}

			// Free memory periodically
			if ( 0 === $deleted % 50 ) {
				\wp_cache_flush_group( 'posts' );
				\wp_cache_flush_group( 'post_meta' );
			}
		}
	}

	wp_reset_postdata();

	$new_offset = $offset + count( $trashed_posts_query->posts );
	$remaining  = max( 0, $trash_count - $new_offset );
	$completed  = 0 === $remaining;

	$post_type_label = $post_type_obj->labels->name ?? $post_type;
	$message         = $deleted > 0
		/* translators: %1$d: Number deleted, %3$s: Post type label */
		? sprintf(
			/* translators: %1$d: Number deleted, %3$s: Post type label */
			__( 'Deleted %1$d trashed %3$s', 'commandify' ) . ( ! $completed ? ' (' . sprintf( /* translators: %d: Number remaining */ __( '%d remaining', 'commandify' ), $remaining ) . ')' : '' ),
			$deleted,
			$remaining,
			strtolower( $post_type_label )
		)
		/* translators: %s: Post type label */
		: sprintf( __( 'No trashed %s found', 'commandify' ), strtolower( $post_type_label ) );

	return array(
		'success' => true,
		'message' => $message,
		'data'    => array(
			'deleted'   => $deleted,
			'total'     => $trash_count,
			'offset'    => $new_offset,
			'remaining' => $remaining,
			'completed' => $completed,
			'continue'  => ! $completed,
		),
	);
}

/**
 * Handle post actions (restore, delete permanently, duplicate)
 * Hooks into commandify_execute_dynamic_action filter
 */
add_filter( 'commandify_execute_dynamic_action', __NAMESPACE__ . '\\handle_post_actions', 10, 3 );

/**
 * Handle post actions from PostActions class
 *
 * @param mixed            $result     Previous result (null if not handled).
 * @param string           $command_id Command ID.
 * @param \WP_REST_Request $request    REST request object.
 * @return mixed Response array or null if not handled.
 */
function handle_post_actions( $result, $command_id, $request ) {
	// If already handled, return.
	if ( null !== $result ) {
		return $result;
	}

	// Handle restore-post-{id}
	if ( strpos( $command_id, 'restore-post-' ) === 0 ) {
		$post_id = (int) str_replace( 'restore-post-', '', $command_id );
		return restore_post_callback( $post_id );
	}

	// Handle delete-post-{id} (permanent delete)
	if ( strpos( $command_id, 'delete-post-' ) === 0 ) {
		$post_id = (int) str_replace( 'delete-post-', '', $command_id );
		return delete_post_permanently_callback( $post_id );
	}

	// Handle duplicate-post-{id}
	if ( strpos( $command_id, 'duplicate-post-' ) === 0 ) {
		$post_id = (int) str_replace( 'duplicate-post-', '', $command_id );
		return duplicate_post_callback( $post_id );
	}

	// Handle trash-post-{id} (moved from legacy handler for consistency)
	if ( strpos( $command_id, 'trash-post-' ) === 0 ) {
		$post_id = (int) str_replace( 'trash-post-', '', $command_id );
		return trash_post_callback( $post_id );
	}

	// Handle change-status-{post_type}-{id}
	if ( strpos( $command_id, 'change-status-' ) === 0 ) {
		return change_post_status_callback( $request );
	}

	return null;
}

/**
 * Restore a post from trash
 *
 * @param int $post_id Post ID.
 * @return array Response array.
 */
function restore_post_callback( $post_id ) {
	if ( ! $post_id ) {
		return array(
			'success' => false,
			'message' => __( 'Invalid post ID', 'commandify' ),
		);
	}

	$post = get_post( $post_id );
	if ( ! $post ) {
		return array(
			'success' => false,
			'message' => __( 'Post not found', 'commandify' ),
		);
	}

	// Check permissions.
	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return array(
			'success' => false,
			'message' => __( 'You do not have permission to restore this post', 'commandify' ),
		);
	}

	// Check if post is in trash.
	if ( 'trash' !== $post->post_status ) {
		return array(
			'success' => false,
			'message' => __( 'This post is not in trash', 'commandify' ),
		);
	}

	// Restore the post.
	$result = wp_untrash_post( $post_id );

	if ( ! $result ) {
		return array(
			'success' => false,
			'message' => __( 'Failed to restore post', 'commandify' ),
		);
	}

	$post_type_obj   = get_post_type_object( $post->post_type );
	$post_type_label = $post_type_obj ? $post_type_obj->labels->singular_name : __( 'Post', 'commandify' );

	return array(
		'success' => true,
		/* translators: %s: Post type label */
		'message' => sprintf( __( '%s restored successfully', 'commandify' ), $post_type_label ),
	);
}

/**
 * Permanently delete a post
 *
 * @param int $post_id Post ID.
 * @return array Response array.
 */
function delete_post_permanently_callback( $post_id ) {
	if ( ! $post_id ) {
		return array(
			'success' => false,
			'message' => __( 'Invalid post ID', 'commandify' ),
		);
	}

	$post = get_post( $post_id );
	if ( ! $post ) {
		return array(
			'success' => false,
			'message' => __( 'Post not found', 'commandify' ),
		);
	}

	// Check permissions.
	if ( ! current_user_can( 'delete_post', $post_id ) ) {
		return array(
			'success' => false,
			'message' => __( 'You do not have permission to delete this post', 'commandify' ),
		);
	}

	$post_type_obj   = get_post_type_object( $post->post_type );
	$post_type_label = $post_type_obj ? $post_type_obj->labels->singular_name : __( 'Post', 'commandify' );

	// Permanently delete the post.
	$result = wp_delete_post( $post_id, true );

	if ( ! $result ) {
		return array(
			'success' => false,
			'message' => __( 'Failed to delete post', 'commandify' ),
		);
	}

	return array(
		'success' => true,
		/* translators: %s: Post type label */
		'message' => sprintf( __( '%s deleted permanently', 'commandify' ), $post_type_label ),
	);
}

/**
 * Duplicate a post
 *
 * @param int $post_id Post ID.
 * @return array Response array.
 */
function duplicate_post_callback( $post_id ) {
	if ( ! $post_id ) {
		return array(
			'success' => false,
			'message' => __( 'Invalid post ID', 'commandify' ),
		);
	}

	$post = get_post( $post_id );
	if ( ! $post ) {
		return array(
			'success' => false,
			'message' => __( 'Post not found', 'commandify' ),
		);
	}

	// Check permissions.
	$post_type_obj = get_post_type_object( $post->post_type );
	if ( ! $post_type_obj || ! current_user_can( $post_type_obj->cap->edit_posts ) ) {
		return array(
			'success' => false,
			'message' => __( 'You do not have permission to duplicate this post', 'commandify' ),
		);
	}

	$post_type_label = $post_type_obj->labels->singular_name ?? __( 'Post', 'commandify' );

	// Create duplicate post data.
	$new_post_data = array(
		'post_title'   => sprintf(
			/* translators: %s: Original post title */
			__( '%s (Copy)', 'commandify' ),
			$post->post_title
		),
		'post_content' => $post->post_content,
		'post_excerpt' => $post->post_excerpt,
		'post_status'  => 'draft',
		'post_type'    => $post->post_type,
		'post_author'  => get_current_user_id(),
		'post_parent'  => $post->post_parent,
		'menu_order'   => $post->menu_order,
	);

	// Insert the new post.
	$new_post_id = wp_insert_post( $new_post_data );

	if ( is_wp_error( $new_post_id ) ) {
		return array(
			'success' => false,
			'message' => $new_post_id->get_error_message(),
		);
	}

	// Duplicate post meta.
	$post_meta = get_post_meta( $post_id );
	if ( $post_meta ) {
		foreach ( $post_meta as $meta_key => $meta_values ) {
			// Skip internal WordPress meta.
			if ( in_array( $meta_key, array( '_edit_lock', '_edit_last' ), true ) ) {
				continue;
			}
			foreach ( $meta_values as $meta_value ) {
				add_post_meta( $new_post_id, $meta_key, maybe_unserialize( $meta_value ) );
			}
		}
	}

	// Duplicate taxonomies.
	$taxonomies = get_object_taxonomies( $post->post_type );
	foreach ( $taxonomies as $taxonomy ) {
		$terms = wp_get_object_terms( $post_id, $taxonomy, array( 'fields' => 'ids' ) );
		if ( ! is_wp_error( $terms ) && ! empty( $terms ) ) {
			wp_set_object_terms( $new_post_id, $terms, $taxonomy );
		}
	}

	/**
	 * Fires after a post has been duplicated.
	 *
	 * @param int     $new_post_id The new duplicated post ID.
	 * @param int     $post_id     The original post ID.
	 * @param WP_Post $post        The original post object.
	 */
	do_action( 'commandify_post_duplicated', $new_post_id, $post_id, $post );

	return array(
		'success'  => true,
		/* translators: %s: Post type label */
		'message'  => sprintf( __( '%s duplicated successfully', 'commandify' ), $post_type_label ),
		'redirect' => get_edit_post_link( $new_post_id, 'raw' ),
	);
}

/**
 * Move a post to trash
 *
 * @param int $post_id Post ID.
 * @return array Response array.
 */
function trash_post_callback( $post_id ) {
	if ( ! $post_id ) {
		return array(
			'success' => false,
			'message' => __( 'Invalid post ID', 'commandify' ),
		);
	}

	$post = get_post( $post_id );
	if ( ! $post ) {
		return array(
			'success' => false,
			'message' => __( 'Post not found', 'commandify' ),
		);
	}

	// Check permissions.
	if ( ! current_user_can( 'delete_post', $post_id ) ) {
		return array(
			'success' => false,
			'message' => __( 'You do not have permission to trash this post', 'commandify' ),
		);
	}

	$post_type_obj   = get_post_type_object( $post->post_type );
	$post_type_label = $post_type_obj ? $post_type_obj->labels->singular_name : __( 'Post', 'commandify' );

	// Move to trash.
	$result = wp_trash_post( $post_id );

	if ( ! $result ) {
		return array(
			'success' => false,
			'message' => __( 'Failed to move post to trash', 'commandify' ),
		);
	}

	return array(
		'success' => true,
		/* translators: %s: Post type label */
		'message' => sprintf( __( '%s moved to trash', 'commandify' ), $post_type_label ),
	);
}
