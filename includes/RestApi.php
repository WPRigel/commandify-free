<?php
namespace WpRigel\Commandify;

defined('ABSPATH') || exit;

class RestApi {

    private static $namespace = 'commandify/v1';

    public static function init() {
        add_action('rest_api_init', [__CLASS__, 'register_routes']);
    }

    public static function register_routes() {
        // GET commands
        register_rest_route(self::$namespace, '/commands', [
            'methods' => 'GET',
            'callback' => [__CLASS__, 'get_commands'],
            'permission_callback' => function() {
                return current_user_can('read');
            }
        ]);

        // GET search
        register_rest_route(self::$namespace, '/search', [
            'methods' => 'GET',
            'callback' => [__CLASS__, 'search_commands'],
            'permission_callback' => function() {
                return current_user_can('read');
            },
            'args' => [
                'query' => [
                    'required' => true,
                    'sanitize_callback' => 'sanitize_text_field'
                ]
            ]
        ]);

        // POST execute
        register_rest_route(self::$namespace, '/execute', [
            'methods' => 'POST',
            'callback' => [__CLASS__, 'execute_command'],
            'permission_callback' => [__CLASS__, 'verify_nonce'],
            'args' => [
                'command_id' => [
                    'required' => true,
                    'sanitize_callback' => 'sanitize_key'
                ]
            ]
        ]);

        // GET user preferences
        register_rest_route(self::$namespace, '/preferences', [
            'methods' => 'GET',
            'callback' => [__CLASS__, 'get_preferences'],
            'permission_callback' => function() {
                return is_user_logged_in();
            }
        ]);

        // POST update preferences
        register_rest_route(self::$namespace, '/preferences', [
            'methods' => 'POST',
            'callback' => [__CLASS__, 'update_preferences'],
            'permission_callback' => [__CLASS__, 'verify_nonce'],
            'args' => [
                'preferences' => [
                    'required' => true,
                    'type' => 'object'
                ]
            ]
        ]);
    }

    public static function get_commands($request) {
        // Check rate limit
        if (!self::check_rate_limit()) {
            return new \WP_Error('rate_limit_exceeded', 'Too many requests. Please wait.', ['status' => 429]);
        }

        $commands = Registry::get_instance()->get_commands();

        return rest_ensure_response([
            'data' => $commands,
            'total' => count($commands),
            'user_id' => get_current_user_id()
        ]);
    }

    public static function search_commands($request) {
        // Check rate limit
        if (!self::check_rate_limit()) {
            return new \WP_Error('rate_limit_exceeded', 'Too many requests. Please wait.', ['status' => 429]);
        }

        $query = $request->get_param('query');
        $commands = Registry::get_instance()->get_commands();

        if (empty($query)) {
            return rest_ensure_response([
                'results' => $commands,
                'query' => $query,
                'total_results' => count($commands)
            ]);
        }

        $results = [];
        $query_lower = strtolower(trim($query));

        foreach ($commands as $command) {
            $score_data = self::score_command($command, $query_lower);

            if ($score_data['score'] > 0) {
                $command['score'] = $score_data['score'];
                $command['matched_field'] = $score_data['matched_field'];
                $results[] = $command;
            }
        }

        // Sort by score descending
        usort($results, function($a, $b) {
            if ($a['score'] === $b['score']) {
                return $a['priority'] <=> $b['priority'];
            }
            return $b['score'] <=> $a['score'];
        });

        // Limit to 50 results
        $results = array_slice($results, 0, 50);

        return rest_ensure_response([
            'results' => $results,
            'query' => $query,
            'total_results' => count($results)
        ]);
    }

