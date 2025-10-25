<?php
namespace WpRigel\Commandify;

use Composer\Installers\ElggInstaller;

defined('ABSPATH') || exit;

/**
 * Build a minimal WordPress menu programmatically
 * Used when the real menu isn't available (no cache, REST/CLI context)
 */
function build_minimal_wordpress_menu() {
    $menu = [];
    $submenu = [];
    $post_types = get_post_types(['show_ui' => true], 'objects');

    // Dashboard
    $menu[2] = ['Dashboard', 'read', 'index.php', 'Dashboard', 'menu-dashboard', 'menu-top menu-icon-dashboard', 'dashicons-dashboard'];

    // Posts
    if (isset($post_types['post'])) {
        $menu[5] = ['Posts', 'edit_posts', 'edit.php', 'Posts', 'menu-posts', 'menu-top menu-icon-post', 'dashicons-admin-post'];
        $submenu['edit.php'] = [
            ['All Posts', 'edit_posts', 'edit.php'],
            ['Add New', 'edit_posts', 'post-new.php'],
            ['Categories', 'manage_categories', 'edit-tags.php?taxonomy=category'],
            ['Tags', 'manage_categories', 'edit-tags.php?taxonomy=post_tag'],
        ];
    }

    // Media
    $menu[10] = ['Media', 'upload_files', 'upload.php', 'Media', 'menu-media', 'menu-top menu-icon-media', 'dashicons-admin-media'];
    $submenu['upload.php'] = [
        ['Library', 'upload_files', 'upload.php'],
        ['Add New', 'upload_files', 'media-new.php'],
    ];

    // Pages
    if (isset($post_types['page'])) {
        $menu[20] = ['Pages', 'edit_pages', 'edit.php?post_type=page', 'Pages', 'menu-pages', 'menu-top menu-icon-page', 'dashicons-admin-page'];
        $submenu['edit.php?post_type=page'] = [
            ['All Pages', 'edit_pages', 'edit.php?post_type=page'],
            ['Add New', 'edit_pages', 'post-new.php?post_type=page'],
        ];
    }

    // Comments
    $menu[25] = ['Comments', 'edit_posts', 'edit-comments.php', 'Comments', 'menu-comments', 'menu-top menu-icon-comments', 'dashicons-admin-comments'];

    // Custom Post Types
    $position = 30;
    foreach ($post_types as $post_type => $post_type_obj) {
        if (in_array($post_type, ['post', 'page', 'attachment'])) {
            continue;
        }

        if (isset($post_type_obj->show_in_menu) && $post_type_obj->show_in_menu === false) {
            continue;
        }

        $menu_slug = 'edit.php?post_type=' . $post_type;
        $menu[$position] = [
            $post_type_obj->labels->name,
            $post_type_obj->cap->edit_posts,
            $menu_slug,
            $post_type_obj->labels->name,
            'menu-' . $post_type,
            'menu-top',
            $post_type_obj->menu_icon ?: 'dashicons-admin-post'
        ];

        $submenu[$menu_slug] = [
            ['All ' . $post_type_obj->labels->name, $post_type_obj->cap->edit_posts, $menu_slug],
            ['Add New', $post_type_obj->cap->create_posts ?? $post_type_obj->cap->edit_posts, 'post-new.php?post_type=' . $post_type],
        ];

        $position += 5;
    }

    // Users
    $menu[70] = ['Users', 'list_users', 'users.php', 'Users', 'menu-users', 'menu-top menu-icon-users', 'dashicons-admin-users'];
    $submenu['users.php'] = [
        ['All Users', 'list_users', 'users.php'],
        ['Add New', 'create_users', 'user-new.php'],
        ['Profile', 'read', 'profile.php'],
    ];

    // Tools
    $menu[75] = ['Tools', 'edit_posts', 'tools.php', 'Tools', 'menu-tools', 'menu-top menu-icon-tools', 'dashicons-admin-tools'];
    $submenu['tools.php'] = [
        ['Available Tools', 'edit_posts', 'tools.php'],
        ['Import', 'import', 'import.php'],
        ['Export', 'export', 'export.php'],
    ];

    // Settings
    $menu[80] = ['Settings', 'manage_options', 'options-general.php', 'Settings', 'menu-settings', 'menu-top menu-icon-settings', 'dashicons-admin-settings'];
    $submenu['options-general.php'] = [
        ['General', 'manage_options', 'options-general.php'],
        ['Writing', 'manage_options', 'options-writing.php'],
        ['Reading', 'manage_options', 'options-reading.php'],
        ['Discussion', 'manage_options', 'options-discussion.php'],
        ['Media', 'manage_options', 'options-media.php'],
        ['Permalinks', 'manage_options', 'options-permalink.php'],
        ['Privacy', 'manage_privacy_options', 'options-privacy.php'],
    ];

    return ['menu' => $menu, 'submenu' => $submenu];
}

