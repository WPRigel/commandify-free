<?php
namespace WpRigel\Commandify;

defined( 'ABSPATH' ) || exit;

/**
 * Register a command
 */
function commandify_register_command( $command ) {
	$result = Registry::get_instance()->register_command( $command );
	return $result;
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
	// Check if user is in admin and has read capability
	if ( ! is_admin() || ! current_user_can( 'read' ) ) {
		return false;
	}

	// Check if command palette is enabled in settings
	$settings = Settings::get_instance()->get_settings();
	if ( ! isset( $settings['enable_palette'] ) || ! $settings['enable_palette'] ) {
		return false;
	}

	return true;
}

/**
 * Check if Pro version is active
 *
 * @return bool True if pro features are available
 */
function commandify_is_pro() {
	return defined( 'COMMANDIFY_PRO_VERSION' );
}

/**
 * Check if specific pro feature is available
 *
 * @param string $feature Feature name
 * @return bool True if feature is available
 */
function commandify_has_pro_feature( $feature ) {
	if ( ! commandify_is_pro() ) {
		return false;
	}

	$available_features = array(
		'smart_default_view',
		// More features will be added here as we build them.
	);

	return in_array( $feature, $available_features, true );
}

/**
 * Get the plugins directory path
 * Uses plugin_dir_path() instead of hardcoded WP_PLUGIN_DIR constant
 *
 * @return string Plugins directory path
 */
function commandify_get_plugins_dir() {
	static $plugins_dir = null;

	if ( null === $plugins_dir ) {
		// Get plugins directory by going up one level from plugin directory
		$plugin_dir  = plugin_dir_path( COMMANDIFY_FILE );
		$plugins_dir = dirname( $plugin_dir );
	}

	return $plugins_dir;
}