    public static function execute_command($request) {
        $command_id = $request->get_param('command_id');
        $context = $request->get_param('context') ?? [];
        $search_query = $request->get_param('search_query') ?? '';

        // Check for dynamic actions FIRST (these are not registered commands)
        if (strpos($command_id, 'trash-post-') === 0 ||
            strpos($command_id, 'trash-page-') === 0 ||
            strpos($command_id, 'delete-media-') === 0 ||
            strpos($command_id, 'install-plugin-') === 0 ||
            strpos($command_id, 'activate-plugin-') === 0 ||
            strpos($command_id, 'deactivate-plugin-') === 0 ||
            strpos($command_id, 'install-theme-') === 0 ||
            strpos($command_id, 'activate-theme-') === 0) {
            return self::handle_dynamic_action($command_id, $context);
        }

        // Now check for registered commands
        $command = Registry::get_instance()->get_command($command_id);

        if (!$command) {
            return new \WP_Error('command_not_found', 'Command not found', ['status' => 404]);
        }

        // Check capability
        $capability = $command['capability'];
        if (is_array($capability)) {
            $has_cap = false;
            foreach ($capability as $cap) {
                if (current_user_can($cap)) {
                    $has_cap = true;
                    break;
                }
            }
            if (!$has_cap) {
                return new \WP_Error('insufficient_permissions', 'You do not have permission to execute this command', ['status' => 403]);
            }
        } else {
            if (!current_user_can($capability)) {
                return new \WP_Error('insufficient_permissions', 'You do not have permission to execute this command', ['status' => 403]);
            }
        }

        // Handle search command type
        if ($command['type'] === 'search') {
            if (!isset($command['callback']) || !is_callable($command['callback'])) {
                return new \WP_Error('callback_failed', 'Search callback is not callable', ['status' => 500]);
            }

            try {
                $results = call_user_func($command['callback'], $search_query, $context);

                return rest_ensure_response([
                    'success' => true,
                    'results' => $results,
                    'query' => $search_query
                ]);
            } catch (\Exception $e) {
                return new \WP_Error('search_failed', $e->getMessage(), ['status' => 500]);
            }
        }

        // Execute action callback
        if (!isset($command['callback']) || !is_callable($command['callback'])) {
            return new \WP_Error('callback_failed', 'Command callback is not callable', ['status' => 500]);
        }

        do_action('commandify_before_execute', $command_id, $context);

        try {
            // Pass the full request object to callback so it can access all params
            $result = call_user_func($command['callback'], $request);

            do_action('commandify_after_execute', $command_id, $result, $context);

            // Hook for Pro features to track command execution
            do_action('commandify_command_executed', $command_id, $command);

            if (is_array($result)) {
                return rest_ensure_response($result);
            }

            return rest_ensure_response([
                'success' => true,
                'message' => 'Command executed successfully'
            ]);

        } catch (\Exception $e) {
            return new \WP_Error('callback_failed', $e->getMessage(), ['status' => 500]);
        }
    }

    public static function verify_nonce($request) {
        $nonce = $request->get_header('X-WP-Nonce');

        if (!$nonce || !wp_verify_nonce($nonce, 'wp_rest')) {
            return new \WP_Error('invalid_nonce', 'Invalid nonce', ['status' => 403]);
        }

        return current_user_can('read');
    }

    private static function score_command($command, $query_lower) {
        $title_lower = strtolower($command['title']);
        $description_lower = strtolower($command['description'] ?? '');
        $score = 0;
        $matched_field = null;

        // Exact match
        if ($title_lower === $query_lower) {
            $score = 100;
            $matched_field = 'title';
        }
        // Prefix match
        elseif (strpos($title_lower, $query_lower) === 0) {
            $score = 80;
            $matched_field = 'title';
        }
        // Contains in title
        elseif (strpos($title_lower, $query_lower) !== false) {
            $score = 60;
            $matched_field = 'title';
        }
        // Keyword match
        elseif (!empty($command['keywords'])) {
            foreach ($command['keywords'] as $keyword) {
                if (strpos(strtolower($keyword), $query_lower) !== false) {
                    $score = 40;
                    $matched_field = 'keyword';
                    break;
                }
            }
        }
        // Description match
        if ($score === 0 && strpos($description_lower, $query_lower) !== false) {
            $score = 30;
            $matched_field = 'description';
        }

        // Boost by priority
        if ($score > 0) {
            $score += ($command['priority'] ?? 0);
        }

        return [
            'score' => $score,
            'matched_field' => $matched_field
        ];
    }

    private static function check_rate_limit() {
        $user_id = get_current_user_id();
        $key = 'commandify_rate_limit_' . $user_id;
        $count = get_transient($key);

        if (false === $count) {
            set_transient($key, 1, 60);
            return true;
        }

        if ($count >= 100) {
            return false;
        }

        set_transient($key, $count + 1, 60);
        return true;
    }

