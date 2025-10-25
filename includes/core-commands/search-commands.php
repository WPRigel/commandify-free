<?php
namespace WpRigel\Commandify;

defined('ABSPATH') || exit;

/**
 * Register search commands for all post types and other content
 * Hooks into commandify_register_commands at priority 10 (before navigation at 20)
 */
add_action('commandify_register_commands', function() {
    // Register search commands for all public post types dynamically
    $post_types = get_post_types(['show_ui' => true, 'show_in_menu' => true], 'objects');

    foreach ($post_types as $post_type) {
        // Skip attachments as we handle them separately
        if ($post_type->name === 'attachment') {
            continue;
        }

        // Get post type labels
        $label = $post_type->labels->name;
        $singular = $post_type->labels->singular_name;

        // Determine icon
        $icon = 'dashicons-admin-post';
        if (isset($post_type->menu_icon) && !empty($post_type->menu_icon)) {
            $icon = $post_type->menu_icon;
        } elseif ($post_type->name === 'post') {
            $icon = 'dashicons-admin-post';
        } elseif ($post_type->name === 'page') {
            $icon = 'dashicons-admin-page';
        }

        // Determine capability
        $capability = $post_type->cap->edit_posts ?? 'edit_posts';

        // Build keywords
        $keywords = ['search', 'find'];
        $keywords[] = strtolower($label);
        $keywords[] = strtolower($singular);
        if ($post_type->name === 'post') {
            $keywords[] = 'articles';
            $keywords[] = 'blog';
        }

        // Determine priority
        $priority = 50;
        if ($post_type->name === 'post') {
            $priority = 70;
        } elseif ($post_type->name === 'page') {
            $priority = 65;
        }

        // Determine context screens where this search is contextually relevant
        $search_context = [
            'edit-' . $post_type->name,  // List screen (e.g., edit-post)
            $post_type->name,             // Edit screen (e.g., post)
            $post_type->name === 'post' ? 'post-new' : $post_type->name . '-new'  // New screen
        ];

        commandify_register_command([
            'id' => 'search-' . $post_type->name,
            'title' => sprintf(__('Search %s', 'commandify'), $label),
            'description' => sprintf(__('Find %s by title or content', 'commandify'), strtolower($label)),
            'type' => 'search',
            'callback' => function($query, $context) use ($post_type) {
                return search_post_type_callback($query, $context, $post_type->name);
            },
            'category' => 'content',
            'icon' => $icon,
            'keywords' => $keywords,
            'capability' => $capability,
            'priority' => $priority,
            'placeholder' => sprintf(__('Search %s...', 'commandify'), strtolower($label)),
            'min_chars' => 2,
            'context' => $search_context
        ]);
    }

    // Search Users
    commandify_register_command([
        'id' => 'search-users',
        'title' => __('Search Users', 'commandify'),
        'description' => __('Find users by name or email', 'commandify'),
        'type' => 'search',
        'callback' => 'WpRigel\Commandify\search_users_callback',
        'category' => 'users',
        'icon' => 'dashicons-admin-users',
        'keywords' => ['search', 'users', 'find', 'people'],
        'capability' => 'list_users',
        'priority' => 60,
        'placeholder' => __('Search users...', 'commandify'),
        'min_chars' => 2,
        'context' => ['users', 'user-edit', 'user-new']
    ]);

    // Search Media
    commandify_register_command([
        'id' => 'search-media',
        'title' => __('Search Media', 'commandify'),
        'description' => __('Find media files by name', 'commandify'),
        'type' => 'search',
        'callback' => 'WpRigel\Commandify\search_media_callback',
        'category' => 'content',
        'icon' => 'dashicons-admin-media',
        'keywords' => ['search', 'media', 'find', 'images', 'files'],
        'capability' => 'upload_files',
        'priority' => 55,
        'placeholder' => __('Search media...', 'commandify'),
        'min_chars' => 2,
        'context' => ['upload', 'attachment']
    ]);
}, 10);

