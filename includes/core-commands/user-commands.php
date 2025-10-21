<?php
namespace WpRigel\Commandify;

defined('ABSPATH') || exit;

/**
 * Register user commands
 * Hooks into commandify_register_commands at priority 40 (after other commands)
 */
add_action('commandify_register_commands', function() {
    commandify_register_command([
        'id' => 'user-preferences',
        'title' => __('User Preferences', 'commandify'),
        'description' => __('Customize your command palette preferences', 'commandify'),
        'category' => 'settings',
        'keywords' => ['settings', 'preferences', 'customize', 'config', 'keyboard', 'shortcut'],
        'icon' => 'dashicons-admin-users',
        'type' => 'submenu',
        'callback' => __NAMESPACE__ . '\\get_user_preferences_callback'
    ]);
}, 40);

function get_user_preferences_callback($query, $context = []) {
    $settings = Settings::get_instance();
    $global_settings = $settings->get_settings();
    $user_prefs = Settings::get_user_preferences();
    $effective_prefs = Settings::get_effective_preferences();

    $actions = [];

    // Keyboard Shortcut
    $actions[] = [
        'id' => 'set-keyboard-shortcut',
        'title' => __('Change Keyboard Shortcut', 'commandify'),
        'description' => sprintf(
            __('Current: %s (Default: %s)', 'commandify'),
            $effective_prefs['keyboard_shortcut'],
            $global_settings['keyboard_shortcut']
        ),
        'category' => 'settings',
        'icon' => 'dashicons-keyboard-hide',
        'type' => 'action',
        'callback' => function() {
            return [
                'success' => true,
                'message' => __('Feature coming soon: Interactive keyboard shortcut picker', 'commandify')
            ];
        }
    ];

    // Results Per Page
    $actions[] = [
        'id' => 'set-results-per-page',
        'title' => __('Change Results Per Page', 'commandify'),
        'description' => sprintf(
            __('Current: %d (Default: %d)', 'commandify'),
            $effective_prefs['results_per_page'],
            $global_settings['results_per_page']
        ),
        'category' => 'settings',
        'icon' => 'dashicons-list-view',
        'type' => 'submenu',
        'actions' => array_map(function($value) use ($effective_prefs) {
            return [
                'id' => "set-results-$value",
                'title' => sprintf(__('Show %d results', 'commandify'), $value),
                'category' => 'settings',
                'icon' => 'dashicons-yes-alt',
                'type' => 'action',
                'selected' => $effective_prefs['results_per_page'] === $value,
                'callback' => function() use ($value) {
                    Settings::update_user_preferences(['results_per_page' => $value]);
                    return [
                        'success' => true,
                        'message' => sprintf(__('Results per page set to %d', 'commandify'), $value)
                    ];
                }
            ];
        }, [10, 20, 30, 50, 75, 100])
    ];

    // Debounce Delay
    $actions[] = [
        'id' => 'set-debounce-delay',
        'title' => __('Change Search Debounce Delay', 'commandify'),
        'description' => sprintf(
            __('Current: %dms (Default: %dms)', 'commandify'),
            $effective_prefs['debounce_delay'],
            $global_settings['debounce_delay']
        ),
        'category' => 'settings',
        'icon' => 'dashicons-clock',
        'type' => 'submenu',
        'actions' => array_map(function($value) use ($effective_prefs) {
            $label = $value === 0 ? __('Instant', 'commandify') : sprintf(__('%dms delay', 'commandify'), $value);
            return [
                'id' => "set-debounce-$value",
                'title' => $label,
                'category' => 'settings',
                'icon' => 'dashicons-yes-alt',
                'type' => 'action',
                'selected' => $effective_prefs['debounce_delay'] === $value,
                'callback' => function() use ($value) {
                    Settings::update_user_preferences(['debounce_delay' => $value]);
                    return [
                        'success' => true,
                        'message' => sprintf(__('Debounce delay set to %dms', 'commandify'), $value)
                    ];
                }
            ];
        }, [0, 50, 100, 150, 200, 300, 500])
    ];

    // Reset to defaults
    $actions[] = [
        'id' => 'reset-preferences',
        'title' => __('Reset to Default Settings', 'commandify'),
        'description' => __('Reset all your preferences to global defaults', 'commandify'),
        'category' => 'settings',
        'icon' => 'dashicons-image-rotate',
        'type' => 'action',
        'confirm' => [
            'title' => __('Reset Preferences?', 'commandify'),
            'message' => __('This will reset all your preferences to the global defaults. This action cannot be undone.', 'commandify')
        ],
        'callback' => function() {
            $user_id = get_current_user_id();
            delete_user_meta($user_id, Settings::USER_PREFS_KEY);
            return [
                'success' => true,
                'message' => __('All preferences reset to defaults', 'commandify')
            ];
        }
    ];

    return [
        'actions' => $actions
    ];
}

/**
 * Register settings command
 * Extends the commandify_register_commands hook
 */
add_action('commandify_register_commands', function() {
    commandify_register_command([
        'id' => 'open-settings',
        'title' => __('Plugin Settings', 'commandify'),
        'description' => __('Open Commandify plugin settings page', 'commandify'),
        'category' => 'settings',
        'keywords' => ['settings', 'plugin', 'admin', 'config'],
        'icon' => 'dashicons-admin-settings',
        'type' => 'navigation',
        'callback' => admin_url('options-general.php?page=commandify-settings')
    ]);
}, 40);

