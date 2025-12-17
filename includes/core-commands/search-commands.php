<?php
namespace WpRigel\Commandify;

defined( 'ABSPATH' ) || exit;

/**
 * Register search commands for all post types and other content
 * Hooks into commandify_register_commands at priority 10 (before navigation at 20)
 */
add_action(
	'commandify_register_commands',
	function () {
		// Register search commands for all public post types dynamically.
		$post_types = get_post_types(
			array(
				'show_ui'      => true,
				'show_in_menu' => true,
				'public'       => true,
			),
			'objects'
		);

		/**
		 * Filter to allow third-party plugins to add custom post types to search commands.
		 *
		 * This filter allows plugins to add post types that might not meet the default
		 * criteria (show_ui, show_in_menu, public) but should still have search commands.
		 *
		 * @since 1.0.0
		 *
		 * @param array $additional_post_types Array of post type names (strings) or post type objects to add.
		 *                                     If strings, the post type objects will be fetched.
		 * @param array $existing_post_types   Array of existing post type objects.
		 * @return array Array of post type names or objects to add.
		 *
		 * @example
		 * ```php
		 * add_filter( 'commandify_search_post_types', function( $additional, $existing ) {
		 *     // Add a custom post type by name
		 *     $additional[] = 'my_custom_post_type';
		 *
		 *     // Or add a post type object directly
		 *     $additional[] = get_post_type_object( 'another_post_type' );
		 *
		 *     return $additional;
		 * }, 10, 2 );
		 * ```
		 */
		$additional_post_types = apply_filters( 'commandify_search_post_types', array(), $post_types );

		// Process additional post types from filter.
		if ( ! empty( $additional_post_types ) && is_array( $additional_post_types ) ) {
			foreach ( $additional_post_types as $additional_post_type ) {
				$post_type_obj = null;

				// If it's a string, get the post type object.
				if ( is_string( $additional_post_type ) ) {
					$post_type_obj = get_post_type_object( $additional_post_type );
				} elseif ( is_object( $additional_post_type ) && isset( $additional_post_type->name ) ) {
					// If it's already a post type object, use it.
					$post_type_obj = $additional_post_type;
				}

				// Add to post types array if valid and not already included.
				if ( $post_type_obj && ! isset( $post_types[ $post_type_obj->name ] ) ) {
					$post_types[ $post_type_obj->name ] = $post_type_obj;
				}
			}
		}

		foreach ( $post_types as $post_type ) {
			// Skip attachments as we handle them separately.
			if ( 'attachment' === $post_type->name ) {
				continue;
			}

			/**
			 * Filter to exclude post types from auto-registration.
			 *
			 * @since 1.0.0
			 *
			 * @param array $excluded_post_types Array of post type names to exclude.
			 */
			$excluded_post_types = apply_filters( 'commandify_excluded_post_types', array() );
			if ( in_array( $post_type->name, $excluded_post_types, true ) ) {
				continue;
			}

			// Get post type labels.
			$label    = $post_type->labels->name;
			$singular = $post_type->labels->singular_name;

			// Determine icon.
			$icon = 'dashicons-admin-post';
			if ( isset( $post_type->menu_icon ) && ! empty( $post_type->menu_icon ) ) {
				$icon = $post_type->menu_icon;
			} elseif ( 'post' === $post_type->name ) {
				$icon = 'dashicons-admin-post';
			} elseif ( 'page' === $post_type->name ) {
				$icon = 'dashicons-admin-page';
			}

			// Determine capability.
			$capability = $post_type->cap->edit_posts ?? 'edit_posts';

			// Build keywords.
			$keywords   = array( 'search', 'find' );
			$keywords[] = strtolower( $label );
			$keywords[] = strtolower( $singular );
			if ( 'post' === $post_type->name ) {
				$keywords[] = 'articles';
				$keywords[] = 'blog';
			}

			// Determine priority.
			// Lower priority for contextual search (appears below post edit commands)
			// Contextual post commands have priority ~10, so we use lower values
			$priority = 8;
			if ( 'post' === $post_type->name ) {
				$priority = 8;
			} elseif ( 'page' === $post_type->name ) {
				$priority = 8;
			}

			// Determine context screens where this search is contextually relevant (ADMIN ONLY).
			$search_context = array(
				'edit-' . $post_type->name,
				// List screen (e.g., edit-post)
				$post_type->name . '-edit',
				// Edit screen (e.g., post-edit)
				$post_type->name . '-new',
				// New screen (e.g., post-new)
			);

			commandify_register_command(
				array(
					'id'                               => 'search-' . $post_type->name,
					/* translators: %s: Post type label (Posts, Pages, etc.) */
					'title'                            => sprintf( __( 'Search %s', 'commandify' ), $label ),
					/* translators: %s: Post type label in lowercase */
					'description'                      => sprintf( __( 'Find %s by title or content', 'commandify' ), strtolower( $label ) ),
					'type'                             => 'search',
					'callback'                         => function ( $query, $context ) use ( $post_type ) {
						return search_post_type_callback( $query, $context, $post_type->name );
					},
					'category'                         => 'content',
					'icon'                             => $icon,
					'keywords'                         => $keywords,
					'capability'                       => $capability,
					'priority'                         => $priority,
					/* translators: %s: Post type label in lowercase */
					'placeholder'                      => sprintf( __( 'Search %s...', 'commandify' ), strtolower( $label ) ),
					'min_chars'                        => 0,
					// Allow empty query to show recent posts.
											'debounce' => 400,
					// Debounce delay in milliseconds.
											'context'  => $search_context,
				)
			);
		}//end foreach

		// Search Users.
		commandify_register_command(
			array(
				'id'                                       => 'search-users',
				'title'                                    => __( 'Search Users', 'commandify' ),
				'description'                              => __( 'Find users by name or email', 'commandify' ),
				'type'                                     => 'search',
				'callback'                                 => 'WpRigel\Commandify\search_users_callback',
				'category'                                 => 'users',
				'icon'                                     => 'dashicons-admin-users',
				'keywords'                                 => array( 'search', 'users', 'find', 'people' ),
				'capability'                               => 'list_users',
				'priority'                                 => 60,
				'placeholder'                              => __( 'Search users...', 'commandify' ),
				'min_chars'                                => 0,
				// Allow empty query to show recent posts.
												'debounce' => 400,
				// Debounce delay in milliseconds.
												'context'  => array( 'users', 'user-edit', 'user-new' ),
			)
		);

		// Search Media.
		commandify_register_command(
			array(
				'id'                                       => 'search-media',
				'title'                                    => __( 'Search Media', 'commandify' ),
				'description'                              => __( 'Find media files by name', 'commandify' ),
				'type'                                     => 'search',
				'callback'                                 => 'WpRigel\Commandify\search_media_callback',
				'category'                                 => 'content',
				'icon'                                     => 'dashicons-admin-media',
				'keywords'                                 => array( 'search', 'media', 'find', 'images', 'files' ),
				'capability'                               => 'upload_files',
				'priority'                                 => 55,
				'placeholder'                              => __( 'Search media...', 'commandify' ),
				'min_chars'                                => 0,
				// Allow empty query to show recent posts.
												'debounce' => 400,
				// Debounce delay in milliseconds.
												'context'  => array( 'upload', 'attachment' ),
			)
		);
	},
	10
);

