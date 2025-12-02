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

	// Add "Edit with Elementor" action to search results
	add_filter( 'commandify_search_post_actions', __NAMESPACE__ . '\add_elementor_edit_action', 5, 3 );
	add_filter( 'commandify_search_page_actions', __NAMESPACE__ . '\add_elementor_edit_action', 5, 3 );

	// Register Elementor commands
	add_action( 'commandify_register_commands', __NAMESPACE__ . '\register_elementor_commands', 15 );
}

/**
 * Add "Edit with Elementor" action to post/page search results
 *
 * @param array   $actions       Existing actions array.
 * @param WP_Post $post          Post object.
 * @param string  $post_type_name Post type name.
 * @return array Modified actions array
 */
function add_elementor_edit_action( $actions, $post, $post_type_name ) {
	// Check if Elementor supports this post type
	$elementor_supported_types = get_post_types_by_support( 'elementor' );

	// Also check Elementor's CPT support setting
	if ( is_elementor_active() ) {
		$elementor_cpt_support = get_option( 'elementor_cpt_support', array( 'page', 'post' ) );
		$elementor_supported_types = array_merge( $elementor_supported_types, $elementor_cpt_support );
	}

	// If this post type is not supported by Elementor, skip
	if ( ! in_array( $post_type_name, $elementor_supported_types, true ) ) {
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
		// Insert after first action (Edit) - position 1
		array_splice( $actions, 1, 0, array( $elementor_action ) );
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

	// 1. Elementor Templates - Main library access
	\WpRigel\Commandify\commandify_register_command(
		array(
			'id'          => 'elementor-templates',
			'title'       => __( 'Elementor Templates', 'commandify' ),
			'description' => __( 'Manage Elementor template library', 'commandify' ),
			'type'        => 'navigation',
			'callback'    => admin_url( 'edit.php?post_type=elementor_library' ),
			'category'    => 'elementor',
			'icon'        => 'eicon-folder',
			'keywords'    => array( 'elementor', 'templates', 'library' ),
			'capability'  => 'edit_posts',
			'priority'    => 35,
		)
	);

	// 3. Elementor Advanced Settings
	\WpRigel\Commandify\commandify_register_command(
		array(
			'id'          => 'elementor-advanced-settings',
			'title'       => __( 'Elementor Advanced Settings', 'commandify' ),
			'description' => __( 'Configure advanced Elementor options', 'commandify' ),
			'type'        => 'navigation',
			'callback'    => $settings_base_url . '#tab-advanced',
			'category'    => 'elementor',
			'icon'        => 'eicon-settings',
			'keywords'    => array( 'elementor', 'advanced', 'settings' ),
			'capability'  => 'manage_options',
			'priority'    => 28,
		)
	);

	// Add tab-integrations and tab-performance commands.
	\WpRigel\Commandify\commandify_register_command(
		array(
			'id'          => 'elementor-integrations',
			'title'       => __( 'Elementor Integrations', 'commandify' ),
			'description' => __( 'Configure Elementor integrations', 'commandify' ),
			'type'        => 'navigation',
			'callback'    => $settings_base_url . '#tab-integrations',
			'category'    => 'elementor',
			'icon'        => 'eicon-settings',
			'keywords'    => array( 'elementor', 'integrations', 'configure', 'options' ),
			'capability'  => 'manage_options',
			'priority'    => 29,
		)
	);
	\WpRigel\Commandify\commandify_register_command(
		array(
			'id'          => 'elementor-performance',
			'title'       => __( 'Elementor Performance', 'commandify' ),
			'description' => __( 'Configure Elementor performance settings', 'commandify' ),
			'type'        => 'navigation',
			'callback'    => $settings_base_url . '#tab-performance',
			'category'    => 'elementor',
			'icon'        => 'eicon-settings',
			'keywords'    => array( 'elementor', 'performance', 'configure', 'options' ),
			'capability'  => 'manage_options',
			'priority'    => 30,
		)
	);

	// 4. Elementor Experiments
	\WpRigel\Commandify\commandify_register_command(
		array(
			'id'          => 'elementor-experiments',
			'title'       => __( 'Elementor Experiments', 'commandify' ),
			'description' => __( 'Enable or disable experimental features', 'commandify' ),
			'type'        => 'navigation',
			'callback'    => $settings_base_url . '#tab-experiments',
			'category'    => 'elementor',
			'icon'        => 'eicon-settings',
			'keywords'    => array( 'elementor', 'experiments', 'beta', 'features' ),
			'capability'  => 'manage_options',
			'priority'    => 26,
		)
	);
}

// Initialize the integration on WordPress init hook
// This ensures Elementor is loaded before we check for it
add_action( 'init', __NAMESPACE__ . '\init', 20 );

