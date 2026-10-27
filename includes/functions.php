<?php
namespace WpRigel\Commandify;

defined( 'ABSPATH' ) || exit;

/**
 * Check the command's declared capabilities and disabled state.
 *
 * @param array $command Command definition.
 * @return bool
 */
function commandify_can_execute_command( $command ) {
	if ( ! empty( $command['disabled'] ) ) {
		return false;
	}
	foreach ( (array) ( $command['capability'] ?? 'read' ) as $capability ) {
		if ( is_string( $capability ) && current_user_can( $capability ) ) {
			return true;
		}
	}
	return false;
}


/**
 * Register a command
 */
function commandify_register_command( $command ) {
	$result = Registry::get_instance()->register_command( $command );
	return $result;
}

/**
 * Get registry instance
 */
function commandify() {
	return Registry::get_instance();
}

/**
 * Check if commandify is enabled for current user
 * Works on both admin and frontend for administrators only
 */
function commandify_is_enabled() {
	// Only allow for administrators and super admins (both admin and frontend)
	// This ensures command palette is available on frontend for admins while browsing the site
	if ( ! current_user_can( 'manage_options' ) ) {
		return false;
	}

	// Get settings
	$settings = Settings::get_instance()->get_settings();

	// Check if on frontend
	if ( ! is_admin() ) {
		// Frontend: Check if frontend is enabled in settings
		if ( ! isset( $settings['enable_frontend'] ) || ! $settings['enable_frontend'] ) {
			return false;
		}
	}

	// Check if command palette is enabled in settings (for admin)
	if ( ! isset( $settings['enable_palette'] ) || ! $settings['enable_palette'] ) {
		return false;
	}

	return true;
}

/**
 * Check if Pro version is active
 *
 * @return bool True if pro features are available
 */
function commandify_is_pro() {
	return defined( 'COMMANDIFY_PRO_ACTIVE' ) && COMMANDIFY_PRO_ACTIVE
		&& apply_filters( 'commandify_pro_is_active', true );
}

/**
 * Check if specific pro feature is available
 *
 * @param string $feature Feature name
 * @return bool True if feature is available
 */
function commandify_has_pro_feature( $feature ) {
	if ( ! commandify_is_pro() ) {
		return false;
	}

	$available_features = array(
		'smart_default_view',
		// More features will be added here as we build them.
	);

	return in_array( $feature, $available_features, true );
}

/**
 * Validate and sanitize a plugin/theme slug to prevent directory traversal
 *
 * @param string $slug The slug to validate.
 * @return string|false Sanitized slug or false if invalid.
 */
function commandify_validate_slug( $slug ) {
	// Only allow alphanumeric, dash, underscore.
	if ( ! preg_match( '/^[a-z0-9\-_]+$/i', $slug ) ) {
		return false;
	}
	return sanitize_key( $slug );
}

/**
 * Get the plugins directory path
 * Uses plugin_dir_path() instead of hardcoded WP_PLUGIN_DIR constant
 *
 * @return string Plugins directory path
 */
function commandify_get_plugins_dir() {
	static $plugins_dir = null;

	if ( null === $plugins_dir ) {
		// Get plugins directory by going up one level from plugin directory
		$plugin_dir  = plugin_dir_path( COMMANDIFY_FILE );
		$plugins_dir = dirname( $plugin_dir );
	}

	return $plugins_dir;
}

/**
 * Get available post statuses for change status command
 * Returns statuses that can be changed to from the current status
 *
 * @param string $post_type Post type name.
 * @param string $current_status Current post status.
 * @return array Array of available statuses (key => label).
 */
function get_available_post_statuses_for_command( $post_type, $current_status ) {
	$statuses = array(
		'publish' => __( 'Published', 'commandify' ),
		'draft'   => __( 'Draft', 'commandify' ),
		'pending' => __( 'Pending Review', 'commandify' ),
		'private' => __( 'Private', 'commandify' ),
	);

	// Remove current status from options (can't change to same status).
	if ( isset( $statuses[ $current_status ] ) ) {
		unset( $statuses[ $current_status ] );
	}

	// Don't show publish/private for trash posts.
	if ( 'trash' === $current_status ) {
		return array();
	}

	return $statuses;
}