// Unified callback function for all post types.
function search_post_type_callback( $query, $context, $post_type_name ) {
	$post_type_obj = get_post_type_object( $post_type_name );
	if ( ! $post_type_obj ) {
		return array();
	}

	// If query is empty, return 10 recent published posts.
	$query = trim( $query );
	if ( empty( $query ) ) {
		$args = array(
			'post_type'      => $post_type_name,
			'post_status'    => 'publish',
			'posts_per_page' => 10,
			'orderby'        => 'date',
			'order'          => 'DESC',
		);
	} else {
		$args = array(
			's'              => sanitize_text_field( $query ),
			'post_type'      => $post_type_name,
			'post_status'    => 'any',
			'posts_per_page' => 10,
			'orderby'        => 'relevance',
		);
	}

	/**
	 * Filter search query arguments for specific post types.
	 *
	 * Allows modification of WP_Query arguments before searching.
	 * Useful for changing post_status, orderby, or other query parameters.
	 *
	 * @since 1.0.0
	 *
	 * @param array  $args          WP_Query arguments.
	 * @param string $query         Search query string.
	 * @param string $post_type_name Post type being searched.
	 */
	$args = apply_filters( 'commandify_search_post_type_args', $args, $query, $post_type_name );

	$posts   = get_posts( $args );
	$results = array();

	// Get icon.
	$icon = 'dashicons-admin-post';
	if ( isset( $post_type_obj->menu_icon ) && ! empty( $post_type_obj->menu_icon ) ) {
		$icon = $post_type_obj->menu_icon;
	} elseif ( 'page' === $post_type_name ) {
		$icon = 'dashicons-admin-page';
	}

	foreach ( $posts as $post ) {
		$status_text = ucfirst( $post->post_status );
		$date_text   = get_the_date( 'M j, Y', $post );

		$description_parts = array( $status_text, $date_text );
		if ( 'post' === $post_type_name ) {
			$description_parts[] = get_the_author_meta( 'display_name', $post->post_author );
		}

		$actions = array(
			array(
				'id'       => 'edit-' . $post_type_name . '-' . $post->ID,
				'title'    => __( 'Edit', 'commandify' ),
				'type'     => 'navigation',
				'callback' => get_edit_post_link( $post->ID, 'raw' ),
				'icon'     => 'dashicons-edit',
				'target'   => '_self',
			),
		);

		// Add preview action (works for both published and draft posts).
		$preview_url = get_preview_post_link( $post->ID );
		if ( $preview_url ) {
			$actions[] = array(
				'id'       => 'preview-' . $post_type_name . '-' . $post->ID,
				'title'    => __( 'Preview', 'commandify' ),
				'type'     => 'navigation',
				'callback' => $preview_url,
				'icon'     => 'dashicons-visibility',
				'target'   => '_blank',
			);
		}

		// Add view action if post type is publicly viewable and post is published.
		if ( $post_type_obj->public && 'publish' === $post->post_status && get_permalink( $post->ID ) ) {
			$actions[] = array(
				'id'       => 'view-' . $post_type_name . '-' . $post->ID,
				'title'    => __( 'View', 'commandify' ),
				'type'     => 'navigation',
				'callback' => get_permalink( $post->ID ),
				'icon'     => 'dashicons-external',
				'target'   => '_blank',
			);
		}

		// Add change status action with form.
		$available_statuses = get_available_post_statuses_for_command( $post_type_name, $post->post_status );
		if ( ! empty( $available_statuses ) ) {
			// Get all statuses including current one for the form dropdown
			$all_statuses = array(
				'publish' => __( 'Published', 'commandify' ),
				'draft'   => __( 'Draft', 'commandify' ),
				'pending' => __( 'Pending Review', 'commandify' ),
				'private' => __( 'Private', 'commandify' ),
			);

			$actions[] = array(
				'id'                   => 'change-status-' . $post_type_name . '-' . $post->ID,
				'title'                => __( 'Change Status', 'commandify' ),
				'type'                 => 'action',
				'icon'                 => 'dashicons-update',
				'has_dynamic_callback' => true,
				'loading_message'      => __( 'Changing status...', 'commandify' ),
				'form'                 => array(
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
			// Set current status as selected
						),
					),
					'submit_text' => __( 'Change Status', 'commandify' ),
				),
			);
		}//end if

		// Add trash/delete action
		$actions[] = array(
			'id'                   => 'trash-' . $post_type_name . '-' . $post->ID,
			'title'                => 'trash' === $post->post_status ? __( 'Delete Permanently', 'commandify' ) : __( 'Move to Trash', 'commandify' ),
			'type'                 => 'action',
			'icon'                 => 'dashicons-trash',
			'has_dynamic_callback' => true,
			'confirm'              => 'trash' === $post->post_status ? array(
				/* translators: %s: Post type singular label in lowercase */
				'message'     => sprintf( __( 'Permanently delete this %s?', 'commandify' ), strtolower( $post_type_obj->labels->singular_name ) ),
				'destructive' => true,
			) : false,
		);

		/**
		 * Filter the actions available for a post in search results.
		 *
		 * Uses the centralized commandify_post_actions filter which works for
		 * all post types (posts, pages, media, custom post types).
		 * This filter is also used by pattern lookups and other contexts.
		 *
		 * @since 1.0.0
		 *
		 * @param array            $actions Array of action items
		 * @param \WP_Post         $post    The post object
		 * @param \WP_REST_Request $request REST request object (null in search context)
		 *
		 * @example
		 * ```php
		 * add_filter('commandify_post_actions', function($actions, $post, $request) {
		 *     if ($post->post_type === 'product') {
		 *         $actions[] = [
		 *             'id'       => 'duplicate-product-' . $post->ID,
		 *             'title'    => 'Duplicate Product',
		 *             'type'     => 'action',
		 *             'callback' => '...',
		 *         ];
		 *     }
		 *     return $actions;
		 * }, 10, 3);
		 * ```
		 */
		$actions = apply_filters( 'commandify_post_actions', $actions, $post, null );

		// Backward compatibility: Also apply old post-type specific filters
		$actions = apply_filters( "commandify_search_{$post_type_name}_actions", $actions, $post, $post_type_name );

		$results[] = array(
			'id'          => $post_type_name . '-' . $post->ID,
			'title'       => $post->post_title ?: __( '(No title)', 'commandify' ),
			'description' => implode( ' • ', $description_parts ),
			'type'        => 'submenu',
			'icon'        => $icon,
			'category'    => $post_type_name,
			'actions'     => $actions,
		);
	}//end foreach

	return $results;
}

