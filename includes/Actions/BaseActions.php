<?php
/**
 * Base Actions Abstract Class
 *
 * Abstract base class for action generators
 * Provides common methods and utilities for PostActions and UserActions
 *
 * @package Commandify\Actions
 * @since 1.0.0
 */

namespace WpRigel\Commandify\Actions;

defined( 'ABSPATH' ) || exit;

/**
 * Base Actions Abstract Class
 */
abstract class BaseActions {

	/**
	 * Get editable roles for current user
	 *
	 * @return array Array of role slug => role name
	 */
	protected function get_editable_roles() {
		$roles    = array();
		$wp_roles = wp_roles();

		if ( ! $wp_roles ) {
			return $roles;
		}

		if ( ! function_exists( 'get_editable_roles' ) ) {
			require_once ABSPATH . 'wp-admin/includes/user.php';
		}
		foreach ( get_editable_roles() as $role => $details ) {
			$name           = $details['name'];
			$roles[ $role ] = translate_user_role( $name );
		}

		return $roles;
	}

	/**
	 * Check if a post is publicly viewable
	 *
	 * @param \WP_Post $post Post object
	 * @return bool True if post is publicly viewable
	 */
	protected function is_post_publicly_viewable( $post ) {
		if ( ! $post ) {
			return false;
		}

		$post_type_obj = get_post_type_object( $post->post_type );
		if ( ! $post_type_obj ) {
			return false;
		}

		return $post_type_obj->public && get_permalink( $post->ID );
	}

	/**
	 * Sanitize action array
	 *
	 * @param array $action Action array
	 * @return array|null Sanitized action array or null if invalid
	 */
	protected function sanitize_action( $action ) {
		if ( ! is_array( $action ) || empty( $action['id'] ) ) {
			return null;
		}

		$sanitized = array(
			'id'    => sanitize_key( $action['id'] ),
			'title' => sanitize_text_field( $action['title'] ?? '' ),
			'type'  => sanitize_key( $action['type'] ?? 'navigation' ),
			'icon'  => sanitize_text_field( $action['icon'] ?? 'dashicons-admin-generic' ),
		);

		// Add optional fields
		foreach ( array( 'params', 'confirm', 'instant', 'has_dynamic_callback', 'loading_message', 'metadata', 'setting_id', 'value' ) as $field ) {
			if ( array_key_exists( $field, $action ) ) {
				$sanitized[ $field ] = $action[ $field ];
			}
		}

		if ( isset( $action['callback'] ) ) {
			if ( is_string( $action['callback'] ) ) {
				$sanitized['callback'] = esc_url_raw( $action['callback'] );
			}
		}

		if ( isset( $action['target'] ) ) {
			$sanitized['target'] = sanitize_key( $action['target'] );
		}

		if ( isset( $action['form'] ) ) {
			$sanitized['form'] = $action['form'];
		}

		if ( isset( $action['description'] ) ) {
			$sanitized['description'] = sanitize_text_field( $action['description'] );
		}

		return $sanitized;
	}

	/**
	 * Sanitize multiple actions
	 *
	 * @param array $actions Array of action arrays
	 * @return array Array of sanitized actions
	 */
	protected function sanitize_actions( $actions ) {
		$sanitized_actions = array();
		foreach ( $actions as $action ) {
			$sanitized = $this->sanitize_action( $action );
			if ( $sanitized ) {
				$sanitized_actions[] = $sanitized;
			}
		}
		return $sanitized_actions;
	}
}
