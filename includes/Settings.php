<?php
namespace WpRigel\Commandify;

defined( 'ABSPATH' ) || exit;

class Settings {

	private static $instance = null;

	const OPTION_KEY     = 'commandify_settings';
	const USER_PREFS_KEY = 'commandify_user_preferences';

	public static function get_instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	private function __construct() {
		add_action( 'admin_menu', array( $this, 'add_settings_page' ) );
		add_action( 'admin_init', array( $this, 'register_settings' ) );
		add_action( 'admin_post_commandify_save_preferences', array( $this, 'save_preferences_tab' ) );

		// Add user profile fields.
		add_action( 'show_user_profile', array( $this, 'render_user_profile_fields' ) );
		add_action( 'edit_user_profile', array( $this, 'render_user_profile_fields' ) );
		add_action( 'personal_options_update', array( $this, 'save_user_profile_fields' ) );
		add_action( 'edit_user_profile_update', array( $this, 'save_user_profile_fields' ) );
	}

	public function add_settings_page() {
		// Check if user can manage Commandify settings.
		if ( ! self::user_can_manage_commandify() ) {
			return;
		}

		add_options_page(
			__( 'Commandify Settings', 'commandify' ),
			__( 'Commandify', 'commandify' ),
			'manage_options',
			'commandify-settings',
			array( $this, 'render_settings_page' )
		);
	}

	public function register_settings() {
		register_setting(
			'commandify_settings_group',
			self::OPTION_KEY,
			array(
				'sanitize_callback' => array( $this, 'sanitize_settings' ),
			)
		);

		// General Settings Section.
		add_settings_section(
			'commandify_general_section',
			__( 'General Settings', 'commandify' ),
			array( $this, 'render_general_section' ),
			'commandify-settings'
		);

		add_settings_field(
			'enable_palette',
			__( 'Enable Command Palette', 'commandify' ),
			array( $this, 'render_checkbox_field' ),
			'commandify-settings',
			'commandify_general_section',
			array(
				'label_for'   => 'enable_palette',
				'description' => __( 'Enable the command palette in WordPress admin', 'commandify' ),
				'default'     => true,
			)
		);

		add_settings_field(
			'enable_frontend',
			__( 'Enable on Frontend', 'commandify' ),
			array( $this, 'render_checkbox_field' ),
			'commandify-settings',
			'commandify_general_section',
			array(
				'label_for'   => 'enable_frontend',
				'description' => __( 'Enable command palette on frontend for administrators only (recommended for admin convenience)', 'commandify' ),
				'default'     => false,
			)
		);

		add_settings_field(
			'show_admin_bar_launcher',
			__( 'Toolbar Button', 'commandify' ),
			array( $this, 'render_checkbox_field' ),
			'commandify-settings',
			'commandify_general_section',
			array(
				'label_for'   => 'show_admin_bar_launcher',
				'description' => __( 'Show a Commandify button in the WordPress toolbar wherever the command palette is enabled', 'commandify' ),
				'default'     => true,
			)
		);

		add_settings_field(
			'keyboard_shortcut',
			__( 'Keyboard Shortcut', 'commandify' ),
			array( $this, 'render_shortcut_field' ),
			'commandify-settings',
			'commandify_general_section',
			array(
				'label_for'   => 'keyboard_shortcut',
				'description' => __( 'Default keyboard shortcut to open the command palette', 'commandify' ),
				'default'     => 'cmd+k',
			)
		);

		// Only show this setting for WordPress 6.9+ which introduced the built-in command palette.
		if ( version_compare( get_bloginfo( 'version' ), '6.9', '>=' ) ) {
			add_settings_field(
				'disable_wp_command_palette',
				__( 'WordPress Command Palette', 'commandify' ),
				array( $this, 'render_checkbox_field' ),
				'commandify-settings',
				'commandify_general_section',
				array(
					'label_for'   => 'disable_wp_command_palette',
					'description' => __( 'Disable the default WordPress command palette (Cmd/Ctrl+K) to prevent conflicts with Commandify', 'commandify' ),
					'default'     => true,
				)
			);
		}

		add_settings_field(
			'show_recent_commands',
			__( 'Show Recent Commands', 'commandify' ),
			array( $this, 'render_checkbox_field' ),
			'commandify-settings',
			'commandify_general_section',
			array(
				'label_for'   => 'show_recent_commands',
				'description' => __( 'Show recently used commands in the default view (Pro feature)', 'commandify' ),
				'default'     => true,
			)
		);

		// Allow Pro features to register their own settings.
		do_action( 'commandify_register_settings', $this );

		// Performance Settings Section.
		add_settings_section(
			'commandify_performance_section',
			__( 'Performance Settings', 'commandify' ),
			array( $this, 'render_performance_section' ),
			'commandify-settings'
		);

		add_settings_field(
			'results_per_page',
			__( 'Results Per Page', 'commandify' ),
			array( $this, 'render_number_field' ),
			'commandify-settings',
			'commandify_performance_section',
			array(
				'label_for'   => 'results_per_page',
				'description' => __( 'Maximum number of results to display at once', 'commandify' ),
				'default'     => 50,
				'min'         => 10,
				'max'         => 100,
			)
		);

		add_settings_field(
			'debounce_delay',
			__( 'Search Debounce Delay (ms)', 'commandify' ),
			array( $this, 'render_number_field' ),
			'commandify-settings',
			'commandify_performance_section',
			array(
				'label_for'   => 'debounce_delay',
				'description' => __( 'Delay before search starts while typing (milliseconds)', 'commandify' ),
				'default'     => 150,
				'min'         => 0,
				'max'         => 1000,
			)
		);

		add_settings_field(
			'cache_ttl',
			__( 'Cache Duration (hours)', 'commandify' ),
			array( $this, 'render_number_field' ),
			'commandify-settings',
			'commandify_performance_section',
			array(
				'label_for'   => 'cache_ttl',
				'description' => __( 'How long to cache commands and search results', 'commandify' ),
				'default'     => 1,
				'min'         => 1,
				'max'         => 24,
			)
		);
	}