    private static function handle_dynamic_action($command_id, $context) {
        // Extract post/media ID from command_id (for post/page/media actions)
        preg_match('/\-(\d+)$/', $command_id, $matches);
        $item_id = !empty($matches[1]) ? intval($matches[1]) : null;

        // Extract slug for plugins/themes (everything after the action prefix)
        $slug = null;
        if (strpos($command_id, 'install-plugin-') === 0) {
            $slug = substr($command_id, strlen('install-plugin-'));
        } elseif (strpos($command_id, 'activate-plugin-') === 0) {
            $slug = substr($command_id, strlen('activate-plugin-'));
        } elseif (strpos($command_id, 'deactivate-plugin-') === 0) {
            $slug = substr($command_id, strlen('deactivate-plugin-'));
        } elseif (strpos($command_id, 'install-theme-') === 0) {
            $slug = substr($command_id, strlen('install-theme-'));
        } elseif (strpos($command_id, 'activate-theme-') === 0) {
            $slug = substr($command_id, strlen('activate-theme-'));
        }

        // Handle trash/delete for any post type (dynamically)
        // Pattern: trash-{post_type}-{id}
        if (strpos($command_id, 'trash-') === 0 && $item_id) {
            // Extract post type from command_id
            preg_match('/^trash\-([a-z_\-]+)\-\d+$/', $command_id, $type_matches);
            $post_type = !empty($type_matches[1]) ? $type_matches[1] : 'post';

            // Get the post
            $post = get_post($item_id);
            if (!$post || $post->post_type !== $post_type) {
                return new \WP_Error('post_not_found', 'Item not found', ['status' => 404]);
            }

            // Check permissions
            if (!current_user_can('delete_post', $item_id)) {
                return new \WP_Error('insufficient_permissions', 'You do not have permission', ['status' => 403]);
            }

            // Get post type object for labels
            $post_type_obj = get_post_type_object($post_type);
            $label = $post_type_obj ? strtolower($post_type_obj->labels->singular_name) : 'item';

            if ($post->post_status === 'trash') {
                wp_delete_post($item_id, true);
                return rest_ensure_response([
                    'success' => true,
                    'message' => sprintf(__('%s deleted permanently', 'commandify'), ucfirst($label))
                ]);
            } else {
                wp_trash_post($item_id);
                return rest_ensure_response([
                    'success' => true,
                    'message' => sprintf(__('%s moved to trash', 'commandify'), ucfirst($label))
                ]);
            }
        }

        // Handle delete media
        if (strpos($command_id, 'delete-media-') === 0) {
            if (!current_user_can('delete_post', $item_id)) {
                return new \WP_Error('insufficient_permissions', 'You do not have permission', ['status' => 403]);
            }

            wp_delete_attachment($item_id, true);
            return rest_ensure_response(['success' => true, 'message' => __('Media deleted permanently', 'commandify')]);
        }

        // Handle plugin installation
        if (strpos($command_id, 'install-plugin-') === 0) {
            if (!current_user_can('install_plugins')) {
                return new \WP_Error('insufficient_permissions', 'You do not have permission', ['status' => 403]);
            }

            if (!$slug) {
                return new \WP_Error('invalid_slug', 'Invalid plugin slug', ['status' => 400]);
            }

            return self::install_plugin($slug);
        }

        // Handle plugin activation
        if (strpos($command_id, 'activate-plugin-') === 0) {
            if (!current_user_can('activate_plugins')) {
                return new \WP_Error('insufficient_permissions', 'You do not have permission', ['status' => 403]);
            }

            if (!$slug) {
                return new \WP_Error('invalid_slug', 'Invalid plugin slug', ['status' => 400]);
            }

            return self::activate_plugin($slug);
        }

        // Handle plugin deactivation
        if (strpos($command_id, 'deactivate-plugin-') === 0) {
            if (!current_user_can('activate_plugins')) {
                return new \WP_Error('insufficient_permissions', 'You do not have permission', ['status' => 403]);
            }

            if (!$slug) {
                return new \WP_Error('invalid_slug', 'Invalid plugin slug', ['status' => 400]);
            }

            return self::deactivate_plugin($slug);
        }

        // Handle theme installation
        if (strpos($command_id, 'install-theme-') === 0) {
            if (!current_user_can('install_themes')) {
                return new \WP_Error('insufficient_permissions', 'You do not have permission', ['status' => 403]);
            }

            if (!$slug) {
                return new \WP_Error('invalid_slug', 'Invalid theme slug', ['status' => 400]);
            }

            return self::install_theme($slug);
        }

        // Handle theme activation
        if (strpos($command_id, 'activate-theme-') === 0) {
            if (!current_user_can('switch_themes')) {
                return new \WP_Error('insufficient_permissions', 'You do not have permission', ['status' => 403]);
            }

            if (!$slug) {
                return new \WP_Error('invalid_slug', 'Invalid theme slug', ['status' => 400]);
            }

            return self::activate_theme($slug);
        }

        return new \WP_Error('unknown_action', 'Unknown action', ['status' => 400]);
    }

