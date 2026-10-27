<?php
namespace WpRigel\Commandify;

defined( 'ABSPATH' ) || exit;

class Cache {

	public static function init_hooks() {
		add_action( 'activated_plugin', array( __CLASS__, 'clear' ) );
		add_action( 'deactivated_plugin', array( __CLASS__, 'clear' ) );
		add_action( 'switch_theme', array( __CLASS__, 'clear' ) );
	}

	/**
	 * Get the user- and locale-specific admin menu cache key.
	 *
	 * @return string
	 */
	public static function menu_key() {
		return 'commandify_menu_' . get_current_user_id() . '_' . determine_locale() . '_' . get_option( 'commandify_cache_version', 0 );
	}

	public static function clear() {
		update_option( 'commandify_cache_version', (int) get_option( 'commandify_cache_version', 0 ) + 1, false );
		delete_transient( 'commandify_commands_cache' );
		delete_transient( 'commandify_popular_plugins' );
		delete_transient( 'commandify_popular_themes' );
	}
}
