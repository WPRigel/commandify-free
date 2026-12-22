<?php
namespace WpRigel\Commandify;

defined( 'ABSPATH' ) || exit;

class Assets {

	public static function init() {
		// Load on admin pages
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'enqueue_assets' ) );
		add_action( 'admin_footer', array( __CLASS__, 'render_root' ) );

		// Load on frontend for administrators
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'enqueue_assets' ) );
		add_action( 'wp_footer', array( __CLASS__, 'render_root' ) );

		// After "Updates", next to the WordPress command palette button.
		add_action( 'admin_bar_menu', array( __CLASS__, 'add_admin_bar_launcher' ), 56 );
	}

	public static function enqueue_assets() {
		if ( ! commandify_is_enabled() ) {
			return;
		}

		$asset_file = COMMANDIFY_PATH . 'assets/build/index.asset.php';

		// Check if build exists.
		if ( ! file_exists( $asset_file ) ) {
			return;
		}

		$asset = require $asset_file;

		// Enqueue WordPress components styles (required for Modal, Button, etc.)
		// WordPress components styles are typically available in admin, but we ensure they're loaded
		// Check if already enqueued or registered
		if ( ! wp_style_is( 'wp-components', 'enqueued' ) ) {
			// Try to enqueue if registered (common in admin context)
			if ( wp_style_is( 'wp-components', 'registered' ) ) {
				wp_enqueue_style( 'wp-components' );
			} else {
				// If not registered, register and enqueue it
				// WordPress components styles are in wp-includes/css/dist/components/style.min.css
				$components_style_path = ABSPATH . WPINC . '/css/dist/components/style.min.css';
				if ( file_exists( $components_style_path ) ) {
					$components_style_url = includes_url( 'css/dist/components/style.min.css' );
					wp_register_style( 'wp-components', $components_style_url, array(), get_bloginfo( 'version' ) );
					wp_enqueue_style( 'wp-components' );
				}
			}
		}

		// Enqueue script.
		wp_enqueue_script(
			'commandify',
			COMMANDIFY_URL . 'assets/build/index.js',
			$asset['dependencies'],
			$asset['version'],
			true
		);

		// Enqueue styles.
		wp_set_script_translations( 'commandify', 'commandify', COMMANDIFY_PATH . 'languages' );

		if ( file_exists( COMMANDIFY_PATH . 'assets/build/index.css' ) ) {
			wp_enqueue_style(
				'commandify',
				COMMANDIFY_URL . 'assets/build/index.css',
				array( 'wp-components' ),
				// Depend on wp-components styles
				$asset['version']
			);
		}

		// Get user preferences.
		$preferences = Settings::get_effective_preferences();

		// Detect context (admin vs frontend).
		$is_admin = is_admin();

		if ( $is_admin ) {
			// Admin context: Use get_current_screen()
			$current_screen = get_current_screen();
			$screen_id      = $current_screen ? $current_screen->id : '';

			// Differentiate between new and edit screens.
			global $pagenow;

			// For edit screens, check if we have a post ID.
			$post_id = filter_input( INPUT_GET, 'post', FILTER_VALIDATE_INT ) ?: 0;

			// Determine if this is a post-type screen (post, page, custom post type).
			$is_post_type_screen = $current_screen && 'post' === $current_screen->base;

			// Phase 8: Get current post type for context-aware scoring
			$post_type = '';
			if ( $is_post_type_screen && $current_screen ) {
				$post_type = $current_screen->post_type;
			} elseif ( 0 < $post_id ) {
				$post_type = get_post_type( $post_id );
			}

			// Build more specific screen context.
			if ( $is_post_type_screen ) {
				if ( 'post-new.php' === $pagenow || 0 === $post_id ) {
					// New post screen: append '-new' to screen ID.
					$screen_id = $screen_id . '-new';
				} elseif ( 0 < $post_id ) {
					// Edit post screen with post ID: append '-edit'.
					$screen_id = $screen_id . '-edit';
				}
			}

			// Detect if we're in the block editor.
			$is_block_editor = false;
			if ( $current_screen && method_exists( $current_screen, 'is_block_editor' ) ) {
				$is_block_editor = $current_screen->is_block_editor();
			}

			// Phase 8: Get current admin page for context-aware scoring
			$admin_page = $pagenow;
		} else {
			// Frontend context: Detect page type and current post
			$screen_id       = '';
			$post_id         = 0;
			$post_type       = '';
			$is_block_editor = false;
			$admin_page      = '';

			if ( is_singular() ) {
				// Single post/page/CPT view
				$post_id   = get_queried_object_id();
				$post_type = get_post_type( $post_id );

				// Set screen_id to match admin pattern (e.g., 'post', 'page', 'product')
				// NO prefix for post types - this allows contextual commands to work
				// Commands registered with context=['post'] will match both admin edit and frontend view
				$screen_id = $post_type;
			} elseif ( is_home() || is_front_page() ) {
				// Non-post-type pages get frontend prefix
				$screen_id = 'frontend-front-page';
			} elseif ( is_archive() ) {
				$screen_id = 'frontend-archive';
			} elseif ( is_search() ) {
				$screen_id = 'frontend-search';
			} elseif ( is_404() ) {
				$screen_id = 'frontend-404';
			}
		}//end if

		// Get all commands filtered by capability.
		$commands = Registry::get_instance()->get_commands();

		// Allow Pro features to enrich commands (add metadata, state, etc.)
		$commands = apply_filters( 'commandify_get_commands', $commands );

		// Build localized data array
		$localized_data = array(
			'nonce'         => wp_create_nonce( 'wp_rest' ),
			'apiUrl'        => rest_url( 'commandify/v1' ),
			'userId'        => get_current_user_id(),
			'isRTL'         => is_rtl(),
			'isAdmin'       => $is_admin,
			'preferences'   => $preferences,
			'currentScreen' => $screen_id,
			'postId'        => $post_id,
			'postType'      => $post_type,
			// Phase 8: For context-aware scoring
			'adminPage'     => $admin_page,
			// Phase 8: Current admin page (e.g., 'plugins.php')
			'isBlockEditor' => $is_block_editor,
			'commands'      => $commands,
			'debug'         => defined( 'WP_DEBUG' ) && WP_DEBUG,
			// Enable debug logging
		);

		// Allow Pro features to add data to localized script
		$localized_data = apply_filters( 'commandify_localize_data', $localized_data );

		wp_localize_script(
			'commandify',
			'commandifyData',
			$localized_data
		);
	}

	public static function render_root() {
		if ( ! commandify_is_enabled() ) {
			return;
		}

		echo '<div id="commandify-root"></div>';
	}

	/**
	 * Add the toolbar button that opens the palette. App.jsx handles the click.
	 *
	 * @param \WP_Admin_Bar $wp_admin_bar Toolbar instance.
	 */
	public static function add_admin_bar_launcher( $wp_admin_bar ) {
		// Without the script on this page, the button would do nothing.
		if ( ! commandify_is_enabled() || ! wp_script_is( 'commandify', 'enqueued' ) ) {
			return;
		}

		$settings = Settings::get_instance()->get_settings();
		if ( empty( $settings['show_admin_bar_launcher'] ) ) {
			return;
		}

		$preferences = Settings::get_effective_preferences();
		$shortcut    = self::format_shortcut( $preferences['keyboard_shortcut'] );

		// The WordPress palette button also shows a shortcut, so use the name when both are there.
		$label = $wp_admin_bar->get_node( 'command-palette' )
			? esc_html__( 'Commandify', 'commandify' )
			: esc_html( $shortcut ) . '<span class="screen-reader-text"> ' . esc_html__( 'Open Commandify', 'commandify' ) . '</span>';

		$wp_admin_bar->add_node(
			array(
				'id'    => 'commandify-launcher',
				'title' => '<span class="ab-icon" aria-hidden="true"></span><span class="ab-label">' . $label . '</span>',
				'href'  => '#',
				'meta'  => array(
					'class' => 'hide-if-no-js',
					/* translators: %s: Keyboard shortcut, for example Ctrl+K. */
					'title' => sprintf( __( 'Open Commandify (%s)', 'commandify' ), $shortcut ),
				),
			)
		);
	}

	/**
	 * Format a stored shortcut for the visitor's computer: "mod+k" becomes "⌘K" on a Mac and "Ctrl+K" elsewhere.
	 *
	 * @param string $shortcut Stored shortcut.
	 * @return string
	 */
	private static function format_shortcut( $shortcut ) {
		$user_agent = isset( $_SERVER['HTTP_USER_AGENT'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_USER_AGENT'] ) ) : '';
		$is_mac     = false !== strpos( $user_agent, 'Macintosh' );
		$names      = $is_mac
			? array(
				'mod'   => '⌘',
				'cmd'   => '⌘',
				'ctrl'  => '⌃',
				'alt'   => '⌥',
				'shift' => '⇧',
			)
			: array(
				'mod'   => __( 'Ctrl', 'commandify' ),
				'ctrl'  => __( 'Ctrl', 'commandify' ),
				'alt'   => __( 'Alt', 'commandify' ),
				'shift' => __( 'Shift', 'commandify' ),
			);

		$names['space'] = __( 'Space', 'commandify' );

		// App.jsx uses the same default.
		$keys   = array_map( 'trim', explode( '+', strtolower( $shortcut ? $shortcut : 'mod+k' ) ) );
		$labels = array();
		foreach ( $keys as $key ) {
			$labels[] = $names[ $key ] ?? ucfirst( $key );
		}

		// The same key twice is a double tap, not a combination.
		if ( 2 === count( $keys ) && $keys[0] === $keys[1] ) {
			return implode( ' ', $labels );
		}
		return implode( $is_mac ? '' : '+', $labels );
	}
}