    private static function install_plugin($slug) {
        if (!function_exists('plugins_api')) {
            require_once ABSPATH . 'wp-admin/includes/plugin-install.php';
        }
        if (!class_exists('Plugin_Upgrader')) {
            require_once ABSPATH . 'wp-admin/includes/class-wp-upgrader.php';
        }
        if (!function_exists('request_filesystem_credentials')) {
            require_once ABSPATH . 'wp-admin/includes/file.php';
        }

        $api = plugins_api('plugin_information', [
            'slug' => $slug,
            'fields' => [
                'sections' => false,
                'tags' => false,
                'reviews' => false
            ]
        ]);

        if (is_wp_error($api)) {
            return new \WP_Error('plugin_not_found', 'Plugin not found on WordPress.org', ['status' => 404]);
        }

        if (empty($api->download_link)) {
            return new \WP_Error('no_download_link', 'No download link available', ['status' => 500]);
        }

        $upgrader = new \Plugin_Upgrader(new \WP_Ajax_Upgrader_Skin());
        $result = $upgrader->install($api->download_link);

        if (is_wp_error($result)) {
            return new \WP_Error('install_failed', $result->get_error_message(), ['status' => 500]);
        }

        if ($result === false) {
            return new \WP_Error('install_failed', 'Installation failed', ['status' => 500]);
        }

        // Return updated actions for the installed plugin
        $actions = [
            [
                'id' => 'activate-plugin-' . $slug,
                'title' => __('Activate', 'commandify'),
                'type' => 'action',
                'icon' => 'dashicons-yes',
                'has_dynamic_callback' => true,
                'loading_message' => sprintf(__('Activating %s...', 'commandify'), $api->name)
            ],
            [
                'id' => 'view-plugin-details',
                'title' => __('View in Plugins', 'commandify'),
                'type' => 'navigation',
                'callback' => admin_url('plugins.php'),
                'icon' => 'dashicons-admin-plugins'
            ]
        ];

        return rest_ensure_response([
            'success' => true,
            'message' => sprintf(__('Plugin "%s" installed successfully!', 'commandify'), $api->name),
            'updated_actions' => $actions,
            'plugin_slug' => $slug
        ]);
    }

    private static function activate_plugin($slug) {
        require_once ABSPATH . 'wp-admin/includes/plugin.php';

        $plugin_file = self::get_plugin_file_by_slug($slug);

        if (!$plugin_file) {
            return new \WP_Error('plugin_not_found', 'Plugin not installed', ['status' => 404]);
        }

        $result = activate_plugin($plugin_file);

        if (is_wp_error($result)) {
            return new \WP_Error('activation_failed', $result->get_error_message(), ['status' => 500]);
        }

        return rest_ensure_response([
            'success' => true,
            'message' => __('Plugin activated successfully!', 'commandify')
        ]);
    }

    private static function deactivate_plugin($slug) {
        require_once ABSPATH . 'wp-admin/includes/plugin.php';

        $plugin_file = self::get_plugin_file_by_slug($slug);

        if (!$plugin_file) {
            return new \WP_Error('plugin_not_found', 'Plugin not installed', ['status' => 404]);
        }

        deactivate_plugins($plugin_file);

        return rest_ensure_response([
            'success' => true,
            'message' => __('Plugin deactivated successfully!', 'commandify')
        ]);
    }

