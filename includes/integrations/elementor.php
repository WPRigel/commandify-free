<?php
/**
 * Elementor Integration for Commandify
 *
 * Provides integration with Elementor (free version) to enhance the command palette
 * with Elementor-specific actions and commands.
 *
 * @package Commandify
 * @since 1.0.0
 */

namespace WpRigel\Commandify\Integrations;

defined( 'ABSPATH' ) || exit;

/**
 * Check if Elementor is active and available
 *
 * @return bool True if Elementor is active
 */
function is_elementor_active() {
	return defined( 'ELEMENTOR_VERSION' ) && class_exists( '\Elementor\Plugin' );
}

/**
 * Check if Elementor Pro is active
 *
 * @return bool True if Elementor Pro is active
 */
function is_elementor_pro_active() {
	return defined( 'ELEMENTOR_PRO_VERSION' ) && class_exists( '\ElementorPro\Plugin' );
}

/**
 * Get Elementor settings base URL (accounts for Home Screen experiment)
 *
 * @return string Base URL for Elementor settings
 */
function get_elementor_settings_url() {
	if ( ! is_elementor_active() ) {
		return admin_url( 'admin.php?page=elementor' );
	}

	// Check if Home Screen experiment is active (changes settings URL)
	$is_home_screen_active = \Elementor\Plugin::$instance->experiments->is_feature_active( 'home_screen' );

	return admin_url( $is_home_screen_active ? 'admin.php?page=elementor-settings' : 'admin.php?page=elementor' );
}

/**
 * Initialize Elementor integration
 * Only loads if Elementor is active
 */
function init() {
	// Only initialize if Elementor is active
	if ( ! is_elementor_active() ) {
		return;
	}

	// Add "Edit with Elementor" action to all post types using centralized filter
	// This works for posts, pages, media, and all custom post types
	add_filter( 'commandify_post_actions', __NAMESPACE__ . '\add_elementor_edit_action', 10, 3 );

	// Register Elementor commands
	add_action( 'commandify_register_commands', __NAMESPACE__ . '\register_elementor_commands', 15 );

	// Register frontend contextual "Edit with Elementor" command
	register_frontend_contextual_command();

	// Filter navigation command icons for Elementor
	add_filter( 'commandify_navigation_command_icon', __NAMESPACE__ . '\filter_elementor_navigation_icon', 10, 4 );
}

/**
 * Add "Edit with Elementor" action to all post types
 * Works for posts, pages, media, and all custom post types
 *
 * @param array            $actions Existing actions array
 * @param \WP_Post         $post    Post object
 * @param \WP_REST_Request $request REST request object (optional)
 * @return array Modified actions array
 */
function add_elementor_edit_action( $actions, $post, $request = null ) {
	// Validate post object
	if ( ! $post || ! is_a( $post, 'WP_Post' ) ) {
		return $actions;
	}

	// Check if Elementor supports this post type
	$elementor_supported_types = get_post_types_by_support( 'elementor' );

	// Also check Elementor's CPT support setting
	if ( is_elementor_active() ) {
		$elementor_cpt_support = get_option( 'elementor_cpt_support', array( 'page', 'post' ) );
		$elementor_supported_types = array_merge( $elementor_supported_types, $elementor_cpt_support );
		$elementor_supported_types = array_unique( $elementor_supported_types );
	}

	// If this post type is not supported by Elementor, skip
	if ( ! in_array( $post->post_type, $elementor_supported_types, true ) ) {
		return $actions;
	}

	// Check if user can edit this post
	if ( ! current_user_can( 'edit_post', $post->ID ) ) {
		return $actions;
	}

	// Check if this post is already built with Elementor (to show it first)
	$elementor_mode = get_post_meta( $post->ID, '_elementor_edit_mode', true );
	$is_built_with_elementor = $elementor_mode === 'builder';

	// Add "Edit with Elementor" action for all supported post types
	$elementor_action = array(
		'id'       => 'edit-elementor-' . $post->ID,
		'title'    => __( 'Edit with Elementor', 'commandify' ),
		'type'     => 'navigation',
		'callback' => admin_url( 'post.php?post=' . $post->ID . '&action=elementor' ),
		'icon'     => 'eicon-elementor',
		'target'   => '_self',
	);

	// If already built with Elementor, show it FIRST (prepend)
	// Otherwise, add it after Edit but before other actions
	if ( $is_built_with_elementor ) {
		array_unshift( $actions, $elementor_action );
	} else {
		// Find position of "edit-post" action and insert after it
		$insert_position = 1;
		foreach ( $actions as $index => $action ) {
			if ( isset( $action['id'] ) && strpos( $action['id'], 'edit-post-' ) === 0 ) {
				$insert_position = $index + 1;
				break;
			}
		}
		array_splice( $actions, $insert_position, 0, array( $elementor_action ) );
	}

	return $actions;
}

