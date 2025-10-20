<?php
namespace WpRigel\Commandify;

defined('ABSPATH') || exit;

// Dashboard
commandify_register_command([
    'id' => 'dashboard',
    'title' => __('Dashboard', 'commandify'),
    'description' => __('Go to dashboard home', 'commandify'),
    'type' => 'navigation',
    'callback' => admin_url(),
    'category' => 'navigation',
    'icon' => 'dashicons-dashboard',
    'keywords' => ['home', 'main'],
    'priority' => 100
]);

// Posts
commandify_register_command([
    'id' => 'create-post',
    'title' => __('Create New Post', 'commandify'),
    'description' => __('Create a new blog post', 'commandify'),
    'type' => 'navigation',
    'callback' => admin_url('post-new.php'),
    'category' => 'content',
    'icon' => 'dashicons-edit',
    'keywords' => ['new', 'post', 'create', 'write'],
    'capability' => 'edit_posts',
    'priority' => 90
]);

commandify_register_command([
    'id' => 'all-posts',
    'title' => __('All Posts', 'commandify'),
    'description' => __('View all blog posts', 'commandify'),
    'type' => 'navigation',
    'callback' => admin_url('edit.php'),
    'category' => 'content',
    'icon' => 'dashicons-admin-post',
    'keywords' => ['posts', 'blog', 'articles'],
    'capability' => 'edit_posts',
    'priority' => 85
]);

// Pages
commandify_register_command([
    'id' => 'create-page',
    'title' => __('Create New Page', 'commandify'),
    'description' => __('Create a new page', 'commandify'),
    'type' => 'navigation',
    'callback' => admin_url('post-new.php?post_type=page'),
    'category' => 'content',
    'icon' => 'dashicons-admin-page',
    'keywords' => ['new', 'page', 'create'],
    'capability' => 'edit_pages',
    'priority' => 80
]);

commandify_register_command([
    'id' => 'all-pages',
    'title' => __('All Pages', 'commandify'),
    'description' => __('View all pages', 'commandify'),
    'type' => 'navigation',
    'callback' => admin_url('edit.php?post_type=page'),
    'category' => 'content',
    'icon' => 'dashicons-admin-page',
    'keywords' => ['pages'],
    'capability' => 'edit_pages',
    'priority' => 75
]);

// Media
commandify_register_command([
    'id' => 'media-library',
    'title' => __('Media Library', 'commandify'),
    'description' => __('View all media files', 'commandify'),
    'type' => 'navigation',
    'callback' => admin_url('upload.php'),
    'category' => 'content',
    'icon' => 'dashicons-admin-media',
    'keywords' => ['media', 'images', 'files', 'library'],
    'capability' => 'upload_files',
    'priority' => 70
]);

commandify_register_command([
    'id' => 'add-media',
    'title' => __('Add New Media', 'commandify'),
    'description' => __('Upload new media files', 'commandify'),
    'type' => 'navigation',
    'callback' => admin_url('media-new.php'),
    'category' => 'content',
    'icon' => 'dashicons-upload',
    'keywords' => ['upload', 'media', 'files'],
    'capability' => 'upload_files',
    'priority' => 65
]);

// Users
commandify_register_command([
    'id' => 'all-users',
    'title' => __('All Users', 'commandify'),
    'description' => __('View all users', 'commandify'),
    'type' => 'navigation',
    'callback' => admin_url('users.php'),
    'category' => 'users',
    'icon' => 'dashicons-admin-users',
    'keywords' => ['users', 'people'],
    'capability' => 'list_users',
    'priority' => 60
]);

commandify_register_command([
    'id' => 'add-user',
    'title' => __('Add New User', 'commandify'),
    'description' => __('Create a new user', 'commandify'),
    'type' => 'navigation',
    'callback' => admin_url('user-new.php'),
    'category' => 'users',
    'icon' => 'dashicons-admin-users',
    'keywords' => ['user', 'new', 'create'],
    'capability' => 'create_users',
    'priority' => 55
]);

commandify_register_command([
    'id' => 'profile',
    'title' => __('Your Profile', 'commandify'),
    'description' => __('Edit your profile', 'commandify'),
    'type' => 'navigation',
    'callback' => admin_url('profile.php'),
    'category' => 'users',
    'icon' => 'dashicons-admin-users',
    'keywords' => ['profile', 'account', 'settings'],
    'priority' => 50
]);

// Plugins
commandify_register_command([
    'id' => 'plugins',
    'title' => __('Installed Plugins', 'commandify'),
    'description' => __('Manage installed plugins', 'commandify'),
    'type' => 'navigation',
    'callback' => admin_url('plugins.php'),
    'category' => 'system',
    'icon' => 'dashicons-admin-plugins',
    'keywords' => ['plugins', 'extensions'],
    'capability' => 'activate_plugins',
    'priority' => 45
]);

// Themes
commandify_register_command([
    'id' => 'themes',
    'title' => __('Themes', 'commandify'),
    'description' => __('Manage themes', 'commandify'),
    'type' => 'navigation',
    'callback' => admin_url('themes.php'),
    'category' => 'system',
    'icon' => 'dashicons-admin-appearance',
    'keywords' => ['themes', 'appearance', 'design'],
    'capability' => 'switch_themes',
    'priority' => 40
]);

// Settings
commandify_register_command([
    'id' => 'general-settings',
    'title' => __('General Settings', 'commandify'),
    'description' => __('Manage general site settings', 'commandify'),
    'type' => 'navigation',
    'callback' => admin_url('options-general.php'),
    'category' => 'settings',
    'icon' => 'dashicons-admin-settings',
    'keywords' => ['settings', 'configuration', 'general'],
    'capability' => 'manage_options',
    'priority' => 35
]);

