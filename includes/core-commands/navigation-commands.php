<?php
namespace WpRigel\Commandify;

defined( 'ABSPATH' ) || exit;

/**
 * Build a minimal WordPress menu programmatically
 * Used when the real menu isn't available (no cache, REST/CLI context)
 */
function build_minimal_wordpress_menu() {
	$menu       = array();
	$submenu    = array();
	$post_types = get_post_types( array( 'show_ui' => true ), 'objects' );

	// Dashboard.
	$menu[2] = array( 'Dashboard', 'read', 'index.php', 'Dashboard', 'menu-dashboard', 'menu-top menu-icon-dashboard', 'dashicons-dashboard' );

	// Visit Site (added to minimal menu).
	$menu[4] = array( 'Visit Site', 'read', home_url(), 'Visit Site', 'menu-visit-site', 'menu-top', 'dashicons-admin-home' );

	// Posts.
	if ( isset( $post_types['post'] ) ) {
		$menu[5]             = array( 'Posts', 'edit_posts', 'edit.php', 'Posts', 'menu-posts', 'menu-top menu-icon-post', 'dashicons-admin-post' );
		$submenu['edit.php'] = array(
			array( 'All Posts', 'edit_posts', 'edit.php' ),
			array( 'Add New', 'edit_posts', 'post-new.php' ),
			array( 'Categories', 'manage_categories', 'edit-tags.php?taxonomy=category' ),
			array( 'Tags', 'manage_categories', 'edit-tags.php?taxonomy=post_tag' ),
		);
	}

	// Media.
	$menu[10]              = array( 'Media', 'upload_files', 'upload.php', 'Media', 'menu-media', 'menu-top menu-icon-media', 'dashicons-admin-media' );
	$submenu['upload.php'] = array(
		array( 'Library', 'upload_files', 'upload.php' ),
		array( 'Add New', 'upload_files', 'media-new.php' ),
	);

	// Pages.
	if ( isset( $post_types['page'] ) ) {
		$menu[20]                           = array( 'Pages', 'edit_pages', 'edit.php?post_type=page', 'Pages', 'menu-pages', 'menu-top menu-icon-page', 'dashicons-admin-page' );
		$submenu['edit.php?post_type=page'] = array(
			array( 'All Pages', 'edit_pages', 'edit.php?post_type=page' ),
			array( 'Add New', 'edit_pages', 'post-new.php?post_type=page' ),
		);
	}

	// Comments.
	$menu[25] = array( 'Comments', 'edit_posts', 'edit-comments.php', 'Comments', 'menu-comments', 'menu-top menu-icon-comments', 'dashicons-admin-comments' );

	// Custom Post Types.
	$position = 30;
	foreach ( $post_types as $post_type => $post_type_obj ) {
		if ( in_array( $post_type, array( 'post', 'page', 'attachment' ), true ) ) {
			continue;
		}

		if ( isset( $post_type_obj->show_in_menu ) && false === $post_type_obj->show_in_menu ) {
			continue;
		}

		$menu_slug         = 'edit.php?post_type=' . $post_type;
		$menu[ $position ] = array(
			$post_type_obj->labels->name,
			$post_type_obj->cap->edit_posts,
			$menu_slug,
			$post_type_obj->labels->name,
			'menu-' . $post_type,
			'menu-top',
			$post_type_obj->menu_icon ?: 'dashicons-admin-post',
		);

		$submenu[ $menu_slug ] = array(
			array( 'All ' . $post_type_obj->labels->name, $post_type_obj->cap->edit_posts, $menu_slug ),
			array( 'Add New', $post_type_obj->cap->create_posts ?? $post_type_obj->cap->edit_posts, 'post-new.php?post_type=' . $post_type ),
		);

		$position += 5;
	}//end foreach

	// Users.
	$menu[70]             = array( 'Users', 'list_users', 'users.php', 'Users', 'menu-users', 'menu-top menu-icon-users', 'dashicons-admin-users' );
	$submenu['users.php'] = array(
		array( 'All Users', 'list_users', 'users.php' ),
		array( 'Add New', 'create_users', 'user-new.php' ),
		array( 'Profile', 'read', 'profile.php' ),
	);

	// Tools.
	$menu[75]             = array( 'Tools', 'edit_posts', 'tools.php', 'Tools', 'menu-tools', 'menu-top menu-icon-tools', 'dashicons-admin-tools' );
	$submenu['tools.php'] = array(
		array( 'Available Tools', 'edit_posts', 'tools.php' ),
		array( 'Import', 'import', 'import.php' ),
		array( 'Export', 'export', 'export.php' ),
	);

	// Settings.
	$menu[80]                       = array( 'Settings', 'manage_options', 'options-general.php', 'Settings', 'menu-settings', 'menu-top menu-icon-settings', 'dashicons-admin-settings' );
	$submenu['options-general.php'] = array(
		array( 'General', 'manage_options', 'options-general.php' ),
		array( 'Writing', 'manage_options', 'options-writing.php' ),
		array( 'Reading', 'manage_options', 'options-reading.php' ),
		array( 'Discussion', 'manage_options', 'options-discussion.php' ),
		array( 'Media', 'manage_options', 'options-media.php' ),
		array( 'Permalinks', 'manage_options', 'options-permalink.php' ),
		array( 'Privacy', 'manage_privacy_options', 'options-privacy.php' ),
	);

	return array(
		'menu'    => $menu,
		'submenu' => $submenu,
	);
}

