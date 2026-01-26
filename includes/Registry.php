<?php
namespace WpRigel\Commandify;

defined( 'ABSPATH' ) || exit;

class Registry {

	private static $instance = null;
	private $commands        = array();

	public static function get_instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	private function __construct() {
		// Load commands on init at priority 10 (after all command files have registered their hooks on plugins_loaded).
		add_action( 'init', array( $this, 'load_commands' ), 9999 );
	}

	public function load_commands() {
		// Don't run if already loaded.
		if ( ! empty( $this->commands ) ) {
			return;
		}

		// Fire the action for all command sources to register.
		do_action( 'commandify_register_commands' );
	}

	public function register_command( $command ) {
		$validation = $this->validate_command( $command );

		if ( is_wp_error( $validation ) ) {
			return $validation;
		}

		// Set defaults.
		$defaults = array(
			'description' => '',
			'category'    => 'general',
			'icon'        => 'dashicons-admin-generic',
			'keywords'    => array(),
			'capability'  => 'read',
			'priority'    => 10,
			'source'      => $this->detect_source(),
			'disabled'    => false,
			'context'     => array(),
		);

		$command = wp_parse_args( $command, $defaults );

		// Store command.
		$this->commands[ $command['id'] ] = $command;

		return true;
	}

	public function get_commands() {
		// Ensure commands are loaded if not already (for REST API context).
		if ( empty( $this->commands ) ) {
			$this->load_commands();
		}

		$user_commands = array();

		foreach ( $this->commands as $command ) {
			// Allow filtering of individual commands before capability check.
			$command = apply_filters( 'commandify_modify_command', $command );
			// Skip pattern type commands - they're used internally for dynamic pattern detection.
			// Patterns are passed separately to JavaScript via commandifyPro.patterns
			if ( 'pattern' === $command['type'] ) {
				continue;
			}

			// Setting commands are included but hidden by Pro smart default view feature
			// They only appear when user types ">" namespace.

			// Check capability - skip in non-web contexts (CLI/REST without user)
			if ( is_user_logged_in() || is_admin() ) {
				$capability = $command['capability'];
				if ( is_array( $capability ) ) {
					$has_cap = false;
					foreach ( $capability as $cap ) {
						if ( current_user_can( $cap ) ) {
							$has_cap = true;
							break;
						}
					}
					if ( ! $has_cap ) {
						continue;
					}
				} elseif ( ! current_user_can( $capability ) ) {
						continue;
				}
			}

			// Don't send callback to frontend for action commands.
			if ( 'action' === $command['type'] ) {
				$command['has_callback'] = isset( $command['callback'] ) && is_callable( $command['callback'] );
				unset( $command['callback'] );
			}

			// For search commands with instant_results, preload static results.
			if ( 'search' === $command['type'] && ! empty( $command['instant_results'] ) && isset( $command['callback'] ) && is_callable( $command['callback'] ) ) {
				// Call the callback with empty query to get all results.
				try {
					$static_results = call_user_func( $command['callback'], '', array() );
					if ( is_array( $static_results ) ) {
						$command['static_results'] = $static_results;
					}
				} catch ( \Exception $e ) { // phpcs:ignore Generic.CodeAnalysis.EmptyStatement.DetectedCatch
					// If callback fails, just continue normally (will use API).
					// Exception is intentionally suppressed - system will fall back to API calls.
				}
			}

			$user_commands[] = $command;
		}//end foreach

		return $user_commands;
	}

	public function get_command( $command_id ) {
		// Ensure commands are loaded if not already (for REST API context).
		if ( empty( $this->commands ) ) {
			$this->load_commands();
		}

		return $this->commands[ $command_id ] ?? null;
	}

	/**
	 * Get all registered commands including pattern types
	 * Used internally by features like DynamicPatterns
	 * Does not filter by capability or type
	 *
	 * @return array
	 */
	public function get_all_commands_internal() {
		// Ensure commands are loaded.
		if ( empty( $this->commands ) ) {
			$this->load_commands();
		}

		return $this->commands;
	}

	private function validate_command( $command ) {
		// Required fields.
		$required = array( 'id', 'title', 'type' );

		foreach ( $required as $field ) {
			if ( empty( $command[ $field ] ) ) {
				return new \WP_Error( 'missing_field', sprintf( 'Command missing required field: %s', $field ) );
			}
		}

		// Validate type.
		$valid_types = array( 'navigation', 'action', 'search', 'toggle', 'pattern', 'setting', 'submenu' );
		if ( ! in_array( $command['type'], $valid_types, true ) ) {
			return new \WP_Error( 'invalid_type', 'Command type must be navigation, action, search, toggle, pattern, setting, or submenu' );
		}

		// Validate ID format.
		if ( ! preg_match( '/^[a-z0-9_-]+$/', $command['id'] ) ) {
			return new \WP_Error( 'invalid_id', 'Command ID must be lowercase alphanumeric with hyphens and underscores only.' );
		}

		// Check for duplicate ID.
		if ( isset( $this->commands[ $command['id'] ] ) ) {
			return new \WP_Error( 'duplicate_id', sprintf( 'Command ID already exists: %s', $command['id'] ) );
		}

		return true;
	}

	/**
	 * Attempt to detect the calling source, avoiding debug_backtrace.
	 *
	 * @return string The plugin or theme slug, or 'commandify'.
	 */
	private function detect_source() {
		// Try to detect core plugin/theme via plugin directory path.
		$plugins_dir = commandify_get_plugins_dir();

		if ( $plugins_dir ) {
			// Check if the file exists in the plugins directory.
			$current_file = isset( $_SERVER['SCRIPT_FILENAME'] ) ? sanitize_text_field( wp_unslash( $_SERVER['SCRIPT_FILENAME'] ) ) : '';

			if ( $current_file && false !== strpos( $current_file, $plugins_dir ) ) {
				$plugin_file = str_replace( $plugins_dir . '/', '', $current_file );
				$plugin_slug = explode( '/', $plugin_file )[0];
				return $plugin_slug;
			}
		}

		// Try to detect theme context.
		if ( function_exists( 'get_theme_root' ) && function_exists( 'get_stylesheet' ) ) {
			$current_file = isset( $_SERVER['SCRIPT_FILENAME'] ) ? sanitize_text_field( wp_unslash( $_SERVER['SCRIPT_FILENAME'] ) ) : '';
			if ( $current_file && false !== strpos( $current_file, get_theme_root() ) ) {
				return 'theme-' . get_stylesheet();
			}
		}

		// Default fallback.
		return 'commandify';
	}
}