	public function render_general_section() {
		echo '<p>' . esc_html__( 'Configure the basic behavior of the command palette.', 'commandify' ) . '</p>';
	}

	public function render_performance_section() {
		echo '<p>' . esc_html__( 'Optimize the performance and responsiveness of the command palette.', 'commandify' ) . '</p>';
	}

	public function render_checkbox_field( $args ) {
		$settings = $this->get_settings();
		$value    = isset( $settings[ $args['label_for'] ] ) ? $settings[ $args['label_for'] ] : $args['default'];
		?>
		<label>
			<input
				type="checkbox"
				id="<?php echo esc_attr( $args['label_for'] ); ?>"
				name="<?php echo esc_attr( self::OPTION_KEY ); ?>[<?php echo esc_attr( $args['label_for'] ); ?>]"
				value="1"
				<?php checked( $value, true ); ?>
			/>
			<?php echo esc_html( $args['description'] ); ?>
		</label>
		<?php
	}

	public function render_shortcut_field( $args ) {
		$settings = $this->get_settings();
		$value    = isset( $settings[ $args['label_for'] ] ) ? $settings[ $args['label_for'] ] : $args['default'];

		// Common presets - values are the same, labels will change based on OS
		$presets = array(
			'mod+k'       => array(
				'mac'     => __( '⌘ + K', 'commandify' ),
				'windows' => __( 'Ctrl+K', 'commandify' ),
			),
			'mod+p'       => array(
				'mac'     => __( '⌘ + P', 'commandify' ),
				'windows' => __( 'Ctrl+P', 'commandify' ),
			),
			'mod+e'       => array(
				'mac'     => __( '⌘ + E', 'commandify' ),
				'windows' => __( 'Ctrl+E', 'commandify' ),
			),
			'mod+shift+k' => array(
				'mac'     => __( '⌘ + ⇧ + K', 'commandify' ),
				'windows' => __( 'Ctrl+Shift+K', 'commandify' ),
			),
			'alt+space'   => array(
				'mac'     => __( '⌥Space', 'commandify' ),
				'windows' => __( 'Alt+Space', 'commandify' ),
			),
			'mod+shift+p' => array(
				'mac'     => __( '⌘ + ⇧ + P', 'commandify' ),
				'windows' => __( 'Ctrl+Shift+P', 'commandify' ),
			),
			'mod+shift+e' => array(
				'mac'     => __( '⌘ + ⇧ + E', 'commandify' ),
				'windows' => __( 'Ctrl+Shift+E', 'commandify' ),
			),
			'mod+alt+k'   => array(
				'mac'     => __( '⌘ + ⌥ + K', 'commandify' ),
				'windows' => __( 'Ctrl+Alt+K', 'commandify' ),
			),
			'mod+alt+p'   => array(
				'mac'     => __( '⌘ + ⌥ + P', 'commandify' ),
				'windows' => __( 'Ctrl+Alt+P', 'commandify' ),
			),
			// Double-tap shortcuts (press same key twice)
			'shift+shift' => array(
				'mac'     => __( '⇧ ⇧ (Double Shift)', 'commandify' ),
				'windows' => __( 'Shift Shift (Double Shift)', 'commandify' ),
			),
			'mod+mod'     => array(
				'mac'     => __( '⌘ ⌘ (Double Cmd)', 'commandify' ),
				'windows' => __( 'Ctrl Ctrl (Double Ctrl)', 'commandify' ),
			),
			'alt+alt'     => array(
				'mac'     => __( '⌥ ⌥ (Double Option)', 'commandify' ),
				'windows' => __( 'Alt Alt (Double Alt)', 'commandify' ),
			),
		);
		?>
		<div class="commandify-shortcut-field">
			<!-- Hidden input for form submission (stores mod format) -->
			<input
				type="hidden"
				id="<?php echo esc_attr( $args['label_for'] ); ?>"
				name="<?php echo esc_attr( self::OPTION_KEY ); ?>[<?php echo esc_attr( $args['label_for'] ); ?>]"
				value="<?php echo esc_attr( $value ); ?>"
				class="commandify-shortcut-hidden"
			/>
			<!-- Visible input for display (shows cmd/Ctrl based on OS) -->
			<input
				type="text"
				class="regular-text commandify-shortcut-input"
				data-target="<?php echo esc_attr( $args['label_for'] ); ?>"
				value=""
			/>

			<!-- Quick presets -->
			<div class="commandify-shortcut-presets" style="margin-top: 8px;">
				<?php foreach ( $presets as $preset_value => $preset_labels ) : ?>
					<button
						type="button"
						class="button button-small commandify-preset-btn <?php echo $value === $preset_value ? 'button-primary' : ''; ?>"
						data-shortcut="<?php echo esc_attr( $preset_value ); ?>"
						data-target="<?php echo esc_attr( $args['label_for'] ); ?>"
						data-label-mac="<?php echo esc_attr( $preset_labels['mac'] ); ?>"
						data-label-windows="<?php echo esc_attr( $preset_labels['windows'] ); ?>"
						style="margin-right: 5px; margin-bottom: 5px;"
					>
						<!-- Label will be set by JavaScript based on OS -->
					</button>
				<?php endforeach; ?>
			</div>

			<p class="description" style="margin-top: 8px;">
				<?php echo esc_html( $args['description'] ); ?><br>
				<?php esc_html_e( 'Click the field and press your keys, or use the preset buttons above.', 'commandify' ); ?>
			</p>
		</div>

		<?php
		// Enqueue the JavaScript for key capture
		$this->enqueue_shortcut_capture_script();
	}