/**
 * Store admin menu data for later use in REST API context
 * This runs on admin_menu at high priority to capture the complete menu
 */
add_action(
	'admin_menu',
	function () {
		global $menu, $submenu;

		if ( ! empty( $menu ) ) {
			set_transient(
				'commandify_menu_data',
				array(
					'menu'    => $menu,
					'submenu' => $submenu,
				),
				HOUR_IN_SECONDS
			);
		}
	},
	9999
);

/**
 * Register WordPress admin menu as navigation commands
 * This hooks into commandify_register_commands which is fired from Registry::load_commands()
 * Priority 20 ensures it runs after early commands but before late commands
 */
/**
 * Generate navigation command aliases
 * Phase 1: Provides quick shortcuts for common navigation items
 *
 * @param string $menu_title Parent menu title.
 * @param string $submenu_title Optional submenu title.
 * @return array Array of aliases
 */
function generate_navigation_aliases( $menu_title, $submenu_title = '' ) {
	$aliases = array();

	// Common single-word aliases for top-level menus
	// Use lowercase keys for case-insensitive matching
	$top_level_aliases = array(
		'dashboard'   => array( 'dp', 'dash', 'home' ),
		'posts'       => array( 'post' ),
		'media'       => array( 'med', 'library' ),
		'pages'       => array( 'page' ),
		'comments'    => array( 'com', 'comment' ),
		'plugins'     => array( 'plu', 'plugin' ),
		'themes'      => array( 'th', 'theme' ),
		'users'       => array( 'usr', 'user' ),
		'tools'       => array( 'tool' ),
		'settings'    => array( 'set', 'setting', 'options' ),
		'woocommerce' => array( 'wc', 'woo' ),
		'elementor'   => array( 'elem' ),
		'bricks'      => array( 'brick' ),
	);

	// Submenu-specific aliases (lowercase keys)
	$submenu_aliases = array(
		'add new'    => array( 'new', 'add', 'create' ),
		'add post'   => array( 'new', 'add', 'create' ), // WordPress uses "Add Post" not "Add New"
		'add page'   => array( 'new', 'add', 'create' ), // WordPress uses "Add Page" not "Add New"
		'all posts'  => array(),
		'all pages'  => array(),
		'categories' => array( 'cat', 'category' ),
		'tags'       => array( 'tag' ),
		'library'    => array( 'lib' ),
		'all users'  => array(),
		'profile'    => array( 'prof', 'me' ),
		'general'    => array( 'gen' ),
		'permalinks' => array( 'per', 'permalink', 'urls' ),
		'reading'    => array( 'read' ),
		'writing'    => array( 'write' ),
		'discussion' => array( 'disc', 'comments' ),
	);

	// Normalize titles for lookup (lowercase)
	$menu_lower = strtolower( trim( $menu_title ) );
	$submenu_lower = ! empty( $submenu_title ) ? strtolower( trim( $submenu_title ) ) : '';

	// Add top-level menu aliases
	if ( isset( $top_level_aliases[ $menu_lower ] ) ) {
		$aliases = array_merge( $aliases, $top_level_aliases[ $menu_lower ] );
	}

	// Add submenu-specific aliases
	if ( ! empty( $submenu_lower ) && isset( $submenu_aliases[ $submenu_lower ] ) ) {
		$aliases = array_merge( $aliases, $submenu_aliases[ $submenu_lower ] );
	}

	// Add combined parent+child acronyms automatically
	// Example: "Dashboard" + "Home" → "dh", "Settings" + "Permalink" → "sp"
	if ( ! empty( $submenu_lower ) ) {
		$parent_words = preg_split( '/[\s\-_]+/', $menu_lower, -1, PREG_SPLIT_NO_EMPTY );
		$child_words = preg_split( '/[\s\-_]+/', $submenu_lower, -1, PREG_SPLIT_NO_EMPTY );

		// Generate parent+child first letter combinations
		if ( ! empty( $parent_words ) && ! empty( $child_words ) ) {
			// Single letter from each: "Dashboard Home" → "dh"
			$parent_first = substr( $parent_words[0], 0, 1 );
			$child_first = substr( $child_words[0], 0, 1 );
			$combined_acronym = $parent_first . $child_first;
			$aliases[] = $combined_acronym;

			// Multi-word parent: "General Settings Home" → "gsh"
			if ( count( $parent_words ) > 1 ) {
				$parent_acronym = implode( '', array_map( function( $w ) {
					return substr( $w, 0, 1 );
				}, $parent_words ) );
				$aliases[] = $parent_acronym . $child_first;
			}

			// Multi-word child: "Dashboard All Posts" → "dap"
			if ( count( $child_words ) > 1 ) {
				$child_acronym = implode( '', array_map( function( $w ) {
					return substr( $w, 0, 1 );
				}, $child_words ) );
				$aliases[] = $parent_first . $child_acronym;
			}
		}
	}

	// Add combined aliases for common patterns
	if ( ! empty( $submenu_lower ) ) {
		// "Posts → Add Post" or "Posts → Add New" → "newpost", "createpost", "np", "cp"
		if ( 'posts' === $menu_lower && ( 'add post' === $submenu_lower || 'add new' === $submenu_lower ) ) {
			$aliases = array_merge( $aliases, array( 'newpost', 'createpost', 'np', 'cp', 'addpost' ) );
		}

		// "Pages → Add Page" or "Pages → Add New" → "newpage", "createpage", "npa", "cpa"
		if ( 'pages' === $menu_lower && ( 'add page' === $submenu_lower || 'add new' === $submenu_lower ) ) {
			$aliases = array_merge( $aliases, array( 'newpage', 'createpage', 'npa', 'cpa', 'addpage' ) );
		}

		// "Media → Add New" → "newmedia", "uploadmedia"
		if ( 'media' === $menu_lower && 'add new' === $submenu_lower ) {
			$aliases = array_merge( $aliases, array( 'newmedia', 'upload', 'uploadmedia' ) );
		}

		// "Users → Add New" or "Users → Add User" → "newuser", "createuser"
		if ( 'users' === $menu_lower && ( 'add new' === $submenu_lower || 'add user' === $submenu_lower ) ) {
			$aliases = array_merge( $aliases, array( 'newuser', 'createuser', 'adduser' ) );
		}

		// "Posts → All Posts" → "allposts", "allpost", "ap", "listposts"
		if ( 'posts' === $menu_lower && 'all posts' === $submenu_lower ) {
			$aliases = array_merge( $aliases, array( 'allposts', 'allpost', 'ap', 'listposts', 'listpost' ) );
		}

		// "Pages → All Pages" → "allpages", "allpage", "listpages"
		if ( 'pages' === $menu_lower && 'all pages' === $submenu_lower ) {
			$aliases = array_merge( $aliases, array( 'allpages', 'allpage', 'listpages', 'listpage' ) );
		}
	}

	/**
	 * Filter navigation command aliases
	 * Allows developers to add custom aliases or modify existing ones
	 *
	 * @param array  $aliases       Generated aliases
	 * @param string $menu_title    Parent menu title
	 * @param string $submenu_title Submenu title (if applicable)
	 */
	$aliases = apply_filters( 'commandify_navigation_aliases', $aliases, $menu_title, $submenu_title );

	// Debug logging (can be disabled in production)
	if ( defined( 'WP_DEBUG' ) && WP_DEBUG ) {
		if ( ! empty( $aliases ) && ( strpos( $menu_lower, 'post' ) !== false || strpos( $menu_lower, 'page' ) !== false ) ) {
			error_log( sprintf(
				'[Commandify] Aliases generated for "%s%s": %s',
				$menu_title,
				$submenu_title ? ' → ' . $submenu_title : '',
				implode( ', ', $aliases )
			) );
		}
	}

	return array_unique( $aliases );
}