    private static function install_theme($slug) {
        if (!function_exists('themes_api')) {
            require_once ABSPATH . 'wp-admin/includes/theme.php';
        }
        if (!class_exists('Theme_Upgrader')) {
            require_once ABSPATH . 'wp-admin/includes/class-wp-upgrader.php';
        }
        if (!function_exists('request_filesystem_credentials')) {
            require_once ABSPATH . 'wp-admin/includes/file.php';
        }

        $api = themes_api('theme_information', [
            'slug' => $slug,
            'fields' => [
                'sections' => false,
                'tags' => false,
                'reviews' => false
            ]
        ]);

        if (is_wp_error($api)) {
            return new \WP_Error('theme_not_found', 'Theme not found on WordPress.org', ['status' => 404]);
        }

        if (empty($api->download_link)) {
            return new \WP_Error('no_download_link', 'No download link available', ['status' => 500]);
        }

        $upgrader = new \Theme_Upgrader(new \WP_Ajax_Upgrader_Skin());
        $result = $upgrader->install($api->download_link);

        if (is_wp_error($result)) {
            return new \WP_Error('install_failed', $result->get_error_message(), ['status' => 500]);
        }

        if ($result === false) {
            return new \WP_Error('install_failed', 'Installation failed', ['status' => 500]);
        }

        // Return updated actions for the installed theme
        $actions = [
            [
                'id' => 'activate-theme-' . $slug,
                'title' => __('Activate', 'commandify'),
                'type' => 'action',
                'icon' => 'dashicons-yes',
                'has_dynamic_callback' => true,
                'loading_message' => sprintf(__('Activating %s...', 'commandify'), $api->name)
            ],
            [
                'id' => 'customize-theme',
                'title' => __('Customize', 'commandify'),
                'type' => 'navigation',
                'callback' => admin_url('customize.php?theme=' . $slug),
                'icon' => 'dashicons-admin-customizer'
            ],
            [
                'id' => 'view-themes',
                'title' => __('View in Themes', 'commandify'),
                'type' => 'navigation',
                'callback' => admin_url('themes.php'),
                'icon' => 'dashicons-admin-appearance'
            ]
        ];

        return rest_ensure_response([
            'success' => true,
            'message' => sprintf(__('Theme "%s" installed successfully!', 'commandify'), $api->name),
            'updated_actions' => $actions,
            'theme_slug' => $slug
        ]);
    }

    private static function activate_theme($slug) {
        $theme = wp_get_theme($slug);

        if (!$theme->exists()) {
            return new \WP_Error('theme_not_found', 'Theme not installed', ['status' => 404]);
        }

        // Check if it's a child theme or parent theme
        $stylesheet = $theme->get_stylesheet();
        switch_theme($stylesheet);

        return rest_ensure_response([
            'success' => true,
            'message' => sprintf(__('Theme "%s" activated successfully!', 'commandify'), $theme->get('Name'))
        ]);
    }

    private static function get_plugin_file_by_slug($slug) {
        if (!function_exists('get_plugins')) {
            require_once ABSPATH . 'wp-admin/includes/plugin.php';
        }

        $plugins = get_plugins();

        foreach ($plugins as $plugin_file => $plugin_data) {
            if (strpos($plugin_file, $slug . '/') === 0 || $plugin_file === $slug . '.php') {
                return $plugin_file;
            }
        }

        // Check if slug.php exists directly
        if (file_exists(WP_PLUGIN_DIR . '/' . $slug . '.php')) {
            return $slug . '.php';
        }

        // Check if slug/slug.php exists
        if (file_exists(WP_PLUGIN_DIR . '/' . $slug . '/' . $slug . '.php')) {
            return $slug . '/' . $slug . '.php';
        }

        return false;
    }

    public static function get_preferences($request) {
        $preferences = Settings::get_effective_preferences();

        return rest_ensure_response([
            'success' => true,
            'data' => $preferences
        ]);
    }

    public static function update_preferences($request) {
        $preferences = $request->get_param('preferences');

        if (!is_array($preferences)) {
            return new \WP_Error('invalid_preferences', 'Preferences must be an object', ['status' => 400]);
        }

        $result = Settings::update_user_preferences($preferences);

        if ($result) {
            return rest_ensure_response([
                'success' => true,
                'message' => __('Preferences updated successfully', 'commandify'),
                'data' => Settings::get_effective_preferences()
            ]);
        }

        return new \WP_Error('update_failed', 'Failed to update preferences', ['status' => 500]);
    }
}

