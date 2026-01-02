<?php
/**
 * User Actions Generator
 *
 * Generates standard actions for users (edit, change role, update password, etc.)
 * Can be extended via filters for role-specific actions
 *
 * @package Commandify\Actions
 * @since 1.0.0
 */

namespace WpRigel\Commandify\Actions;

defined( 'ABSPATH' ) || exit;

/**
 * User Actions Class
 */
class UserActions extends BaseActions {

	/**
	 * Get actions for a user
	 *
	 * @param \WP_User         $user    User object
	 * @param \WP_REST_Request $request REST request object (optional)
	 * @return array Array of action objects
	 */
	public static function get_actions( $user, $request = null ) {
		$instance = new self();
		return $instance->build_actions( $user, $request );
	}

	/**
	 * Build actions for a user
	 *
	 * @param \WP_User         $user    User object
	 * @param \WP_REST_Request $request REST request object (optional)
	 * @return array Array of action objects
	 */
	protected function build_actions( $user, $request = null ) {
		if ( ! $user || ! is_a( $user, 'WP_User' ) ) {
			return array();
		}

		$user_id = $user->ID;
		$actions = array();

		// Edit Profile action - always available if user can edit users
		if ( current_user_can( 'edit_user', $user_id ) ) {
			$actions[] = array(
				'id'       => 'edit-user-' . $user_id,
				'title'    => __( 'Edit Profile', 'commandify' ),
				'type'     => 'navigation',
				'callback' => get_edit_user_link( $user_id ),
				'icon'     => 'dashicons-edit',
			);
		}

		// Change Role action - only if current user can promote users
		if ( current_user_can( 'promote_users' ) ) {
			$editable_roles = $this->get_editable_roles();
			$current_role   = ! empty( $user->roles ) ? $user->roles[0] : '';

			$actions[] = array(
				'id'    => 'change-user-role-' . $user_id,
				'title' => __( 'Change Role', 'commandify' ),
				'type'  => 'action',
				'icon'  => 'dashicons-admin-users',
				'form'  => array(
					'title'       => __( 'Change User Role', 'commandify' ),
					'description' => sprintf( /* translators: %s: User display name */ __( 'Change role for: %s', 'commandify' ), $user->display_name ),
					'fields'      => array(
						array(
							'name'     => 'role',
							'label'    => __( 'Role', 'commandify' ),
							'type'     => 'select',
							'required' => true,
							'value'    => $current_role,
							'options'  => $editable_roles,
						),
					),
					'submit_text' => __( 'Update Role', 'commandify' ),
				),
			);
		}//end if

		// Update Password action - only if current user can edit this user
		if ( current_user_can( 'edit_user', $user_id ) ) {
			$actions[] = array(
				'id'    => 'update-user-password-' . $user_id,
				'title' => __( 'Update Password', 'commandify' ),
				'type'  => 'action',
				'icon'  => 'dashicons-lock',
				'form'  => array(
					'title'       => __( 'Update User Password', 'commandify' ),
					'description' => sprintf( /* translators: %s: User display name */ __( 'Set new password for: %s', 'commandify' ), $user->display_name ),
					'fields'      => array(
						array(
							'name'        => 'password',
							'label'       => __( 'New Password', 'commandify' ),
							'type'        => 'password',
							'required'    => true,
							'placeholder' => __( 'Enter new password', 'commandify' ),
						),
						array(
							'name'  => 'send_notification',
							'label' => __( 'Send password notification email', 'commandify' ),
							'type'  => 'checkbox',
							'value' => false,
						),
					),
					'submit_text' => __( 'Update Password', 'commandify' ),
				),
			);
		}//end if

		// View Posts action - show if user has any posts
		$post_count = count_user_posts( $user_id );
		if ( $post_count > 0 ) {
			$actions[] = array(
				'id'       => 'view-user-posts-' . $user_id,
				'title'    => __( 'View Posts', 'commandify' ),
				'type'     => 'navigation',
				'callback' => admin_url( 'edit.php?author=' . $user_id ),
				'icon'     => 'dashicons-admin-post',
			);
		}

		// Send Email action - always available
		if ( ! empty( $user->user_email ) ) {
			$actions[] = array(
				'id'       => 'email-user-' . $user_id,
				'title'    => __( 'Send Email', 'commandify' ),
				'type'     => 'navigation',
				'callback' => 'mailto:' . $user->user_email,
				'icon'     => 'dashicons-email',
			);
		}

		/**
		 * Filter user actions
		 *
		 * Allows developers to add, remove, or modify actions for users.
		 * Useful for role-specific customizations (e.g., WooCommerce customer actions).
		 *
		 * @param array            $actions Array of action objects
		 * @param \WP_User         $user    User object
		 * @param \WP_REST_Request $request REST request object (may be null)
		 * @return array Modified actions array
		 */
		$actions = apply_filters( 'commandify_user_actions', $actions, $user, $request );

		// Sanitize all actions using parent method
		return $this->sanitize_actions( $actions );
	}
}
