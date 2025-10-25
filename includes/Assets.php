<?php
namespace WpRigel\Commandify;

defined('ABSPATH') || exit;

class Assets {

    public static function init() {
        add_action('admin_enqueue_scripts', [__CLASS__, 'enqueue_assets']);
        add_action('admin_footer', [__CLASS__, 'render_root']);
    }

    public static function enqueue_assets() {
        if (!commandify_is_enabled()) {
            return;
        }

        $asset_file = COMMANDIFY_PATH . 'assets/build/index.asset.php';

        // Check if build exists
        if (!file_exists($asset_file)) {
            return;
        }

        $asset = require $asset_file;

        // Enqueue script
        wp_enqueue_script(
            'commandify',
            COMMANDIFY_URL . 'assets/build/index.js',
            $asset['dependencies'],
            $asset['version'],
            true
        );

        // Enqueue styles
        if (file_exists(COMMANDIFY_PATH . 'assets/build/index.css')) {
            wp_enqueue_style(
                'commandify',
                COMMANDIFY_URL . 'assets/build/index.css',
                [],
                $asset['version']
            );
        }

        // Get user preferences
        $preferences = Settings::get_effective_preferences();

        // Get current screen
        $current_screen = get_current_screen();
        $screen_id = $current_screen ? $current_screen->id : '';


        // Get all commands filtered by capability
        $commands = Registry::get_instance()->get_commands();

        // Allow Pro features to enrich commands (add metadata, state, etc.)
        $commands = apply_filters('commandify_get_commands', $commands);

        wp_localize_script('commandify', 'commandifyData', [
            'nonce' => wp_create_nonce('wp_rest'),
            'apiUrl' => rest_url('commandify/v1'),
            'userId' => get_current_user_id(),
            'isRTL' => is_rtl(),
            'preferences' => $preferences,
            'currentScreen' => $screen_id,
            'commands' => $commands
        ]);
    }

    public static function render_root() {
        if (!commandify_is_enabled()) {
            return;
        }

        echo '<div id="commandify-root"></div>';
    }
}

