<?php
/**
 * Plugin Name: Commandify
 * Plugin URI: https://example.com/commandify
 * Description: Command palette for WordPress admin - keyboard-first navigation and actions
 * Version: 1.0.0
 * Requires at least: 6.2
 * Requires PHP: 7.4
 * Author: WP Rigel
 * Author URI: https://wprigel.com
 * License: GPL v2 or later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: commandify
 * Domain Path: /languages
 */

namespace WpRigel\Commandify;

defined('ABSPATH') || exit;

define('COMMANDIFY_VERSION', '1.0.0');
define('COMMANDIFY_FILE', __FILE__);
define('COMMANDIFY_PATH', plugin_dir_path(__FILE__));
define('COMMANDIFY_URL', plugin_dir_url(__FILE__));

// Composer autoloader
require_once COMMANDIFY_PATH . 'vendor/autoload.php';

/**
 * Initialize plugin
 */
function init() {
    // Load text domain
    load_plugin_textdomain('commandify', false, dirname(plugin_basename(__FILE__)) . '/languages');

    // Initialize core classes
    Registry::get_instance();
    RestApi::init();
    Assets::init();
    Cache::init_hooks();

    // Register core commands
    add_action('commandify_register_commands', __NAMESPACE__ . '\\register_core_commands', 10);
}
add_action('plugins_loaded', __NAMESPACE__ . '\\init', 1);

/**
 * Register core WordPress commands
 */
function register_core_commands() {
    require_once COMMANDIFY_PATH . 'includes/core-commands/navigation-commands.php';
    require_once COMMANDIFY_PATH . 'includes/core-commands/action-commands.php';
    require_once COMMANDIFY_PATH . 'includes/core-commands/search-commands.php';
    require_once COMMANDIFY_PATH . 'includes/core-commands/installation-commands.php';
    require_once COMMANDIFY_PATH . 'includes/core-commands/plugin-theme-commands.php';
}

/**
 * Activation hook
 */
function activate() {
    Cache::clear();
}
register_activation_hook(__FILE__, __NAMESPACE__ . '\\activate');

/**
 * Deactivation hook
 */
function deactivate() {
    Cache::clear();
}
register_deactivation_hook(__FILE__, __NAMESPACE__ . '\\deactivate');