	public function render_number_field( $args ) {
		$settings = $this->get_settings();
		$value    = isset( $settings[ $args['label_for'] ] ) ? $settings[ $args['label_for'] ] : $args['default'];
		?>
		<input
			type="number"
			id="<?php echo esc_attr( $args['label_for'] ); ?>"
			name="<?php echo esc_attr( self::OPTION_KEY ); ?>[<?php echo esc_attr( $args['label_for'] ); ?>]"
			value="<?php echo esc_attr( $value ); ?>"
			min="<?php echo esc_attr( $args['min'] ); ?>"
			max="<?php echo esc_attr( $args['max'] ); ?>"
			class="small-text"
		/>
		<p class="description"><?php echo esc_html( $args['description'] ); ?></p>
		<?php
	}

	/**
	 * Enqueue JavaScript for key capture functionality
	 */
	private function enqueue_shortcut_capture_script() {
		static $enqueued = false;

		if ( $enqueued ) {
			return;
		}

		$enqueued = true;
		?>
		<script type="text/javascript">
		(function($) {
			'use strict';

			$(document).ready(function() {
				// Detect OS
				const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;

				// Convert mod to cmd/Ctrl for display
				function modToDisplay(value) {
					if (!value) return value;
					return value.replace(/\bmod\b/g, isMac ? 'cmd' : 'ctrl');
				}

				// Convert cmd/Ctrl back to mod for storage
				function displayToMod(value) {
					if (!value) return value;
					// Convert both 'cmd' and 'ctrl' (case insensitive) to 'mod'
					return value.replace(/\b(cmd|ctrl)\b/gi, 'mod');
				}

				// Update preset button labels based on OS
				$('.commandify-preset-btn').each(function() {
					const label = isMac
						? $(this).data('label-mac')
						: $(this).data('label-windows');
					$(this).text(label);
				});

				// Convert stored values (mod) to display values (cmd/Ctrl) on page load
				$('.commandify-shortcut-input').each(function() {
					const target = $(this).data('target');
					const hiddenInput = $('#' + target);
					const storedValue = hiddenInput.val() || '';
					const displayValue = modToDisplay(storedValue);
					$(this).val(displayValue);

					// Set placeholder to the saved value (or default if empty)
					const placeholderValue = displayValue || (isMac ? 'cmd+k' : 'Ctrl+k');
					$(this).attr('placeholder', placeholderValue);
				});

				// Update hidden input when visible input changes (manual typing)
				$('.commandify-shortcut-input').on('blur', function() {
					// Convert display value back to mod for storage
					const displayValue = $(this).val();
					const storedValue = displayToMod(displayValue);
					const target = $(this).data('target');

					// Update hidden input with mod format for form submission
					$('#' + target).val(storedValue);
				});

				// Update preset buttons based on current value
				function updatePresetButtons(target, value) {
					$('.commandify-preset-btn[data-target="' + target + '"]')
						.removeClass('button-primary')
						.filter('[data-shortcut="' + value + '"]')
						.addClass('button-primary');
				}

				// Initialize preset buttons based on current value
				$('.commandify-shortcut-input').each(function() {
					const target = $(this).data('target');
					const hiddenInput = $('#' + target);
					const storedValue = hiddenInput.val() || '';

					if (storedValue) {
						updatePresetButtons(target, storedValue);
					}
				});

				// Preset buttons
				$('.commandify-preset-btn').on('click', function(e) {
					e.preventDefault();
					const shortcut = $(this).data('shortcut'); // This is in mod format
					const target = $(this).data('target');

					// Store as mod
					$('#' + target).val(shortcut);

					// Display as cmd/Ctrl
					const displayValue = modToDisplay(shortcut);
					$('.commandify-shortcut-input[data-target="' + target + '"]').val(displayValue);

					updatePresetButtons(target, shortcut);
				});

				// Update preset buttons when manually typing
				$('.commandify-shortcut-input').on('input', function() {
					const displayValue = $(this).val();
					const storedValue = displayToMod(displayValue);
					const target = $(this).data('target');

					// Update hidden input with mod format for form submission
					$('#' + target).val(storedValue);

					updatePresetButtons(target, storedValue);
				});

				// Ensure hidden input is updated before form submission
				$('form').on('submit', function() {
					$('.commandify-shortcut-input').each(function() {
						const displayValue = $(this).val();
						const storedValue = displayToMod(displayValue);
						const target = $(this).data('target');
						$('#' + target).val(storedValue);
					});
				});
			});
		})(jQuery);
		</script>
		<?php
	}