function search_users_callback( $query ) {
	// If query is empty, return 10 recent users ordered by registration date
	$query = trim( $query );
	if ( empty( $query ) ) {
		$args = array(
			'number'  => 10,
			'orderby' => 'registered',
			'order'   => 'DESC',
		);
	} else {
		$args = array(
			'search'  => '*' . sanitize_text_field( $query ) . '*',
			'number'  => 10,
			'orderby' => 'display_name',
		);
	}

	$users   = get_users( $args );
	$results = array();

	foreach ( $users as $user ) {
		$roles_text = ! empty( $user->roles ) ? ucfirst( $user->roles[0] ) : __( 'No role', 'commandify' );

		// Get user avatar URL
		$user_avatar = get_avatar_url( $user->ID, array( 'size' => 32 ) );

		$actions = array(
			array(
				'id'       => 'edit-user-' . $user->ID,
				'title'    => __( 'Edit Profile', 'commandify' ),
				'type'     => 'navigation',
				'callback' => get_edit_user_link( $user->ID ),
				'icon'     => 'dashicons-edit',
				'target'   => '_self',
			),
			array(
				'id'       => 'view-user-posts-' . $user->ID,
				'title'    => __( 'View Posts', 'commandify' ),
				'type'     => 'navigation',
				'callback' => admin_url( 'edit.php?author=' . $user->ID ),
				'icon'     => 'dashicons-admin-post',
				'target'   => '_self',
			),
			array(
				'id'       => 'email-user-' . $user->ID,
				'title'    => __( 'Send Email', 'commandify' ),
				'type'     => 'navigation',
				'callback' => 'mailto:' . $user->user_email,
				'icon'     => 'dashicons-email',
				'target'   => '_blank',
			),
		);

		/**
		 * Filter the actions available for a user in search results.
		 *
		 * Allows third-party plugins and integrations to add custom actions
		 * to user search results (e.g., "Switch To" from User Switching plugin).
		 *
		 * @since 1.0.0
		 *
		 * @param array   $actions Array of action items.
		 * @param WP_User $user    The user object.
		 * @param string  $context Context (always 'users' for user search).
		 */
		$actions = apply_filters( 'commandify_search_user_actions', $actions, $user, 'users' );

		$results[] = array(
			'id'          => 'user-' . $user->ID,
			'title'       => $user->display_name,
			/* translators: 1: Email address or filename, 2: Role or file size */
			'description' => sprintf( __( '%1$s • %2$s', 'commandify' ), $user->user_email, $roles_text ),
			'type'        => 'submenu',
			'icon'        => $user_avatar ? $user_avatar : 'dashicons-admin-users',
			'category'    => 'users',
			'actions'     => $actions,
		);
	}//end foreach

	return $results;
}