/**
 * Change post status callback
 * Handles the form submission for changing post status
 *
 * @param \WP_REST_Request|array $request Request object or params array.
 * @return array Response array with success status and message.
 */
function change_post_status_callback( $request = array() ) {
	// Extract params from request object or use array directly.
	if ( $request instanceof \WP_REST_Request ) {
		$params = $request->get_params();
	} else {
		$params = is_array( $request ) ? $request : array();
	}

	// Extract post ID and new status from command_id (format: change-status-{post_type}-{id}).
	$command_id = isset( $params['command_id'] ) ? $params['command_id'] : '';
	preg_match( '/^change\-status\-([a-z_\-]+)\-(\d+)$/', $command_id, $matches );

	if ( empty( $matches ) || count( $matches ) < 3 ) {
		return array(
			'success' => false,
			'message' => __( 'Invalid command format', 'commandify' ),
		);
	}

	$post_type  = $matches[1];
	$post_id    = intval( $matches[2] );
	$new_status = isset( $params['new_status'] ) ? sanitize_text_field( $params['new_status'] ) : '';

	if ( empty( $new_status ) ) {
		return array(
			'success' => false,
			'message' => __( 'New status is required', 'commandify' ),
		);
	}

	// Get the post.
	$post = get_post( $post_id );
	if ( ! $post || $post->post_type !== $post_type ) {
		return array(
			'success' => false,
			'message' => __( 'Post not found', 'commandify' ),
		);
	}

	// Check permissions.
	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return array(
			'success' => false,
			'message' => __( 'You do not have permission to edit this post', 'commandify' ),
		);
	}

	// Validate new status.
	$post_type_object = get_post_type_object( $post_type );
	if ( in_array( $new_status, array( 'publish', 'private' ), true ) &&
		( ! $post_type_object || ! current_user_can( $post_type_object->cap->publish_posts ) ) ) {
		return new \WP_Error( 'insufficient_permissions', __( 'You cannot publish this post.', 'commandify' ), array( 'status' => 403 ) );
	}

	$valid_statuses = array( 'publish', 'draft', 'pending', 'private' );
	if ( ! in_array( $new_status, $valid_statuses, true ) ) {
		return array(
			'success' => false,
			'message' => __( 'Invalid status', 'commandify' ),
		);
	}

	// Update post status.
	$result = wp_update_post(
		array(
			'ID'          => $post_id,
			'post_status' => $new_status,
		),
		true
	);

	if ( is_wp_error( $result ) ) {
		return array(
			'success' => false,
			'message' => $result->get_error_message(),
		);
	}

	// Get status label.
	$status_labels = array(
		'publish' => __( 'Published', 'commandify' ),
		'draft'   => __( 'Draft', 'commandify' ),
		'pending' => __( 'Pending Review', 'commandify' ),
		'private' => __( 'Private', 'commandify' ),
	);

	return array(
		'success' => true,
		/* translators: %s: New status label */
		'message' => sprintf( __( 'Status changed to %s', 'commandify' ), $status_labels[ $new_status ] ),
	);
}

/**
 * Get plugin file path by slug
 *
 * @param string $slug Plugin slug
 * @return string|false Plugin file path or false if not found
 */
function commandify_get_plugin_file( $slug ) {
	if ( ! function_exists( 'get_plugins' ) ) {
		require_once ABSPATH . 'wp-admin/includes/plugin.php';
	}

	$plugins = get_plugins();

	foreach ( $plugins as $plugin_file => $plugin_data ) {
		if ( strpos( $plugin_file, $slug . '/' ) === 0 || $plugin_file === $slug . '.php' ) {
			return $plugin_file;
		}
	}

	// Check if slug.php exists directly
	$plugins_dir = commandify_get_plugins_dir();
	if ( $plugins_dir && file_exists( $plugins_dir . '/' . $slug . '.php' ) ) {
		return $slug . '.php';
	}

	// Check if slug/slug.php exists
	if ( $plugins_dir && file_exists( $plugins_dir . '/' . $slug . '/' . $slug . '.php' ) ) {
		return $slug . '/' . $slug . '.php';
	}

	return false;
}