	/**
	 * Get settings tabs without coupling Free to the Pro licensing implementation.
	 *
	 * @return array Tab slugs and labels.
	 */
	public static function get_tabs() {
		$tabs = apply_filters(
			'commandify_settings_tabs',
			array(
				'general'     => __( 'General', 'commandify' ),
				'performance' => __( 'Performance', 'commandify' ),
				'preferences' => __( 'User Preferences', 'commandify' ),
			)
		);
		// Keep licensing last even when another add-on contributes a tab.
		if ( isset( $tabs['license'] ) ) {
			$label = $tabs['license'];
			unset( $tabs['license'] );
			$tabs['license'] = $label;
		}
		return $tabs;
	}

	/**
	 * Get an administrator-selected tab, falling back safely for unknown input.
	 *
	 * @return string Tab slug.
	 */
	public static function get_current_tab() {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only navigation; saving uses its own nonce.
		$tab = isset( $_GET['tab'] ) && is_string( $_GET['tab'] ) ? sanitize_key( wp_unslash( $_GET['tab'] ) ) : 'general';
		return array_key_exists( $tab, self::get_tabs() ) ? $tab : 'general';
	}

	/**
	 * Build a tab URL shared by the page and add-ons.
	 *
	 * @param string $tab Tab slug.
	 * @return string Settings URL.
	 */
	public static function get_tab_url( $tab = 'general' ) {
		return add_query_arg(
			array(
				'page' => 'commandify-settings',
				'tab'  => $tab,
			),
			admin_url( 'options-general.php' )
		);
	}

	public function render_settings_page() {
		if ( ! self::user_can_manage_commandify() ) {
			wp_die(
				esc_html__( 'You do not have sufficient permissions to access this page.', 'commandify' ),
				esc_html__( 'Access Denied', 'commandify' ),
				array( 'response' => 403 )
			);
		}

		$tab = self::get_current_tab();
		if ( 'performance' === $tab && isset( $_POST['commandify_clear_cache'] ) && check_admin_referer( 'commandify_clear_cache' ) ) {
			Cache::clear();
			delete_transient( Cache::menu_key() );
			echo '<div class="notice notice-success is-dismissible"><p>' . esc_html__( 'Cache cleared successfully!', 'commandify' ) . '</p></div>';
		}
		?>
		<div class="wrap">
			<h1><?php esc_html_e( 'Commandify', 'commandify' ); ?></h1>
			<nav class="nav-tab-wrapper" aria-label="<?php esc_attr_e( 'Commandify settings', 'commandify' ); ?>">
				<?php foreach ( self::get_tabs() as $slug => $label ) : ?>
					<a class="nav-tab <?php echo $tab === $slug ? 'nav-tab-active' : ''; ?>" href="<?php echo esc_url( self::get_tab_url( $slug ) ); ?>" <?php echo $tab === $slug ? 'aria-current="page"' : ''; ?>><?php echo esc_html( $label ); ?></a>
				<?php endforeach; ?>
			</nav>

			<?php if ( in_array( $tab, array( 'general', 'performance' ), true ) ) : ?>
				<?php settings_errors( self::OPTION_KEY ); ?>
				<form method="post" action="options.php">
					<?php settings_fields( 'commandify_settings_group' ); ?>
					<input type="hidden" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[_tab]" value="<?php echo esc_attr( $tab ); ?>">
					<?php
					$this->render_tab_sections( $tab );
					submit_button( __( 'Save Settings', 'commandify' ) );
					?>
				</form>
				<?php if ( 'performance' === $tab ) : ?>
					<hr>
					<h2><?php esc_html_e( 'Cache Management', 'commandify' ); ?></h2>
					<p><?php esc_html_e( 'Clear all cached commands and search results.', 'commandify' ); ?></p>
					<form method="post" action="<?php echo esc_url( self::get_tab_url( 'performance' ) ); ?>">
						<?php wp_nonce_field( 'commandify_clear_cache' ); ?>
						<button type="submit" name="commandify_clear_cache" class="button button-secondary"><?php esc_html_e( 'Clear Cache', 'commandify' ); ?></button>
					</form>
				<?php endif; ?>
			<?php elseif ( 'preferences' === $tab ) : ?>
				<?php
				$notice_key = 'commandify_preferences_notice_' . get_current_user_id();
				$notice     = get_transient( $notice_key );
				delete_transient( $notice_key );
				if ( $notice ) :
					?>
					<div class="notice <?php echo 'saved' === $notice ? 'notice-success' : 'notice-error'; ?>"><p><?php echo 'saved' === $notice ? esc_html__( 'Preferences saved.', 'commandify' ) : esc_html__( 'Preferences could not be saved. Please try again.', 'commandify' ); ?></p></div>
				<?php endif; ?>
				<p><?php esc_html_e( 'These preferences apply to your account and override the global defaults. Leave a field empty to use its global default.', 'commandify' ); ?></p>
				<form id="commandify-preferences-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
					<input type="hidden" name="action" value="commandify_save_preferences">
					<?php
					wp_nonce_field( 'update-user_' . get_current_user_id() );
					$this->render_user_profile_fields( wp_get_current_user() );
					submit_button( __( 'Save Preferences', 'commandify' ) );
					?>
				</form>
			<?php else : ?>
				<?php do_action( 'commandify_settings_tab_' . $tab ); ?>
			<?php endif; ?>
		</div>
		<?php
	}