/**
 * Register Elementor-related commands
 * These are free features available to all Elementor users
 */
function register_elementor_commands() {
	// Get settings base URL
	$settings_base_url = get_elementor_settings_url();

}

/**
 * Register frontend "Edit with Elementor" contextual command
 * Appears on single posts/pages built with Elementor
 */
function register_frontend_contextual_command() {
	// Hook into frontend contextual commands registration.
	add_action(
		'commandify_register_frontend_contextual_commands',
		function ( $post_type, $post_id ) {
			if ( ! $post_id ) {
				return;
			}

			// Check if Elementor supports this post type
			$elementor_supported_types = get_post_types_by_support( 'elementor' );

			// Also check Elementor's CPT support setting
			if ( is_elementor_active() ) {
				$elementor_cpt_support = get_option( 'elementor_cpt_support', array( 'page', 'post' ) );
				$elementor_supported_types = array_merge( $elementor_supported_types, $elementor_cpt_support );
				$elementor_supported_types = array_unique( $elementor_supported_types );
			}

			// If this post type is not supported by Elementor, skip
			if ( ! in_array( $post_type->name, $elementor_supported_types, true ) ) {
				return;
			}

			// Check edit capability.
			if ( ! current_user_can( 'edit_post', $post_id ) ) {
				return;
			}

			$post_type_name = $post_type->name;
			$edit_url       = admin_url( 'post.php?post=' . $post_id . '&action=elementor' );

			\WpRigel\Commandify\commandify_register_command(
				array(
					'id'          => 'edit-with-elementor-' . $post_id,
					'title'       => __( 'Edit with Elementor', 'commandify' ),
					'description' => __( 'Open this page in Elementor builder', 'commandify' ),
					'type'        => 'navigation',
					'category'    => 'content',
					'icon'        => 'eicon-elementor',
					'callback'    => $edit_url,
					'capability'  => 'edit_posts',
					'context'     => array( $post_type_name ),
					'priority'    => 3, // Show near top, after "Edit Post".
				)
			);
		},
		10,
		2
	);
}

/**
 * Filter navigation command icons for Elementor menus
 *
 * Replaces generic dashicon with Elementor icon for Elementor navigation commands.
 *
 * @param string $icon_class The icon class.
 * @param string $command_id The command ID.
 * @param string $menu_slug  The menu slug.
 * @param array  $menu_item  The menu item data.
 * @return string Modified icon class.
 */
function filter_elementor_navigation_icon( $icon_class, $command_id, $menu_slug, $menu_item ) {
	// Check if this is an Elementor navigation command
	if ( strpos( $command_id, 'elementor' ) !== false || strpos( $menu_slug, 'elementor' ) !== false ) {
		// If it's still using generic icon, replace with Elementor icon
		if ( $icon_class === 'dashicons-admin-generic' || strpos( $icon_class, 'dashicons-admin-generic' ) !== false ) {
			return 'eicon-elementor';
		}
	}

	return $icon_class;
}

// Initialize the integration on WordPress init hook
// This ensures Elementor is loaded before we check for it
add_action( 'init', __NAMESPACE__ . '\init', 20 );

