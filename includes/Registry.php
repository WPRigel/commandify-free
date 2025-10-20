<?php
namespace WpRigel\Commandify;

defined('ABSPATH') || exit;

class Registry {

    private static $instance = null;
    private $commands = [];

    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        // Load commands after command files are included and admin_menu is ready
        add_action('admin_menu', [$this, 'load_commands'], 9999);
        // Also load on init for non-admin contexts (REST API)
        add_action('init', [$this, 'maybe_load_commands_early'], 999);
    }

    public function maybe_load_commands_early() {
        // Only load commands here if not in admin (for REST API requests)
        if (!is_admin()) {
            $this->load_commands();
        }
    }

    public function load_commands() {
        // Don't use cache - commands may contain closures which can't be serialized
        // Always register commands on each request
        do_action('commandify_register_commands');
    }

    public function register_command($command) {
        $validation = $this->validate_command($command);

        if (is_wp_error($validation)) {
            return $validation;
        }

        // Set defaults
        $defaults = [
            'description' => '',
            'category' => 'general',
            'icon' => 'dashicons-admin-generic',
            'keywords' => [],
            'capability' => 'read',
            'priority' => 10,
            'source' => $this->detect_source(),
            'disabled' => false,
        ];

        $command = wp_parse_args($command, $defaults);

        // Store command
        $this->commands[$command['id']] = $command;

        return true;
    }

    public function get_commands() {
        // Ensure commands are loaded if not already (for REST API context)
        if (empty($this->commands)) {
            $this->load_commands();
        }

        $user_commands = [];

        foreach ($this->commands as $command) {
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
                    continue;
                }
            } else {
                if (!current_user_can($capability)) {
                    continue;
                }
            }

            // Don't send callback to frontend for action commands
            if ($command['type'] === 'action') {
                $command['has_callback'] = isset($command['callback']) && is_callable($command['callback']);
                unset($command['callback']);
            }

            $user_commands[] = $command;
        }

        return $user_commands;
    }

    public function get_command($command_id) {
        return $this->commands[$command_id] ?? null;
    }

    private function validate_command($command) {
        // Required fields
        $required = ['id', 'title', 'type'];

        foreach ($required as $field) {
            if (empty($command[$field])) {
                return new \WP_Error('missing_field', sprintf('Command missing required field: %s', $field));
            }
        }

        // Validate type
        $valid_types = ['navigation', 'action', 'search'];
        if (!in_array($command['type'], $valid_types, true)) {
            return new \WP_Error('invalid_type', 'Command type must be navigation, action, or search');
        }

        // Validate ID format
        if (!preg_match('/^[a-z0-9-]+$/', $command['id'])) {
            return new \WP_Error('invalid_id', 'Command ID must be lowercase alphanumeric with hyphens');
        }

        // Check for duplicate ID
        if (isset($this->commands[$command['id']])) {
            return new \WP_Error('duplicate_id', sprintf('Command ID already exists: %s', $command['id']));
        }

        return true;
    }

    private function detect_source() {
        $backtrace = debug_backtrace(DEBUG_BACKTRACE_IGNORE_ARGS, 4);

        foreach ($backtrace as $trace) {
            if (isset($trace['file'])) {
                if (strpos($trace['file'], WP_PLUGIN_DIR) !== false) {
                    $plugin_file = str_replace(WP_PLUGIN_DIR . '/', '', $trace['file']);
                    $plugin_slug = explode('/', $plugin_file)[0];
                    return $plugin_slug;
                }
                if (strpos($trace['file'], get_theme_root()) !== false) {
                    return 'theme-' . get_stylesheet();
                }
            }
        }

        return 'commandify';
    }
}