	/**
	 * Render existing Settings API fields without changing their registration hooks.
	 *
	 * @param string $tab Settings tab.
	 */
	private function render_tab_sections( $tab ) {
		global $wp_settings_sections;
		$section_id = 'commandify_' . $tab . '_section';
		$section    = $wp_settings_sections['commandify-settings'][ $section_id ] ?? null;
		if ( ! $section ) {
			return;
		}
		echo '<h2>' . esc_html( $section['title'] ) . '</h2>';
		if ( is_callable( $section['callback'] ) ) {
			call_user_func( $section['callback'], $section );
		}
		echo '<table class="form-table" role="presentation">';
		do_settings_fields( 'commandify-settings', $section_id );
		echo '</table>';
	}

	/** Save only the current administrator's personal preferences using profile validation. */
	public function save_preferences_tab() {
		if ( ! self::user_can_manage_commandify() || ! current_user_can( 'edit_user', get_current_user_id() ) ) {
			wp_die( esc_html__( 'You do not have permission to manage these preferences.', 'commandify' ), '', array( 'response' => 403 ) );
		}
		$saved = $this->save_user_profile_fields( get_current_user_id() );
		set_transient( 'commandify_preferences_notice_' . get_current_user_id(), $saved ? 'saved' : 'error', MINUTE_IN_SECONDS );
		wp_safe_redirect( self::get_tab_url( 'preferences' ) );
		exit;
	}

	public function sanitize_settings( $input ) {
		$input = is_array( $input ) ? $input : array();
		if ( isset( $input['_tab'] ) && ! in_array( $input['_tab'], array( 'general', 'performance' ), true ) ) {
			return $this->get_settings();
		}
		$sanitized = array();

		$sanitized['enable_palette'] = isset( $input['enable_palette'] ) ? true : false;

		$sanitized['enable_frontend'] = isset( $input['enable_frontend'] ) ? true : false;

		$sanitized['show_admin_bar_launcher'] = isset( $input['show_admin_bar_launcher'] ) ? true : false;

		$sanitized['keyboard_shortcut'] = isset( $input['keyboard_shortcut'] )
			? sanitize_text_field( $input['keyboard_shortcut'] )
			: 'mod+k';

		$sanitized['disable_wp_command_palette'] = isset( $input['disable_wp_command_palette'] ) ? true : false;

		$sanitized['show_recent_commands'] = isset( $input['show_recent_commands'] ) ? true : false;

		$sanitized['results_per_page'] = isset( $input['results_per_page'] )
			? absint( $input['results_per_page'] )
			: 50;
		if ( $sanitized['results_per_page'] < 10 ) {
			$sanitized['results_per_page'] = 10;
		}
		if ( $sanitized['results_per_page'] > 100 ) {
			$sanitized['results_per_page'] = 100;
		}

		$sanitized['debounce_delay'] = isset( $input['debounce_delay'] )
			? absint( $input['debounce_delay'] )
			: 150;
		if ( $sanitized['debounce_delay'] < 0 ) {
			$sanitized['debounce_delay'] = 0;
		}
		if ( $sanitized['debounce_delay'] > 1000 ) {
			$sanitized['debounce_delay'] = 1000;
		}

		$sanitized['cache_ttl'] = isset( $input['cache_ttl'] )
			? absint( $input['cache_ttl'] )
			: 1;
		if ( $sanitized['cache_ttl'] < 1 ) {
			$sanitized['cache_ttl'] = 1;
		}
		if ( $sanitized['cache_ttl'] > 24 ) {
			$sanitized['cache_ttl'] = 24;
		}

		// Allow Pro features to sanitize their own settings.
		$sanitized = apply_filters( 'commandify_sanitize_settings', $sanitized, $input );

		if ( isset( $input['_tab'] ) ) {
			global $wp_settings_fields;
			$section = 'commandify_' . $input['_tab'] . '_section';
			$fields  = $wp_settings_fields['commandify-settings'][ $section ] ?? array();
			return array_merge( $this->get_settings(), array_intersect_key( $sanitized, $fields ) );
		}
		return $sanitized;
	}

	public function get_settings() {
		$defaults = array(
			'enable_palette'             => true,
			'enable_frontend'            => false,
			'show_admin_bar_launcher'    => true,
			'keyboard_shortcut'          => 'mod+k',
			'disable_wp_command_palette' => true,
			'show_recent_commands'       => true,
			'results_per_page'           => 50,
			'debounce_delay'             => 150,
			'cache_ttl'                  => 1,
		);

		// Allow Pro features to add their own defaults.
		$defaults = apply_filters( 'commandify_settings_defaults', $defaults );

		$settings = get_option( self::OPTION_KEY, array() );
		return wp_parse_args( $settings, $defaults );
	}