/**
 * Store admin menu data for later use in REST API context
 * This runs on admin_menu at high priority to capture the complete menu
 */
add_action('admin_menu', function() {
    global $menu, $submenu;

    if (!empty($menu)) {
        set_transient('commandify_menu_data', [
            'menu' => $menu,
            'submenu' => $submenu
        ], HOUR_IN_SECONDS);
    }
}, 9999);

/**
 * Register WordPress admin menu as navigation commands
 * This hooks into commandify_register_commands which is fired from Registry::load_commands()
 * Priority 20 ensures it runs after early commands but before late commands
 */
add_action('commandify_register_commands', function() {
    global $menu, $submenu;

    // Strategy: Always ensure we have a complete menu structure
    // 1. If global menu exists (admin context), use it
    // 2. If empty, check cache from previous admin page load
    // 3. If cache also empty, build a minimal menu programmatically

    // Use local variables to avoid modifying globals
    $current_menu = null;
    $current_submenu = null;

    if (!empty($menu)) {
        // Use global menu (admin context)
        $current_menu = $menu;
        $current_submenu = $submenu;
    } else {
        // Try cache first
        $cached_menu = get_transient('commandify_menu_data');
        if ($cached_menu && !empty($cached_menu['menu'])) {
            $current_menu = $cached_menu['menu'];
            $current_submenu = $cached_menu['submenu'];
        } else {
            // Cache is empty - build a minimal but useful menu programmatically
            // This provides basic navigation even if admin hasn't been visited yet
            $built_menu = build_minimal_wordpress_menu();
            $current_menu = $built_menu['menu'];
            $current_submenu = $built_menu['submenu'];

            // Cache it for next time
            if (!empty($current_menu)) {
                set_transient('commandify_menu_data', [
                    'menu' => $current_menu,
                    'submenu' => $current_submenu
                ], HOUR_IN_SECONDS);
            }
        }
    }

    // If still empty, skip
    if (empty($current_menu)) {
        return;
    }

    $priority = 100;

    foreach ($current_menu as $menu_item) {
        // Skip separators and invalid items
        if (empty($menu_item[0]) || strpos($menu_item[0], 'separator') !== false) {
            continue;
        }

		// Check if has capablities for the menu item
		if ( ! empty( $menu_item[1] ) && !current_user_can($menu_item[1])) {
			continue;
		}

        // Extract menu data
        $menu_title_raw = $menu_item[0];
        // Remove all span tags (update badges, counts, etc.) BEFORE stripping tags
        $menu_title_raw = preg_replace('/<span[^>]*>.*?<\/span>/is', '', $menu_title_raw);
        $menu_title = wp_strip_all_tags($menu_title_raw);
        $menu_title = trim($menu_title);

        $menu_capability = $menu_item[1] ?? 'read';
        $menu_slug = $menu_item[2] ?? '';
        $menu_icon = $menu_item[6] ?? 'dashicons-admin-generic';

        // Build menu URL
        $menu_url = menu_page_url($menu_slug, false);

        // Extract icon class (handle both dashicons and custom icons)
        if (strpos($menu_icon, 'dashicons-') === 0) {
            $icon_class = $menu_icon;
        } elseif (strpos($menu_icon, 'data:image') === 0 || strpos($menu_icon, 'http') === 0) {
            $icon_class = $menu_icon; // Keep full URL for images
        } else {
            $icon_class = 'dashicons-admin-generic';
        }

        // Generate command ID from slug
        $command_id = str_replace(['_', ' '], '-', 'nav-' . sanitize_title($menu_slug) );

        // Extract keywords from menu title
        $title_words = explode(' ', strtolower($menu_title));
        $keywords = array_merge(['go to', 'navigate'], $title_words);

        // Check if this menu has submenus
        $has_submenu = isset($current_submenu[$menu_slug]) && !empty($current_submenu[$menu_slug]);

        if ($has_submenu) {
            // Register submenus with parent → child format
            foreach ($current_submenu[$menu_slug] as $submenu_item) {
                $submenu_title_raw = $submenu_item[0];
                // Remove all span tags (update badges, counts, etc.) BEFORE stripping tags
                $submenu_title_raw = preg_replace('/<span[^>]*>.*?<\/span>/is', '', $submenu_title_raw);
                $submenu_title = wp_strip_all_tags($submenu_title_raw);
                $submenu_title = trim($submenu_title);

                $submenu_capability = $submenu_item[1] ?? 'read';
                $submenu_slug = $submenu_item[2] ?? '';

                // Build submenu URL
                if (strpos($submenu_slug, '.php') !== false) {
                    $submenu_url = admin_url($submenu_slug);
                } else {
                    $submenu_url = admin_url('admin.php?page=' . $submenu_slug);
                }

                // Hierarchical title format: "Parent → Child"
                $hierarchical_title = $menu_title . ' → ' . $submenu_title;

                // Generate command ID only allowed characters are letters, numbers, and hyphens.
                $submenu_command_id = str_replace(['_', ' '], '-', 'nav-' . sanitize_title($menu_slug . '-' . $submenu_slug) );

                // Extract keywords from both parent and submenu titles
                $submenu_keywords = array_merge(
					['go to', 'navigate'],
                    explode(' ', strtolower($menu_title)),
                    explode(' ', strtolower($submenu_title))
                );

                // Determine context for this submenu based on its purpose
                $submenu_context = [];

                // "Add New", "Add Post", "Add Page" etc. submenus should appear on list screens
                if (stripos($submenu_title, 'Add New') !== false ||
                    stripos($submenu_title, 'Add Post') !== false ||
                    stripos($submenu_title, 'Add Page') !== false ||
                    stripos($submenu_title, 'Add ') === 0) {

                    // Extract post type from menu slug
                    if (strpos($menu_slug, 'post_type=') !== false) {
                        preg_match('/post_type=([a-z0-9_-]+)/i', $menu_slug, $matches);
                        if (!empty($matches[1])) {
                            $submenu_context[] = 'edit-' . $matches[1]; // e.g., edit-page
                        }
                    } elseif ($menu_slug === 'edit.php') {
                        $submenu_context[] = 'edit-post'; // Posts list page
                    } elseif ($menu_slug === 'upload.php') {
                        $submenu_context[] = 'upload'; // Media library
                    } elseif ($menu_slug === 'users.php') {
                        $submenu_context[] = 'users'; // Users list page
                    }
                }

                // "All X" submenus should appear on edit/new screens
                if (stripos($submenu_title, 'All ') === 0) {
                    // Extract post type from menu slug
                    if (strpos($menu_slug, 'post_type=') !== false) {
                        preg_match('/post_type=([a-z0-9_-]+)/i', $menu_slug, $matches);
                        if (!empty($matches[1])) {
                            $post_type = $matches[1];
                            $submenu_context[] = $post_type; // e.g., page (edit screen)
                            $submenu_context[] = $post_type . '-new'; // e.g., page-new
                        }
                    } elseif ($menu_slug === 'edit.php') {
                        $submenu_context[] = 'post'; // Post edit screen
                        $submenu_context[] = 'post-new'; // New post screen
                    } elseif ($menu_slug === 'upload.php') {
                        $submenu_context[] = 'attachment'; // Media edit
                    } elseif ($menu_slug === 'users.php') {
                        $submenu_context[] = 'user-edit'; // User edit
                        $submenu_context[] = 'user-new'; // New user
                    }
                }

                // Build command array
                $submenu_command = [
                    'id' => $submenu_command_id,
                    'title' => $hierarchical_title,
                    'description' => sprintf(__('Navigate to %s', 'commandify'), $submenu_title),
                    'type' => 'navigation',
                    'callback' => $submenu_url,
                    'category' => 'navigation',
                    'icon' => $icon_class,
                    'keywords' => array_unique($submenu_keywords),
                    'capability' => $submenu_capability,
                    'priority' => $priority--
                ];

                // Only add context if it has values (don't add empty arrays)
                if (!empty($submenu_context)) {
                    $submenu_command['context'] = $submenu_context;
                }

                // Register submenu command
                commandify_register_command($submenu_command);
            }
        } else {
            // Determine context for top-level menus
            // For custom post types, the top-level menu goes to the list page,
            // so it should be contextual on edit/new screens
            $menu_context = [];
            if (strpos($menu_slug, 'post_type=') !== false) {
                preg_match('/post_type=([a-z0-9_-]+)/i', $menu_slug, $matches);
                if (!empty($matches[1])) {
                    $post_type = $matches[1];
                    $menu_context[] = $post_type; // Edit screen (e.g., ap_announcement)
                    $menu_context[] = $post_type . '-new'; // New screen (e.g., ap_announcement-new)
                }
            }

            // Build command array
            $menu_command = [
                'id' => $command_id,
                'title' => $menu_title,
                'description' => sprintf(__('Navigate to %s', 'commandify'), $menu_title),
                'type' => 'navigation',
                'callback' => $menu_url,
                'category' => 'navigation',
                'icon' => $icon_class,
                'keywords' => array_unique($keywords),
                'capability' => $menu_capability,
                'priority' => $priority--
            ];

            // Only add context if it has values
            if (!empty($menu_context)) {
                $menu_command['context'] = $menu_context;
            }

            // Register top-level menu without submenus
            commandify_register_command($menu_command);
        }
    }

}, 20);

