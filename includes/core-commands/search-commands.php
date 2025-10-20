<?php
namespace WpRigel\Commandify;

defined('ABSPATH') || exit;

// Search Posts
commandify_register_command([
    'id' => 'search-posts',
    'title' => __('Search Posts', 'commandify'),
    'description' => __('Find posts by title or content', 'commandify'),
    'type' => 'search',
    'callback' => 'WpRigel\Commandify\search_posts_callback',
    'category' => 'content',
    'icon' => 'dashicons-admin-post',
    'keywords' => ['search', 'posts', 'find', 'articles'],
    'capability' => 'edit_posts',
    'priority' => 70,
    'placeholder' => __('Search posts...', 'commandify'),
    'min_chars' => 2
]);

// Search Pages
commandify_register_command([
    'id' => 'search-pages',
    'title' => __('Search Pages', 'commandify'),
    'description' => __('Find pages by title or content', 'commandify'),
    'type' => 'search',
    'callback' => 'WpRigel\Commandify\search_pages_callback',
    'category' => 'content',
    'icon' => 'dashicons-admin-page',
    'keywords' => ['search', 'pages', 'find'],
    'capability' => 'edit_pages',
    'priority' => 65,
    'placeholder' => __('Search pages...', 'commandify'),
    'min_chars' => 2
]);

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
    'min_chars' => 2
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
    'min_chars' => 2
]);

// Callback functions
function search_posts_callback($query, $context) {
    $args = [
        's' => sanitize_text_field($query),
        'post_type' => 'post',
        'post_status' => 'any',
        'posts_per_page' => 10,
        'orderby' => 'relevance'
    ];

    $posts = get_posts($args);
    $results = [];

    foreach ($posts as $post) {
        $status_text = ucfirst($post->post_status);
        $date_text = get_the_date('M j, Y', $post);

        $results[] = [
            'id' => 'post-' . $post->ID,
            'title' => $post->post_title ?: __('(No title)', 'commandify'),
            'description' => sprintf(__('%s • %s • %s', 'commandify'), $status_text, $date_text, get_the_author_meta('display_name', $post->post_author)),
            'type' => 'submenu',
            'icon' => 'dashicons-admin-post',
            'category' => 'posts',
            'actions' => [
                [
                    'id' => 'edit-post-' . $post->ID,
                    'title' => __('Edit', 'commandify'),
                    'type' => 'navigation',
                    'callback' => get_edit_post_link($post->ID, 'raw'),
                    'icon' => 'dashicons-edit'
                ],
                [
                    'id' => 'view-post-' . $post->ID,
                    'title' => __('View', 'commandify'),
                    'type' => 'navigation',
                    'callback' => get_permalink($post->ID),
                    'icon' => 'dashicons-visibility'
                ],
                [
                    'id' => 'trash-post-' . $post->ID,
                    'title' => $post->post_status === 'trash' ? __('Delete Permanently', 'commandify') : __('Move to Trash', 'commandify'),
                    'type' => 'action',
                    'icon' => 'dashicons-trash',
                    'has_dynamic_callback' => true,
                    'confirm' => $post->post_status === 'trash' ? [
                        'message' => __('Permanently delete this post?', 'commandify'),
                        'destructive' => true
                    ] : false
                ]
            ]
        ];
    }

    return $results;
}

function search_pages_callback($query, $context) {
    $args = [
        's' => sanitize_text_field($query),
        'post_type' => 'page',
        'post_status' => 'any',
        'posts_per_page' => 10,
        'orderby' => 'relevance'
    ];

    $pages = get_posts($args);
    $results = [];

    foreach ($pages as $page) {
        $status_text = ucfirst($page->post_status);
        $date_text = get_the_date('M j, Y', $page);

        $results[] = [
            'id' => 'page-' . $page->ID,
            'title' => $page->post_title ?: __('(No title)', 'commandify'),
            'description' => sprintf(__('%s • %s', 'commandify'), $status_text, $date_text),
            'type' => 'submenu',
            'icon' => 'dashicons-admin-page',
            'category' => 'pages',
            'actions' => [
                [
                    'id' => 'edit-page-' . $page->ID,
                    'title' => __('Edit', 'commandify'),
                    'type' => 'navigation',
                    'callback' => get_edit_post_link($page->ID, 'raw'),
                    'icon' => 'dashicons-edit'
                ],
                [
                    'id' => 'view-page-' . $page->ID,
                    'title' => __('View', 'commandify'),
                    'type' => 'navigation',
                    'callback' => get_permalink($page->ID),
                    'icon' => 'dashicons-visibility'
                ],
                [
                    'id' => 'trash-page-' . $page->ID,
                    'title' => $page->post_status === 'trash' ? __('Delete Permanently', 'commandify') : __('Move to Trash', 'commandify'),
                    'type' => 'action',
                    'icon' => 'dashicons-trash',
                    'has_dynamic_callback' => true,
                    'confirm' => $page->post_status === 'trash' ? [
                        'message' => __('Permanently delete this page?', 'commandify'),
                        'destructive' => true
                    ] : false
                ]
            ]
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

