<?php
/**
 * Post Actions Generator
 *
 * Generates standard actions for posts (edit, view, trash, etc.)
 * Can be extended via filters for post-type specific actions
 *
 * @package Commandify\Actions
 * @since 1.0.0
 */

namespace WpRigel\Commandify\Actions;

defined( 'ABSPATH' ) || exit;

/**
 * Post Actions Class
 */
class PostActions extends BaseActions {

	/**
	 * Get actions for a post
	 *
	 * @param \WP_Post         $post    Post object
	 * @param \WP_REST_Request $request REST request object (optional)
	 * @return array Array of action objects
	 */
	public static function get_actions( $post, $request = null ) {
		$instance = new self();
		return $instance->build_actions( $post, $request );
	}

	/**
	 * Build actions for a post
	 *
	 * @param \WP_Post         $post    Post object
	 * @param \WP_REST_Request $request REST request object (optional)
	 * @return array Array of action objects
	 */
	protected function build_actions( $post, $request = null ) {
		if ( ! $post || ! is_a( $post, 'WP_Post' ) ) {
			return array();
		}

		$post_id = $post->ID;
		$actions = array();

		// Edit action - always available if user can edit
		if ( current_user_can( 'edit_post', $post_id ) ) {
			$actions[] = array(
				'id'       => 'edit-post-' . $post_id,
				'title'    => __( 'Edit', 'commandify' ),
				'type'     => 'navigation',
				'callback' => get_edit_post_link( $post_id, 'raw' ),
				'icon'     => 'dashicons-edit',
			);
		}

		// Preview action - available for posts that have preview link
		$preview_url = get_preview_post_link( $post_id );
		if ( $preview_url && current_user_can( 'edit_post', $post_id ) ) {
			$actions[] = array(
				'id'       => 'preview-post-' . $post_id,
				'title'    => __( 'Preview', 'commandify' ),
				'type'     => 'navigation',
				'callback' => $preview_url,
				'icon'     => 'dashicons-visibility',
				'target'   => '_blank',
			);
		}

		// View action - only if post is publicly viewable
		if ( $this->is_post_publicly_viewable( $post ) ) {
			$actions[] = array(
				'id'       => 'view-post-' . $post_id,
				'title'    => __( 'View', 'commandify' ),
				'type'     => 'navigation',
				'callback' => get_permalink( $post_id ),
				'icon'     => 'dashicons-external',
				'target'   => '_blank',
			);
		}

		// Change Status action - if user can edit and there are available statuses
		if ( current_user_can( 'edit_post', $post_id ) && 'trash' !== $post->post_status ) {
			$available_statuses = \WpRigel\Commandify\get_available_post_statuses_for_command( $post->post_type, $post->post_status );
			if ( ! empty( $available_statuses ) ) {
				// Get all statuses including current one for the form dropdown
				$all_statuses = array(
					'publish' => __( 'Published', 'commandify' ),
					'draft'   => __( 'Draft', 'commandify' ),
					'pending' => __( 'Pending Review', 'commandify' ),
					'private' => __( 'Private', 'commandify' ),
				);

				$actions[] = array(
					'id'              => 'change-status-' . $post->post_type . '-' . $post_id,
					'title'           => __( 'Change Status', 'commandify' ),
					'type'            => 'action',
					'icon'            => 'dashicons-update',
					'loading_message' => __( 'Changing status...', 'commandify' ),
					'form'            => array(
						'title'       => __( 'Change Post Status', 'commandify' ),
						'description' => __( 'Select a new status for this post.', 'commandify' ),
						'fields'      => array(
							array(
								'name'     => 'new_status',
								'label'    => __( 'New Status', 'commandify' ),
								'type'     => 'select',
								'required' => true,
								'options'  => $all_statuses,
								'value'    => $post->post_status,
							),
						),
						'submit_text' => __( 'Change Status', 'commandify' ),
					),
				);
			}//end if
		}//end if

		// Trash action - only if user can delete and post is not already trashed
		if ( current_user_can( 'delete_post', $post_id ) && 'trash' !== $post->post_status ) {
			$post_type_obj   = get_post_type_object( $post->post_type );
			$post_type_label = $post_type_obj ? $post_type_obj->labels->singular_name : __( 'Post', 'commandify' );

			$actions[] = array(
				'id'    => 'trash-post-' . $post_id,
				'title' => sprintf( /* translators: %s: Post type label */ __( 'Move %s to Trash', 'commandify' ), $post_type_label ),
				'type'  => 'action',
				'icon'  => 'dashicons-trash',
				'form'  => array(
					'title'       => sprintf( /* translators: %s: Post type label */ __( 'Move %s to Trash', 'commandify' ), $post_type_label ),
					'description' => sprintf( /* translators: %s: Post title */ __( 'Are you sure you want to move "%s" to trash?', 'commandify' ), $post->post_title ?: __( '(No title)', 'commandify' ) ),
					'fields'      => array(),
					'submit_text' => __( 'Move to Trash', 'commandify' ),
				),
			);
		}

		// Restore action - only if post is trashed and user can edit
		if ( 'trash' === $post->post_status && current_user_can( 'edit_post', $post_id ) ) {
			$actions[] = array(
				'id'    => 'restore-post-' . $post_id,
				'title' => __( 'Restore', 'commandify' ),
				'type'  => 'action',
				'icon'  => 'dashicons-undo',
				'form'  => array(
					'title'       => __( 'Restore Post', 'commandify' ),
					'description' => sprintf( /* translators: %s: Post title */ __( 'Restore "%s" from trash?', 'commandify' ), $post->post_title ?: __( '(No title)', 'commandify' ) ),
					'fields'      => array(),
					'submit_text' => __( 'Restore', 'commandify' ),
				),
			);
		}

		// Delete permanently - only if post is trashed and user can delete
		if ( 'trash' === $post->post_status && current_user_can( 'delete_post', $post_id ) ) {
			$actions[] = array(
				'id'    => 'delete-post-' . $post_id,
				'title' => __( 'Delete Permanently', 'commandify' ),
				'type'  => 'action',
				'icon'  => 'dashicons-dismiss',
				'form'  => array(
					'title'       => __( 'Delete Permanently', 'commandify' ),
					'description' => sprintf( /* translators: %s: Post title */ __( 'Are you sure you want to permanently delete "%s"? This action cannot be undone.', 'commandify' ), $post->post_title ?: __( '(No title)', 'commandify' ) ),
					'fields'      => array(),
					'submit_text' => __( 'Delete Permanently', 'commandify' ),
				),
			);
		}

		// Duplicate action - only if user can edit posts of this type
		$post_type_obj = get_post_type_object( $post->post_type );
		if ( $post_type_obj && current_user_can( $post_type_obj->cap->edit_posts ) && 'trash' !== $post->post_status ) {
			$actions[] = array(
				'id'    => 'duplicate-post-' . $post_id,
				'title' => __( 'Duplicate', 'commandify' ),
				'type'  => 'action',
				'icon'  => 'dashicons-admin-page',
				'form'  => array(
					'title'       => __( 'Duplicate Post', 'commandify' ),
					'description' => sprintf( /* translators: %s: Post title */ __( 'Create a copy of "%s"?', 'commandify' ), $post->post_title ?: __( '(No title)', 'commandify' ) ),
					'fields'      => array(),
					'submit_text' => __( 'Duplicate', 'commandify' ),
				),
			);
		}

		/**
		 * Filter post actions
		 *
		 * Allows developers to add, remove, or modify actions for posts.
		 * Useful for post-type specific customizations.
		 *
		 * @param array            $actions Array of action objects
		 * @param \WP_Post         $post    Post object
		 * @param \WP_REST_Request $request REST request object (may be null)
		 * @return array Modified actions array
		 */
		$actions = apply_filters( 'commandify_post_actions', $actions, $post, $request );

		// Sanitize all actions using parent method
		return $this->sanitize_actions( $actions );
	}
}