function search_media_callback( $query ) {
	// If query is empty, return 10 recent media files
	$query = trim( $query );
	if ( empty( $query ) ) {
		$args = array(
			'post_type'      => 'attachment',
			'post_status'    => 'any',
			'posts_per_page' => 10,
			'orderby'        => 'date',
			'order'          => 'DESC',
		);
	} else {
		$args = array(
			's'              => sanitize_text_field( $query ),
			'post_type'      => 'attachment',
			'post_status'    => 'any',
			'posts_per_page' => 10,
			'orderby'        => 'relevance',
		);
	}

	$attachments = get_posts( $args );
	$results     = array();

	foreach ( $attachments as $attachment ) {
		$file     = get_attached_file( $attachment->ID );
		$filename = basename( $file );
		$filesize = file_exists( $file ) ? size_format( filesize( $file ) ) : '';

		// Determine icon based on mime type
		$mime_type = get_post_mime_type( $attachment->ID );
		$icon      = 'dashicons-admin-media';
		// Default icon

		if ( $mime_type ) {
			if ( strpos( $mime_type, 'image/' ) === 0 ) {
				// Use the actual image thumbnail URL for images
				$thumbnail_url = wp_get_attachment_image_url( $attachment->ID, 'thumbnail' );
				if ( $thumbnail_url ) {
					$icon = $thumbnail_url;
				} else {
					$icon = 'dashicons-format-image';
				}
			} elseif ( strpos( $mime_type, 'video/' ) === 0 ) {
				$icon = 'dashicons-format-video';
			} elseif ( strpos( $mime_type, 'audio/' ) === 0 ) {
				$icon = 'dashicons-format-audio';
			} elseif ( strpos( $mime_type, 'application/pdf' ) === 0 ) {
				$icon = 'dashicons-media-document';
			} elseif ( strpos( $mime_type, 'text/' ) === 0 ) {
				$icon = 'dashicons-media-text';
			} elseif ( strpos( $mime_type, 'application/zip' ) === 0 || strpos( $mime_type, 'application/x-rar' ) === 0 ) {
				$icon = 'dashicons-media-archive';
			}
		}//end if

		$results[] = array(
			'id'          => 'media-' . $attachment->ID,
			'title'       => $attachment->post_title ?: $filename,
			/* translators: 1: Email address or filename, 2: Role or file size */
			'description' => sprintf( __( '%1$s • %2$s', 'commandify' ), $filename, $filesize ),
			'type'        => 'submenu',
			'icon'        => $icon,
			'category'    => 'media',
			'actions'     => array(
				array(
					'id'       => 'edit-media-' . $attachment->ID,
					'title'    => __( 'Edit', 'commandify' ),
					'type'     => 'navigation',
					'callback' => admin_url( 'post.php?post=' . $attachment->ID . '&action=edit' ),
					'icon'     => 'dashicons-edit',
					'target'   => '_self',
				),
				array(
					'id'       => 'view-media-' . $attachment->ID,
					'title'    => __( 'View', 'commandify' ),
					'type'     => 'navigation',
					'callback' => wp_get_attachment_url( $attachment->ID ),
					'icon'     => 'dashicons-visibility',
					'target'   => '_blank',
				),
				array(
					'id'                   => 'delete-media-' . $attachment->ID,
					'title'                => __( 'Delete Permanently', 'commandify' ),
					'type'                 => 'action',
					'icon'                 => 'dashicons-trash',
					'has_dynamic_callback' => true,
					'confirm'              => array(
						'message'     => __( 'Permanently delete this media file?', 'commandify' ),
						'destructive' => true,
					),
				),
			),
		);
	}//end foreach

	return $results;
}
