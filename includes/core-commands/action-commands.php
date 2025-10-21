<?php
namespace WpRigel\Commandify;

defined('ABSPATH') || exit;

/**
 * Register action commands
 * Hooks into commandify_register_commands at priority 30 (after search and navigation)
 */
add_action('commandify_register_commands', function() {
    // Clear Cache
    commandify_register_command([
        'id' => 'clear-cache',
        'title' => __('Clear Cache', 'commandify'),
        'description' => __('Clear all WordPress caches', 'commandify'),
        'type' => 'action',
        'callback' => function($context) {
            $before = wp_cache_get_last_changed('posts');
            wp_cache_flush();
            $after = wp_cache_get_last_changed('posts');

            return [
                'success' => true,
                'message' => __('All caches cleared successfully! Object cache, transients, and opcache flushed.', 'commandify'),
                'data' => [
                    'timestamp' => current_time('mysql')
                ]
            ];
        },
        'category' => 'tools',
        'icon' => 'dashicons-update',
        'keywords' => ['cache', 'clear', 'flush', 'performance'],
        'capability' => 'manage_options',
        'priority' => 30,
        'loading_message' => __('Clearing cache...', 'commandify')
    ]);

    // Check for Updates
    commandify_register_command([
        'id' => 'check-updates',
        'title' => __('Check for Updates', 'commandify'),
        'description' => __('Check for WordPress, plugin, and theme updates', 'commandify'),
        'type' => 'action',
        'callback' => function($context) {
            wp_update_plugins();
            wp_update_themes();
            wp_version_check();

            $update_plugins = get_site_transient('update_plugins');
            $update_themes = get_site_transient('update_themes');
            $update_core = get_site_transient('update_core');

            $plugin_updates = !empty($update_plugins->response) ? count($update_plugins->response) : 0;
            $theme_updates = !empty($update_themes->response) ? count($update_themes->response) : 0;
            $core_updates = !empty($update_core->updates) && isset($update_core->updates[0]) ? 1 : 0;

            $total = $plugin_updates + $theme_updates + $core_updates;

            $message_parts = [];
            if ($core_updates > 0) {
                $message_parts[] = sprintf(__('%d WordPress update', 'commandify'), $core_updates);
            }
            if ($plugin_updates > 0) {
                $message_parts[] = sprintf(__('%d plugin update(s)', 'commandify'), $plugin_updates);
            }
            if ($theme_updates > 0) {
                $message_parts[] = sprintf(__('%d theme update(s)', 'commandify'), $theme_updates);
            }

            $message = $total > 0
                ? sprintf(__('Found: %s', 'commandify'), implode(', ', $message_parts))
                : __('Everything is up to date!', 'commandify');

            return [
                'success' => true,
                'message' => $message,
                'data' => [
                    'total' => $total,
                    'plugin_updates' => $plugin_updates,
                    'theme_updates' => $theme_updates,
                    'core_updates' => $core_updates
                ]
            ];
        },
        'category' => 'tools',
        'icon' => 'dashicons-update',
        'keywords' => ['updates', 'check', 'upgrade', 'version'],
        'capability' => 'update_plugins',
        'priority' => 25,
        'loading_message' => __('Checking for updates...', 'commandify')
    ]);

    // Empty Trash
    commandify_register_command([
        'id' => 'empty-trash',
        'title' => __('Empty Trash', 'commandify'),
        'description' => __('Permanently delete all trashed items', 'commandify'),
        'type' => 'action',
        'callback' => function($context) {
            global $wpdb;

            $counts = [
                'posts' => 0,
                'pages' => 0,
                'comments' => 0
            ];

            // Get all trashed posts and pages
            $posts = $wpdb->get_results("SELECT ID, post_type FROM {$wpdb->posts} WHERE post_status = 'trash'");

            foreach ($posts as $post) {
                if (wp_delete_post($post->ID, true)) {
                    if ($post->post_type === 'post') {
                        $counts['posts']++;
                    } elseif ($post->post_type === 'page') {
                        $counts['pages']++;
                    }
                }
            }

            // Get trashed comments
            $comments = $wpdb->get_results("SELECT comment_ID FROM {$wpdb->comments} WHERE comment_approved = 'trash'");
            foreach ($comments as $comment) {
                if (wp_delete_comment($comment->comment_ID, true)) {
                    $counts['comments']++;
                }
            }

            $total = array_sum($counts);
            $details = [];
            if ($counts['posts'] > 0) $details[] = sprintf(__('%d post(s)', 'commandify'), $counts['posts']);
            if ($counts['pages'] > 0) $details[] = sprintf(__('%d page(s)', 'commandify'), $counts['pages']);
            if ($counts['comments'] > 0) $details[] = sprintf(__('%d comment(s)', 'commandify'), $counts['comments']);

            $message = $total > 0
                ? sprintf(__('Permanently deleted: %s', 'commandify'), implode(', ', $details))
                : __('Trash is already empty', 'commandify');

            return [
                'success' => true,
                'message' => $message,
                'data' => [
                    'total' => $total,
                    'breakdown' => $counts
                ]
            ];
        },
        'category' => 'tools',
        'icon' => 'dashicons-trash',
        'keywords' => ['trash', 'empty', 'delete', 'clean'],
        'capability' => 'delete_posts',
        'priority' => 20,
        'loading_message' => __('Emptying trash...', 'commandify'),
        'confirm' => [
            'title' => __('Empty Trash?', 'commandify'),
            'message' => __('This will permanently delete all items in the trash. This action cannot be undone.', 'commandify'),
            'confirm_text' => __('Empty Trash', 'commandify'),
            'cancel_text' => __('Cancel', 'commandify'),
            'destructive' => true
        ]
    ]);
});

