<?php
namespace WpRigel\Commandify;

defined( 'ABSPATH' ) || exit;

/**
 * Generate search command aliases
 * Phase 2: Provides quick shortcuts for search commands
 *
 * @param string $post_type_name Post type name (post, page, attachment, etc.).
 * @param string $label Post type label (Posts, Pages, etc.).
 * @return array Array of aliases
 */
function generate_search_aliases( $post_type_name, $label ) {
	$aliases = array();

	// Add "find" to all search commands (shows all search results)
	$aliases[] = 'find';

	// Predefined aliases for common post types
	$search_aliases = array(
		'post'       => array( 'spo', 'searchposts', 'findposts', 'sp', 'fpo', 'fp', 'search posts', 'find posts', 'search post', 'find post' ),
		'page'       => array( 'spa', 'searchpages', 'findpages', 'fpa', 'search pages', 'find pages', 'search page', 'find page' ),
		'attachment' => array( 'sme', 'searchmedia', 'findmedia', 'sm', 'fme', 'fm', 'search media', 'find media' ),
		'product'    => array( 'spr', 'searchproducts', 'findproducts', 'fpr', 'fproduct', 'search products', 'find products', 'search product', 'find product' ),
	// WooCommerce
	);

	// Add predefined aliases if exists
	$post_type_lower = strtolower( $post_type_name );
	if ( isset( $search_aliases[ $post_type_lower ] ) ) {
		$aliases = array_merge( $aliases, $search_aliases[ $post_type_lower ] );
	}

	// Generate automatic aliases from post type label
	$label_lower = strtolower( $label );
	$label_words = preg_split( '/[\s\-_]+/', $label_lower, -1, PREG_SPLIT_NO_EMPTY );

	// "Search Posts" → "sp" (s + first letter of label)
	if ( ! empty( $label_words ) ) {
		$first_letter = substr( $label_words[0], 0, 1 );
		$auto_alias_s = 's' . $first_letter;
		// s + p = sp
		if ( ! in_array( $auto_alias_s, $aliases, true ) ) {
			$aliases[] = $auto_alias_s;
		}

		// "Posts" → "fp" (f + first letter of label)
		$auto_alias_f = 'f' . $first_letter;
		// f + p = fp
		if ( ! in_array( $auto_alias_f, $aliases, true ) ) {
			$aliases[] = $auto_alias_f;
		}

		// "Posts" → "fpo" (f + first 2 letters of label)
		$first_two     = substr( $label_words[0], 0, 2 );
		$auto_alias_f2 = 'f' . $first_two;
		// f + po = fpo
		if ( ! in_array( $auto_alias_f2, $aliases, true ) ) {
			$aliases[] = $auto_alias_f2;
		}
	}//end if

	return array_unique( $aliases );
}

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

			// Generate aliases for this search command
			$search_aliases = generate_search_aliases( $post_type->name, $label );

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
					'aliases'                          => $search_aliases,
					// Phase 2: Fuzzy search aliases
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
				'aliases'                                  => array( 'find', 'sus', 'searchusers', 'findusers', 'su', 'fus', 'fu', 'search users', 'find users', 'search user', 'find user' ),
				// Phase 2: Fuzzy search aliases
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
				'aliases'                                  => array( 'find', 'sme', 'searchmedia', 'findmedia', 'sm', 'fme', 'fm', 'search media', 'find media' ),
				// Phase 2: Fuzzy search aliases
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

	// Get all post statuses except trash
	$all_statuses  = get_post_stati( array( 'internal' => false ) );
	$post_statuses = array_diff( array_keys( $all_statuses ), array( 'trash', 'auto-draft' ) );

	// If query is empty, return 20 recent posts (all statuses except trash).
	$query = trim( $query );
	if ( empty( $query ) ) {
		$args = array(
			'post_type'      => $post_type_name,
			'post_status'    => $post_statuses,
			'posts_per_page' => 20,
			'orderby'        => 'date',
			'order'          => 'DESC',
		);
	} else {
		$args = array(
			's'              => sanitize_text_field( $query ),
			'post_type'      => $post_type_name,
			'post_status'    => $post_statuses,
			'posts_per_page' => 20,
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

	foreach ( $posts as $post ) {
		if ( ! current_user_can( 'read_post', $post->ID ) ) {
			continue;
		}

		$results[] = format_post_search_result( $post );
	}//end foreach

	return $results;
}

/** Format a post with its existing actions. */
function format_post_search_result( $post ) {
	$post_type_name = $post->post_type;
	$post_type_obj  = get_post_type_object( $post_type_name );
	$icon           = $post_type_obj->menu_icon ?: 'dashicons-admin-post';
	$status_text    = ucfirst( $post->post_status );
	$date_text      = get_the_date( 'M j, Y', $post );

	$description_parts = array( $status_text, $date_text );
	if ( 'post' === $post_type_name ) {
		$description_parts[] = get_the_author_meta( 'display_name', $post->post_author );
	}

	if ( 'attachment' === $post_type_name ) {
		$actions = array();
		if ( current_user_can( 'edit_post', $post->ID ) ) {
			$actions[] = array(
				'id'       => 'edit-media-' . $post->ID,
				'title'    => __( 'Edit Media', 'commandify' ),
				'type'     => 'navigation',
				'callback' => get_edit_post_link( $post->ID, 'raw' ),
				'icon'     => 'dashicons-edit',
			);
		}
		$actions[] = array(
			'id'       => 'view-media-' . $post->ID,
			'title'    => __( 'View File', 'commandify' ),
			'type'     => 'navigation',
			'callback' => wp_get_attachment_url( $post->ID ),
			'icon'     => 'dashicons-visibility',
			'target'   => '_blank',
		);
		$actions   = apply_filters( 'commandify_post_actions', $actions, $post, null );
	} else {
		$actions = \WpRigel\Commandify\Actions\PostActions::get_actions( $post, null );
	}//end if

	// Preserve post-type action hooks.
	$actions = apply_filters( "commandify_search_{$post_type_name}_actions", $actions, $post, $post_type_name );

	return array(
		'id'          => $post_type_name . '-' . $post->ID,
		'title'       => $post->post_title ?: __( '(No title)', 'commandify' ),
		'description' => implode( ' • ', $description_parts ),
		'type'        => 'submenu',
		'icon'        => $icon,
		'category'    => $post_type_name,
		'actions'     => $actions,
	);
}

/** Search visible content when no command matches. */
function search_content_callback( $query ) {
	$query = trim( sanitize_text_field( $query ) );
	if ( ! current_user_can( 'manage_options' ) || mb_strlen( $query ) < 3 || mb_strlen( $query ) > 200 ) {
		return array();
	}

	$post_types               = get_post_types(
		array(
			'public'  => true,
			'show_ui' => true,
		),
		'objects'
	);
	$post_types['attachment'] = get_post_type_object( 'attachment' );
	$excluded                 = apply_filters( 'commandify_content_search_excluded_post_types', array() );
	foreach ( $post_types as $name => $type ) {
		if ( in_array( $name, $excluded, true ) || ! current_user_can( $type->cap->edit_posts ) ) {
			unset( $post_types[ $name ] );
		}
	}
	if ( ! $post_types ) {
		return array();
	}

	$posts   = get_posts(
		array(
			's'              => $query,
			'post_type'      => array_keys( $post_types ),
			'post_status'    => array_merge( array_values( get_post_stati( array( 'internal' => false ) ) ), array( 'inherit' ) ),
			'posts_per_page' => 10,
			'orderby'        => 'relevance',
		)
	);
	$results = array();
	foreach ( $posts as $post ) {
		if ( ! current_user_can( 'read_post', $post->ID ) ) {
			continue;
		}
		$result                = format_post_search_result( $post );
		$result['description'] = $post_types[ $post->post_type ]->labels->singular_name . ' • ' . $result['description'];
		$results[]             = $result;
	}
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

		// Use centralized UserActions class for consistent actions
		// This applies 'commandify_user_actions' filter internally
		$actions = \WpRigel\Commandify\Actions\UserActions::get_actions( $user, null );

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
