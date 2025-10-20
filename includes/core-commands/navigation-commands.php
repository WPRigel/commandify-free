<?php
namespace WpRigel\Commandify;

defined('ABSPATH') || exit;

/**
 * Cache the admin menu for use in REST API context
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
 * This needs to run after admin_menu has fired to access the global menu
 */
add_action('commandify_register_commands', function() {
    global $menu, $submenu;

    // If menu is empty (REST API context), try to get from cache
    if (empty($menu)) {
        $cached_menu = get_transient('commandify_menu_data');
        if ($cached_menu) {
            $menu = $cached_menu['menu'];
            $submenu = $cached_menu['submenu'];
        } else {
            // No menu available, skip navigation commands
            return;
        }
    }

    $priority = 100;

    foreach ($menu as $menu_key => $menu_item) {
        // Skip separators and invalid items
        if (empty($menu_item[0]) || strpos($menu_item[0], 'separator') !== false) {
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

        // Skip if user doesn't have capability
        if (!current_user_can($menu_capability)) {
            continue;
        }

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
        $command_id = 'nav-' . sanitize_title($menu_slug);

        // Extract keywords from menu title
        $title_words = explode(' ', strtolower($menu_title));
        $keywords = array_merge(['go to', 'navigate'], $title_words);

        // Check if this menu has submenus
        $has_submenu = isset($submenu[$menu_slug]) && !empty($submenu[$menu_slug]);

        if ($has_submenu) {
            // Register submenus with parent → child format
            foreach ($submenu[$menu_slug] as $submenu_item) {
                $submenu_title_raw = $submenu_item[0];
                // Remove all span tags (update badges, counts, etc.) BEFORE stripping tags
                $submenu_title_raw = preg_replace('/<span[^>]*>.*?<\/span>/is', '', $submenu_title_raw);
                $submenu_title = wp_strip_all_tags($submenu_title_raw);
                $submenu_title = trim($submenu_title);

                $submenu_capability = $submenu_item[1] ?? 'read';
                $submenu_slug = $submenu_item[2] ?? '';

                // Skip if user doesn't have capability
                if (!current_user_can($submenu_capability)) {
                    continue;
                }

                // Build submenu URL
                if (strpos($submenu_slug, '.php') !== false) {
                    $submenu_url = admin_url($submenu_slug);
                } else {
                    $submenu_url = admin_url('admin.php?page=' . $submenu_slug);
                }

                // Hierarchical title format: "Parent → Child"
                $hierarchical_title = $menu_title . ' → ' . $submenu_title;

                // Generate command ID
                $submenu_command_id = 'nav-' . sanitize_title($menu_slug . '-' . $submenu_slug);

                // Extract keywords from both parent and submenu titles
                $submenu_keywords = array_merge(
                    ['go to', 'navigate'],
                    explode(' ', strtolower($menu_title)),
                    explode(' ', strtolower($submenu_title))
                );

                // Register submenu command
                commandify_register_command([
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
                ]);
            }
        } else {
            // Register top-level menu without submenus
            commandify_register_command([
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
            ]);
        }
    }
}, 20);