// Unified callback function for all post types
function search_post_type_callback($query, $context, $post_type_name) {
    $post_type_obj = get_post_type_object($post_type_name);
    if (!$post_type_obj) {
        return [];
    }

    $args = [
        's' => sanitize_text_field($query),
        'post_type' => $post_type_name,
        'post_status' => 'any',
        'posts_per_page' => 10,
        'orderby' => 'relevance'
    ];

    $posts = get_posts($args);
    $results = [];

    // Get icon
    $icon = 'dashicons-admin-post';
    if (isset($post_type_obj->menu_icon) && !empty($post_type_obj->menu_icon)) {
        $icon = $post_type_obj->menu_icon;
    } elseif ($post_type_name === 'page') {
        $icon = 'dashicons-admin-page';
    }

    foreach ($posts as $post) {
        $status_text = ucfirst($post->post_status);
        $date_text = get_the_date('M j, Y', $post);

        $description_parts = [$status_text, $date_text];
        if ($post_type_name === 'post') {
            $description_parts[] = get_the_author_meta('display_name', $post->post_author);
        }

        $actions = [
            [
                'id' => 'edit-' . $post_type_name . '-' . $post->ID,
                'title' => __('Edit', 'commandify'),
                'type' => 'navigation',
                'callback' => get_edit_post_link($post->ID, 'raw'),
                'icon' => 'dashicons-edit'
            ]
        ];

        // Add view action if post type is publicly viewable
        if ($post_type_obj->public && get_permalink($post->ID)) {
            $actions[] = [
                'id' => 'view-' . $post_type_name . '-' . $post->ID,
                'title' => __('View', 'commandify'),
                'type' => 'navigation',
                'callback' => get_permalink($post->ID),
                'icon' => 'dashicons-visibility'
            ];
        }

        // Add trash/delete action
        $actions[] = [
            'id' => 'trash-' . $post_type_name . '-' . $post->ID,
            'title' => $post->post_status === 'trash' ? __('Delete Permanently', 'commandify') : __('Move to Trash', 'commandify'),
            'type' => 'action',
            'icon' => 'dashicons-trash',
            'has_dynamic_callback' => true,
            'confirm' => $post->post_status === 'trash' ? [
                'message' => sprintf(__('Permanently delete this %s?', 'commandify'), strtolower($post_type_obj->labels->singular_name)),
                'destructive' => true
            ] : false
        ];

        $results[] = [
            'id' => $post_type_name . '-' . $post->ID,
            'title' => $post->post_title ?: __('(No title)', 'commandify'),
            'description' => implode(' • ', $description_parts),
            'type' => 'submenu',
            'icon' => $icon,
            'category' => $post_type_name,
            'actions' => $actions
        ];
    }

    return $results;
}

function search_users_callback($query, $context) {
    $args = [
        'search' => '*' . sanitize_text_field($query) . '*',
        'number' => 10,
        'orderby' => 'display_name'
    ];

    $users = get_users($args);
    $results = [];

    foreach ($users as $user) {
        $roles_text = !empty($user->roles) ? ucfirst($user->roles[0]) : __('No role', 'commandify');

        $results[] = [
            'id' => 'user-' . $user->ID,
            'title' => $user->display_name,
            'description' => sprintf(__('%s • %s', 'commandify'), $user->user_email, $roles_text),
            'type' => 'submenu',
            'icon' => 'dashicons-admin-users',
            'category' => 'users',
            'actions' => [
                [
                    'id' => 'edit-user-' . $user->ID,
                    'title' => __('Edit Profile', 'commandify'),
                    'type' => 'navigation',
                    'callback' => get_edit_user_link($user->ID),
                    'icon' => 'dashicons-edit'
                ],
                [
                    'id' => 'view-user-posts-' . $user->ID,
                    'title' => __('View Posts', 'commandify'),
                    'type' => 'navigation',
                    'callback' => admin_url('edit.php?author=' . $user->ID),
                    'icon' => 'dashicons-admin-post'
                ],
                [
                    'id' => 'email-user-' . $user->ID,
                    'title' => __('Send Email', 'commandify'),
                    'type' => 'navigation',
                    'callback' => 'mailto:' . $user->user_email,
                    'icon' => 'dashicons-email'
                ]
            ]
        ];
    }

    return $results;
}

function search_media_callback($query, $context) {
    $args = [
        's' => sanitize_text_field($query),
        'post_type' => 'attachment',
        'post_status' => 'any',
        'posts_per_page' => 10
    ];

    $attachments = get_posts($args);
    $results = [];

    foreach ($attachments as $attachment) {
        $file = get_attached_file($attachment->ID);
        $filename = basename($file);
        $filesize = file_exists($file) ? size_format(filesize($file)) : '';
        $mime_type = get_post_mime_type($attachment->ID);

        $results[] = [
            'id' => 'media-' . $attachment->ID,
            'title' => $attachment->post_title ?: $filename,
            'description' => sprintf(__('%s • %s', 'commandify'), $filename, $filesize),
            'type' => 'submenu',
            'icon' => 'dashicons-admin-media',
            'category' => 'media',
            'actions' => [
                [
                    'id' => 'edit-media-' . $attachment->ID,
                    'title' => __('Edit', 'commandify'),
                    'type' => 'navigation',
                    'callback' => admin_url('post.php?post=' . $attachment->ID . '&action=edit'),
                    'icon' => 'dashicons-edit'
                ],
                [
                    'id' => 'view-media-' . $attachment->ID,
                    'title' => __('View', 'commandify'),
                    'type' => 'navigation',
                    'callback' => wp_get_attachment_url($attachment->ID),
                    'icon' => 'dashicons-visibility'
                ],
                [
                    'id' => 'delete-media-' . $attachment->ID,
                    'title' => __('Delete Permanently', 'commandify'),
                    'type' => 'action',
                    'icon' => 'dashicons-trash',
                    'has_dynamic_callback' => true,
                    'confirm' => [
                        'message' => __('Permanently delete this media file?', 'commandify'),
                        'destructive' => true
                    ]
                ]
            ]
        ];
    }

    return $results;
}

