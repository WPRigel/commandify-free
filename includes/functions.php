<?php
namespace WpRigel\Commandify;

defined('ABSPATH') || exit;

/**
 * Register a command
 */
function commandify_register_command($command) {
    return Registry::get_instance()->register_command($command);
}

/**
 * Get registry instance
 */
function commandify() {
    return Registry::get_instance();
}

/**
 * Check if commandify is enabled for current user
 */
function commandify_is_enabled() {
    return is_admin() && current_user_can('read');
}

