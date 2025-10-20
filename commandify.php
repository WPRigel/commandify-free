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
 * Initialize plugin - early
 */
function early_init() {
    // Initialize core classes
    Registry::get_instance();
    RestApi::init();
    Assets::init();
    Cache::init_hooks();
    Settings::get_instance();
}
add_action('plugins_loaded', __NAMESPACE__ . '\\early_init', 1);

/**
 * Initialize plugin - after init for translations
 */
function init() {
    // Load text domain
    load_plugin_textdomain('commandify', false, dirname(plugin_basename(__FILE__)) . '/languages');

    // Load core command files (they register hooks)
    require_once COMMANDIFY_PATH . 'includes/core-commands/navigation-commands.php';
    require_once COMMANDIFY_PATH . 'includes/core-commands/action-commands.php';
    require_once COMMANDIFY_PATH . 'includes/core-commands/search-commands.php';
    require_once COMMANDIFY_PATH . 'includes/core-commands/installation-commands.php';
    require_once COMMANDIFY_PATH . 'includes/core-commands/plugin-theme-commands.php';
    require_once COMMANDIFY_PATH . 'includes/core-commands/user-commands.php';
}
add_action('init', __NAMESPACE__ . '\\init', 5);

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