	// User Preferences Methods.
	public static function get_user_preferences( $user_id = null ) {
		if ( ! $user_id ) {
			$user_id = get_current_user_id();
		}

		$defaults = array(
			'keyboard_shortcut' => null,
			'results_per_page'  => null,
			'debounce_delay'    => null,
			'hidden_commands'   => array(),
		);

		$prefs = get_user_meta( $user_id, self::USER_PREFS_KEY, true );

		if ( ! is_array( $prefs ) ) {
			$prefs = array();
		}

		return wp_parse_args( $prefs, $defaults );
	}

	public static function update_user_preferences( $preferences, $user_id = null ) {
		if ( ! $user_id ) {
			$user_id = get_current_user_id();
		}

		$current_prefs = self::get_user_preferences( $user_id );

		// Sanitize.
		$sanitized = $current_prefs;

		if ( array_key_exists( 'keyboard_shortcut', $preferences ) ) {
			$sanitized['keyboard_shortcut'] = null === $preferences['keyboard_shortcut'] || '' === $preferences['keyboard_shortcut']
				? null
				: sanitize_text_field( $preferences['keyboard_shortcut'] );
		}

		if ( array_key_exists( 'results_per_page', $preferences ) ) {
			$value                         = absint( $preferences['results_per_page'] );
			$sanitized['results_per_page'] = ( $value >= 10 && $value <= 100 ) ? $value : null;
		}

		return $current_prefs === $sanitized || update_user_meta( $user_id, self::USER_PREFS_KEY, $sanitized );
	}

	public static function get_effective_preferences( $user_id = null ) {
		$instance        = self::get_instance();
		$global_settings = $instance->get_settings();
		$user_prefs      = self::get_user_preferences( $user_id );

		return array(
			'keyboard_shortcut'    => null !== $user_prefs['keyboard_shortcut'] ? $user_prefs['keyboard_shortcut'] : $global_settings['keyboard_shortcut'],
			'results_per_page'     => null !== $user_prefs['results_per_page'] ? $user_prefs['results_per_page'] : $global_settings['results_per_page'],
			'debounce_delay'       => null !== $user_prefs['debounce_delay'] ? $user_prefs['debounce_delay'] : $global_settings['debounce_delay'],
			'hidden_commands'      => $user_prefs['hidden_commands'] ?? array(),
			'show_recent_commands' => $global_settings['show_recent_commands'] ?? true,
		);
	}

	/**
	 * Check if user can manage Commandify settings
	 * Only super admin (multisite) or admin (if no super admin exists in single-site)
	 *
	 * @return bool
	 */
	public static function user_can_manage_commandify() {
		// For multisite, only super admins can manage settings.
		if ( is_multisite() ) {
			return is_super_admin();
		}

		// For single-site, check if current user is super admin.
		if ( is_super_admin() ) {
			return true;
		}

		// If no super admin exists, allow administrators.
		// Check if there are any super admins in the system.
		$super_admins = get_super_admins();

		// If no super admins exist, allow administrators.
		if ( empty( $super_admins ) ) {
			return current_user_can( 'manage_options' );
		}

		return false;
	}