/**
 * Determine if we should wait for the admin menu to be built (to avoid stale caches)
 *
 * @return bool
 */
function should_delay_navigation_registration() {
	if ( ! is_admin() ) {
		return false;
	}

	if ( wp_doing_ajax() || wp_doing_cron() ) {
		return false;
	}
	// Remove wp_doing_rest check since the function does not exist or is not available

	if ( did_action( 'admin_menu' ) ) {
		return false;
	}

	return empty( $GLOBALS['menu'] );
}

/**
 * Bootstrap navigation commands registration.
 *
 * If we're still before admin_menu and no global menu exists yet, delay registration until
 * after the admin menu has been built so that brand-new plugin menus appear immediately.
 * Otherwise, register commands right away (e.g. for AJAX/REST contexts).
 */
add_action(
	'commandify_register_commands',
	function () {
		if ( should_delay_navigation_registration() ) {
			add_action(
				'admin_menu',
				function () {
					commandify_register_navigation_commands();
				},
				9999
			);
			return;
		}

		commandify_register_navigation_commands();
	},
	5
);

/**
 * Register navigation commands.
 *
 * This function encapsulates the existing logic but ensures it only runs once, regardless
 * of whether it's triggered immediately or deferred until after admin_menu.
 */
function commandify_register_navigation_commands() {
	static $registered = false;

	if ( $registered ) {
		return;
	}

	$registered = true;

	// Register Visit Site / Visit Dashboard command (context-aware).
	// Show "Visit Dashboard" on frontend, "Visit Site" in admin
	if ( is_admin() ) {
		// Admin context: Show "Visit Site"
		commandify_register_command(
			array(
				'id'          => 'visit-site',
				'title'       => __( 'Visit Site', 'commandify' ),
				'description' => __( 'Open your website in a new tab', 'commandify' ),
				'type'        => 'navigation',
				'callback'    => home_url(),
				'category'    => 'navigation',
				'icon'        => 'dashicons-admin-home',
				'keywords'    => array( 'visit', 'site', 'home', 'frontend', 'view site' ),
				'capability'  => 'read',
				'priority'    => 200,
				'target'      => '_blank',
			)
		);
	} else {
		// Frontend context: Show "Visit Dashboard"
		commandify_register_command(
			array(
				'id'          => 'visit-dashboard',
				'title'       => __( 'Visit Dashboard', 'commandify' ),
				'description' => __( 'Go to WordPress admin dashboard', 'commandify' ),
				'type'        => 'navigation',
				'callback'    => admin_url(),
				'category'    => 'navigation',
				'icon'        => 'dashicons-dashboard',
				'keywords'    => array( 'visit', 'dashboard', 'admin', 'backend', 'wp-admin' ),
				'capability'  => 'read',
				'priority'    => 200,
			)
		);
	}

	global $menu, $submenu;

	// Strategy: Always ensure we have a complete menu structure.
	// 1. If global menu exists (admin context), use it
	// 2. If empty, check cache from previous admin page load
	// 3. If cache also empty, build a minimal menu programmatically

	// Use local variables to avoid modifying globals.
	$current_menu    = null;
	$current_submenu = null;

	if ( ! empty( $menu ) ) {
		// Use global menu (admin context).
		$current_menu    = $menu;
		$current_submenu = $submenu;
	} else {
		// Try cache first.
		$cached_menu = get_transient( 'commandify_menu_data' );
		if ( $cached_menu && ! empty( $cached_menu['menu'] ) ) {
			$current_menu    = $cached_menu['menu'];
			$current_submenu = $cached_menu['submenu'];
		} else {
			// Cache is empty - build a minimal but useful menu programmatically.
			// This provides basic navigation even if admin hasn't been visited yet.
			$built_menu      = build_minimal_wordpress_menu();
			$current_menu    = $built_menu['menu'];
			$current_submenu = $built_menu['submenu'];

			// Cache it for next time.
			if ( ! empty( $current_menu ) ) {
				set_transient(
					'commandify_menu_data',
					array(
						'menu'    => $current_menu,
						'submenu' => $current_submenu,
					),
					HOUR_IN_SECONDS
				);
			}
		}//end if
	}//end if

		// If still empty, skip.
	if ( empty( $current_menu ) ) {
		return;
	}

		$priority = 100;

	foreach ( $current_menu as $menu_item ) {
		// Skip separators and invalid items.
		if ( empty( $menu_item[0] ) || strpos( $menu_item[0], 'separator' ) !== false ) {
			continue;
		}

		// Check if has capabilities for the menu item.
		if ( ! empty( $menu_item[1] ) && ! current_user_can( $menu_item[1] ) ) {
			continue;
		}

		// Extract menu data.
		$menu_title_raw = $menu_item[0];
		// Remove all span tags (update badges, counts, etc.) BEFORE stripping tags
		$menu_title_raw = preg_replace( '/<span[^>]*>.*?<\/span>/is', '', $menu_title_raw );
		$menu_title     = wp_strip_all_tags( $menu_title_raw );
		$menu_title     = trim( $menu_title );

		$menu_capability = $menu_item[1] ?? 'read';
		$menu_slug       = $menu_item[2] ?? '';
		$menu_icon       = $menu_item[6] ?? 'dashicons-admin-generic';

		// Parse icon from HTML if needed (for plugins like Elementor that use ::before CSS)
		if ( is_string( $menu_icon ) && strpos( $menu_icon, '<' ) !== false ) {
			// Extract all classes from the HTML div
			if ( preg_match( '/class=["\']([^"\']+)["\']/', $menu_icon, $matches ) ) {
				$classes = explode( ' ', $matches[1] );

				// First, look for icon font classes
				foreach ( $classes as $class ) {
					if (
						strpos( $class, 'eicon-' ) === 0 ||  // Elementor icons
						strpos( $class, 'fa-' ) === 0 ||     // Font Awesome
						strpos( $class, 'fas-' ) === 0 ||    // Font Awesome Solid
						strpos( $class, 'far-' ) === 0 ||    // Font Awesome Regular
						strpos( $class, 'fab-' ) === 0 ||    // Font Awesome Brands
						strpos( $class, 'ti-' ) === 0        // Themify Icons
					) {
						$menu_icon = $class;
						break;
					}
				}

			}
		}

		// Build menu URL.
		// menu_page_url() only works for pages registered via add_menu_page().
		// For direct PHP files (like index.php, edit.php), it returns empty string.
		$menu_url = menu_page_url( $menu_slug, false );

		// If menu_page_url() returned empty, build URL manually.
		if ( empty( $menu_url ) ) {
			if ( strpos( $menu_slug, '.php' ) !== false ) {
				// Direct PHP file (e.g., index.php, edit.php, upload.php)
				$menu_url = admin_url( $menu_slug );
			} else {
				// Page slug (e.g., registered via add_menu_page())
				$menu_url = admin_url( 'admin.php?page=' . $menu_slug );
			}
		}

		// Extract icon class (handle dashicons, icon fonts, and custom icons).
		if ( strpos( $menu_icon, 'dashicons-' ) === 0 ) {
			$icon_class = $menu_icon;
		} elseif ( strpos( $menu_icon, 'data:image' ) === 0 || strpos( $menu_icon, 'http' ) === 0 ) {
			$icon_class = $menu_icon;
			// Keep full URL for images
		} elseif (
			strpos( $menu_icon, 'eicon-' ) === 0 ||  // Elementor icons
			strpos( $menu_icon, 'fa-' ) === 0 ||     // Font Awesome
			strpos( $menu_icon, 'fas-' ) === 0 ||    // Font Awesome Solid
			strpos( $menu_icon, 'far-' ) === 0 ||    // Font Awesome Regular
			strpos( $menu_icon, 'fab-' ) === 0 ||    // Font Awesome Brands
			strpos( $menu_icon, 'ti-' ) === 0        // Themify Icons
		) {
			$icon_class = $menu_icon;
			// Keep icon font class as-is
		} else {
			$icon_class = 'dashicons-admin-generic';
		}

		// Generate command ID from slug.
		$command_id = str_replace( array( '_', ' ' ), '-', 'nav-' . sanitize_title( $menu_slug ) );

		/**
		 * Filter the icon class for navigation commands.
		 *
		 * Allows integrations to modify the icon based on command ID, menu slug, or menu item data.
		 *
		 * @since 1.0.5
		 *
		 * @param string $icon_class  The icon class (dashicon, icon font, or image URL).
		 * @param string $command_id  The generated command ID (e.g., 'nav-elementor').
		 * @param string $menu_slug   The WordPress menu slug.
		 * @param array  $menu_item   The full menu item array from $menu global.
		 */
		$icon_class = apply_filters( 'commandify_navigation_command_icon', $icon_class, $command_id, $menu_slug, $menu_item );

		// Extract keywords from menu title.
		$title_words = explode( ' ', strtolower( $menu_title ) );
		$keywords    = array_merge( array( 'go to', 'navigate' ), $title_words );

		// Check if this menu has submenus.
		$has_submenu = isset( $current_submenu[ $menu_slug ] ) && ! empty( $current_submenu[ $menu_slug ] );

		if ( $has_submenu ) {
			// Register submenus with parent → child format.
			foreach ( $current_submenu[ $menu_slug ] as $submenu_item ) {
				$submenu_title_raw = $submenu_item[0] ?? '';
				// Remove all span tags (update badges, counts, etc.) BEFORE stripping tags
				$submenu_title_raw = preg_replace( '/<span[^>]*>.*?<\/span>/is', '', $submenu_title_raw );
				$submenu_title     = wp_strip_all_tags( $submenu_title_raw );
				$submenu_title     = trim( $submenu_title );

				// Skip if submenu title is empty.
				if ( empty( $submenu_title ) ) {
					continue;
				}

				$submenu_capability = $submenu_item[1] ?? 'read';
				$submenu_slug       = $submenu_item[2] ?? '';

				// Build submenu URL.
				if ( strpos( $submenu_slug, '.php' ) !== false ) {
					$submenu_url = admin_url( $submenu_slug );
				} else {
					$submenu_url = admin_url( 'admin.php?page=' . $submenu_slug );
				}

				// Check if any url is broken then skip invalid or broken URLs.
				if (
					preg_match_all( '/https?:\/\//i', $submenu_url ) > 1 ||
					! filter_var( $submenu_url, FILTER_VALIDATE_URL )
				) {
					continue;
				}

				// Hierarchical title format: "Parent → Child".
				$hierarchical_title = $menu_title . ' → ' . $submenu_title;

				// Generate command ID only allowed characters are letters, numbers, and hyphens.
				$submenu_command_id = str_replace( array( '_', ' ' ), '-', 'nav-' . sanitize_title( $menu_slug . '-' . $submenu_slug ) );

				// Extract keywords from both parent and submenu titles.
				$submenu_keywords = array_merge(
					array( 'go to', 'navigate' ),
					explode( ' ', strtolower( $menu_title ) ),
					explode( ' ', strtolower( $submenu_title ) )
				);

					// Determine context for this submenu based on its purpose.
					$submenu_context = array();

					// "Add New", "Add Post", "Add Page" etc. submenus should appear on list screens
				if ( stripos( $submenu_title, 'Add New' ) !== false ||
					stripos( $submenu_title, 'Add Post' ) !== false ||
					stripos( $submenu_title, 'Add Page' ) !== false ||
					stripos( $submenu_title, 'Add ' ) === 0 ) {

					// Extract post type from menu slug.
					if ( strpos( $menu_slug, 'post_type=' ) !== false ) {
						preg_match( '/post_type=([a-z0-9_-]+)/i', $menu_slug, $matches );
						if ( ! empty( $matches[1] ) ) {
							$submenu_context[] = 'edit-' . $matches[1];
							// e.g., edit-page
						}
					} elseif ( 'edit.php' === $menu_slug ) {
						$submenu_context[] = 'edit-post';
						// Posts list page
					} elseif ( 'upload.php' === $menu_slug ) {
						$submenu_context[] = 'upload';
						// Media library
					} elseif ( 'users.php' === $menu_slug ) {
						$submenu_context[] = 'users';
						// Users list page
					}
				}

					// "All X" submenus should appear on edit/new screens (ADMIN ONLY)
				if ( stripos( $submenu_title, 'All ' ) === 0 ) {
					// Extract post type from menu slug.
					if ( strpos( $menu_slug, 'post_type=' ) !== false ) {
						preg_match( '/post_type=([a-z0-9_-]+)/i', $menu_slug, $matches );
						if ( ! empty( $matches[1] ) ) {
							$post_type         = $matches[1];
							$submenu_context[] = 'edit-' . $post_type;
							// e.g., edit-page (list screen)
							$submenu_context[] = $post_type . '-edit';
							// e.g., page-edit (edit screen)
							$submenu_context[] = $post_type . '-new';
							// e.g., page-new (new screen)
						}
					} elseif ( 'edit.php' === $menu_slug ) {
						$submenu_context[] = 'edit-post';
						// Post list screen
						$submenu_context[] = 'post-edit';
						// Post edit screen
						$submenu_context[] = 'post-new';
						// New post screen
					} elseif ( 'upload.php' === $menu_slug ) {
						$submenu_context[] = 'upload';
						// Media library
						$submenu_context[] = 'attachment';
						// Media edit
					} elseif ( 'users.php' === $menu_slug ) {
						$submenu_context[] = 'users';
						// User list
						$submenu_context[] = 'user-edit';
						// User edit
						$submenu_context[] = 'user-new';
						// New user
					}//end if
				}//end if

				// Build command array.
				// Lower priority for contextual navigation commands (appears below post edit & search commands)
				// Contextual post commands have priority ~10, search has ~8, so we use 5
				$submenu_priority = ! empty( $submenu_context ) ? 5 : $priority--;

				// Generate aliases for common submenus
				$submenu_aliases = generate_navigation_aliases( $menu_title, $submenu_title );

				$submenu_command = array(
					'id'          => $submenu_command_id,
					'title'       => $hierarchical_title,
					/* translators: %s: Menu item title */
					'description' => sprintf( __( 'Navigate to %s', 'commandify' ), $submenu_title ),
					'type'        => 'navigation',
					'callback'    => $submenu_url,
					'category'    => 'navigation',
					'icon'        => $icon_class,
					'keywords'    => array_unique( $submenu_keywords ),
					'capability'  => $submenu_capability,
					'priority'    => $submenu_priority,
					'aliases'     => $submenu_aliases, // Phase 1: Fuzzy search aliases
				);

				// Only add context if it has values (don't add empty arrays).
				if ( ! empty( $submenu_context ) ) {
					$submenu_command['context'] = $submenu_context;
				}

				// Register submenu command.
				commandify_register_command( $submenu_command );
			}//end foreach
		} else {
			// Determine context for top-level menus (ADMIN ONLY).
			// For custom post types, the top-level menu goes to the list page,
			// so it should be contextual on edit/new screens
			$menu_context = array();
			if ( strpos( $menu_slug, 'post_type=' ) !== false ) {
				preg_match( '/post_type=([a-z0-9_-]+)/i', $menu_slug, $matches );
				if ( ! empty( $matches[1] ) ) {
					$post_type      = $matches[1];
					$menu_context[] = 'edit-' . $post_type;
					// List screen (e.g., edit-product)
					$menu_context[] = $post_type . '-edit';
					// Edit screen (e.g., product-edit)
					$menu_context[] = $post_type . '-new';
					// New screen (e.g., product-new)
				}
			}

			// Build command array.
			// Lower priority for contextual navigation commands (appears below post edit & search commands)
			// Contextual post commands have priority ~10, search has ~8, so we use 5
			$menu_priority = ! empty( $menu_context ) ? 5 : $priority--;

			// Generate aliases for top-level menus
			$menu_aliases = generate_navigation_aliases( $menu_title );

			$menu_command = array(
				'id'          => $command_id,
				'title'       => $menu_title,
				/* translators: %s: Menu item title */
				'description' => sprintf( __( 'Navigate to %s', 'commandify' ), $menu_title ),
				'type'        => 'navigation',
				'callback'    => $menu_url,
				'category'    => 'navigation',
				'icon'        => $icon_class,
				'keywords'    => array_unique( $keywords ),
				'capability'  => $menu_capability,
				'priority'    => $menu_priority,
				'aliases'     => $menu_aliases, // Phase 1: Fuzzy search aliases
			);

			// Only add context if it has values.
			if ( ! empty( $menu_context ) ) {
				$menu_command['context'] = $menu_context;
			}

			// Register top-level menu without submenus.
			commandify_register_command( $menu_command );
		}//end if
	}//end foreach
}