	/**
	 * Render user profile fields for Commandify preferences
	 *
	 * @param \WP_User $user The user object.
	 */
	public function render_user_profile_fields( $user ) {
		$global_settings = $this->get_settings();
		$user_prefs      = self::get_user_preferences( $user->ID );

		// Keyboard shortcut presets (same as main settings).
		$presets = array(
			'mod+k'       => array(
				'mac'     => __( '⌘ + K', 'commandify' ),
				'windows' => __( 'Ctrl+K', 'commandify' ),
			),
			'mod+p'       => array(
				'mac'     => __( '⌘ + P', 'commandify' ),
				'windows' => __( 'Ctrl+P', 'commandify' ),
			),
			'mod+e'       => array(
				'mac'     => __( '⌘ + E', 'commandify' ),
				'windows' => __( 'Ctrl+E', 'commandify' ),
			),
			'mod+shift+k' => array(
				'mac'     => __( '⌘ + ⇧ + K', 'commandify' ),
				'windows' => __( 'Ctrl+Shift+K', 'commandify' ),
			),
			'alt+space'   => array(
				'mac'     => __( '⌥Space', 'commandify' ),
				'windows' => __( 'Alt+Space', 'commandify' ),
			),
			'mod+shift+p' => array(
				'mac'     => __( '⌘ + ⇧ + P', 'commandify' ),
				'windows' => __( 'Ctrl+Shift+P', 'commandify' ),
			),
			'mod+shift+e' => array(
				'mac'     => __( '⌘ + ⇧ + E', 'commandify' ),
				'windows' => __( 'Ctrl+Shift+E', 'commandify' ),
			),
			'mod+alt+k'   => array(
				'mac'     => __( '⌘ + ⌥ + K', 'commandify' ),
				'windows' => __( 'Ctrl+Alt+K', 'commandify' ),
			),
			'mod+alt+p'   => array(
				'mac'     => __( '⌘ + ⌥ + P', 'commandify' ),
				'windows' => __( 'Ctrl+Alt+P', 'commandify' ),
			),
			'shift+shift' => array(
				'mac'     => __( '⇧ ⇧ (Double Shift)', 'commandify' ),
				'windows' => __( 'Shift Shift (Double Shift)', 'commandify' ),
			),
			'mod+mod'     => array(
				'mac'     => __( '⌘ ⌘ (Double Cmd)', 'commandify' ),
				'windows' => __( 'Ctrl Ctrl (Double Ctrl)', 'commandify' ),
			),
			'alt+alt'     => array(
				'mac'     => __( '⌥ ⌥ (Double Option)', 'commandify' ),
				'windows' => __( 'Alt Alt (Double Alt)', 'commandify' ),
			),
		);
		?>
		<h2><?php esc_html_e( 'Commandify Preferences', 'commandify' ); ?></h2>
		<p class="description">
			<?php esc_html_e( 'Customize your personal command palette settings. These settings will override the global defaults.', 'commandify' ); ?>
		</p>

		<table class="form-table" role="presentation">
			<tr>
				<th scope="row">
					<label for="commandify_keyboard_shortcut">
						<?php esc_html_e( 'Keyboard Shortcut', 'commandify' ); ?>
					</label>
				</th>
				<td>
					<div class="commandify-shortcut-field">
						<!-- Hidden input for form submission (stores mod format) -->
						<input
							type="hidden"
							id="commandify_keyboard_shortcut"
							name="commandify_keyboard_shortcut"
							value="<?php echo esc_attr( $user_prefs['keyboard_shortcut'] ?: '' ); ?>"
							class="commandify-shortcut-hidden-profile"
						/>
						<!-- Visible input for display (shows cmd/Ctrl based on OS) -->
						<input
							type="text"
							class="regular-text commandify-shortcut-input-profile"
							data-target="commandify_keyboard_shortcut"
							value=""
							placeholder="<?php echo esc_attr( $global_settings['keyboard_shortcut'] ); ?>"
						/>

						<!-- Quick presets -->
						<div class="commandify-shortcut-presets" style="margin-top: 8px;">
							<?php foreach ( $presets as $preset_value => $preset_labels ) : ?>
								<button
									type="button"
									class="button button-small commandify-preset-btn-profile <?php echo ( $user_prefs['keyboard_shortcut'] ?: $global_settings['keyboard_shortcut'] ) === $preset_value ? 'button-primary' : ''; ?>"
									data-shortcut="<?php echo esc_attr( $preset_value ); ?>"
									data-target="commandify_keyboard_shortcut"
									data-label-mac="<?php echo esc_attr( $preset_labels['mac'] ); ?>"
									data-label-windows="<?php echo esc_attr( $preset_labels['windows'] ); ?>"
									style="margin-right: 5px; margin-bottom: 5px;"
								>
									<!-- Label will be set by JavaScript based on OS -->
								</button>
							<?php endforeach; ?>
						</div>

						<p class="description" style="margin-top: 8px;">
							<?php
							printf(
								/* translators: %s: Default keyboard shortcut */
								esc_html__( 'Leave empty to use global default (%s). Click the field and press your keys, or use the preset buttons above.', 'commandify' ),
								esc_html( $global_settings['keyboard_shortcut'] )
							);
							?>
						</p>
					</div>
				</td>
			</tr>

			<tr>
				<th scope="row">
					<label for="commandify_results_per_page">
						<?php esc_html_e( 'Results Per Page', 'commandify' ); ?>
					</label>
				</th>
				<td>
					<input
						type="number"
						name="commandify_results_per_page"
						id="commandify_results_per_page"
						value="<?php echo esc_attr( $user_prefs['results_per_page'] ?: '' ); ?>"
						min="10"
						max="100"
						class="small-text"
						placeholder="<?php echo esc_attr( $global_settings['results_per_page'] ); ?>"
					/>
					<p class="description">
						<?php
						printf(
							/* translators: %d: Default results per page */
							esc_html__( 'Leave empty to use global default (%d). Range: 10-100', 'commandify' ),
							absint( $global_settings['results_per_page'] )
						);
						?>
					</p>
				</td>
			</tr>

			<tr>
				<th scope="row">
					<?php esc_html_e( 'Clear Cache', 'commandify' ); ?>
				</th>
				<td>
					<button
						type="button"
						class="button button-secondary"
						id="commandify_clear_cache_btn"
						onclick="commandifyClearUserCache(<?php echo absint( $user->ID ); ?>)"
					>
						<?php esc_html_e( 'Clear My Cache', 'commandify' ); ?>
					</button>
					<p class="description">
						<?php esc_html_e( 'Clear cached commands and search results for your user session.', 'commandify' ); ?>
					</p>
					<div id="commandify_cache_message" style="margin-top: 10px;"></div>
				</td>
			</tr>
		</table>

		<script type="text/javascript">
		(function($) {
			'use strict';

			$(document).ready(function() {
				// Detect OS
				const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;

				// Convert mod to cmd/Ctrl for display
				function modToDisplay(value) {
					if (!value) return value;
					return value.replace(/\bmod\b/g, isMac ? 'cmd' : 'ctrl');
				}

				// Convert cmd/Ctrl back to mod for storage
				function displayToMod(value) {
					if (!value) return value;
					return value.replace(/\b(cmd|ctrl)\b/gi, 'mod');
				}

				// Update preset button labels based on OS
				$('.commandify-preset-btn-profile').each(function() {
					const label = isMac
						? $(this).data('label-mac')
						: $(this).data('label-windows');
					$(this).text(label);
				});

				// Convert stored values (mod) to display values (cmd/Ctrl) on page load
				$('.commandify-shortcut-input-profile').each(function() {
					const target = $(this).data('target');
					const hiddenInput = $('#' + target);
					const storedValue = hiddenInput.val() || '';
					const displayValue = modToDisplay(storedValue);
					$(this).val(displayValue);

					// Set placeholder to the global default
					const placeholderValue = $(this).attr('placeholder');
					if (placeholderValue) {
						$(this).attr('placeholder', modToDisplay(placeholderValue));
					}
				});

				// Update hidden input when visible input changes (manual typing)
				$('.commandify-shortcut-input-profile').on('blur', function() {
					const displayValue = $(this).val();
					const storedValue = displayToMod(displayValue);
					const target = $(this).data('target');
					$('#' + target).val(storedValue);
				});

				// Update preset buttons based on current value
				function updatePresetButtons(target, value) {
					$('.commandify-preset-btn-profile[data-target="' + target + '"]')
						.removeClass('button-primary')
						.filter('[data-shortcut="' + value + '"]')
						.addClass('button-primary');
				}

				// Initialize preset buttons based on current value
				$('.commandify-shortcut-input-profile').each(function() {
					const target = $(this).data('target');
					const hiddenInput = $('#' + target);
					const storedValue = hiddenInput.val() || '';

					if (storedValue) {
						updatePresetButtons(target, storedValue);
					}
				});

				// Preset buttons
				$('.commandify-preset-btn-profile').on('click', function(e) {
					e.preventDefault();
					const shortcut = $(this).data('shortcut');
					const target = $(this).data('target');

					// Store as mod
					$('#' + target).val(shortcut);

					// Display as cmd/Ctrl
					const displayValue = modToDisplay(shortcut);
					$('.commandify-shortcut-input-profile[data-target="' + target + '"]').val(displayValue);

					updatePresetButtons(target, shortcut);
				});

				// Update preset buttons when manually typing
				$('.commandify-shortcut-input-profile').on('input', function() {
					const displayValue = $(this).val();
					const storedValue = displayToMod(displayValue);
					const target = $(this).data('target');

					$('#' + target).val(storedValue);
					updatePresetButtons(target, storedValue);
				});

				// Ensure hidden input is updated before form submission
				$('form#your-profile, form#commandify-preferences-form').on('submit', function() {
					$('.commandify-shortcut-input-profile').each(function() {
						const displayValue = $(this).val();
						const storedValue = displayToMod(displayValue);
						const target = $(this).data('target');
						$('#' + target).val(storedValue);
					});
				});
			});
		})(jQuery);

		function commandifyClearUserCache(userId) {
			const button = document.getElementById('commandify_clear_cache_btn');
			const messageDiv = document.getElementById('commandify_cache_message');

			button.disabled = true;
			button.textContent = '<?php echo esc_js( __( 'Clearing...', 'commandify' ) ); ?>';

			fetch('<?php echo esc_url( rest_url( 'commandify/v1/user/clear-cache' ) ); ?>', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'X-WP-Nonce': '<?php echo esc_js( wp_create_nonce( 'wp_rest' ) ); ?>'
				},
				body: JSON.stringify({ user_id: userId })
			})
			.then(response => response.json())
			.then(data => {
				if (data.success) {
					messageDiv.innerHTML = '<div class="notice notice-success inline"><p>' + data.message + '</p></div>';
				} else {
					messageDiv.innerHTML = '<div class="notice notice-error inline"><p>' + (data.message || '<?php echo esc_js( __( 'Failed to clear cache', 'commandify' ) ); ?>') + '</p></div>';
				}
			})
			.catch(error => {
				messageDiv.innerHTML = '<div class="notice notice-error inline"><p><?php echo esc_js( __( 'Error clearing cache', 'commandify' ) ); ?></p></div>';
			})
			.finally(() => {
				button.disabled = false;
				button.textContent = '<?php echo esc_js( __( 'Clear My Cache', 'commandify' ) ); ?>';
				setTimeout(() => {
					messageDiv.innerHTML = '';
				}, 3000);
			});
		}
		</script>
		<?php
	}

	/**
	 * Save user profile fields for Commandify preferences
	 *
	 * @param int $user_id The user ID.
	 * @return bool Whether preferences were saved.
	 */
	public function save_user_profile_fields( $user_id ) {
		if ( ! current_user_can( 'edit_user', $user_id ) ) {
			return false;
		}

		check_admin_referer( 'update-user_' . $user_id );

		$preferences = array();

		// Keyboard Shortcut - only save if not empty.
		if ( isset( $_POST['commandify_keyboard_shortcut'] ) ) {
			$shortcut = sanitize_text_field( wp_unslash( $_POST['commandify_keyboard_shortcut'] ) );
			if ( '' !== $shortcut ) {
				$preferences['keyboard_shortcut'] = $shortcut;
			} else {
				// Empty means reset to global default.
				$preferences['keyboard_shortcut'] = null;
			}
		}

		// Results Per Page - only save if not empty.
		if ( isset( $_POST['commandify_results_per_page'] ) ) {
			$results = absint( $_POST['commandify_results_per_page'] );
			if ( $results > 0 ) {
				$preferences['results_per_page'] = $results;
			} else {
				// Empty or 0 means reset to global default.
				$preferences['results_per_page'] = null;
			}
		}

		// Always update preferences to allow resetting to null.
		return self::update_user_preferences( $preferences, $user_id );
	}
}

