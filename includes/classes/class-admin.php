<?php
/**
 * Admin class
 *
 * Manage all admin related functionality
 *
 * @package ChiliDevs\SpotSearch
 */

declare(strict_types=1);

namespace ChiliDevs\SpotSearch\Inc;

use ChiliDevs\SpotSearch\Inc\Traits\Singleton;

/**
 * Admin class.
 */
class Admin {

	use Singleton;

	/**
	 * Load automatically when class initiate
	 *
	 * @return void
	 */
	public function __construct() {
		$this->setup_hooks();
	}

	/**
	 * Load all hooks.
	 *
	 * @return void
	 */
	public function setup_hooks(): void {
		add_action( 'admin_footer', [ $this, 'page' ] );
		add_action( 'admin_enqueue_scripts', [ $this, 'scripts' ], 10  );
		add_action( 'wp_before_admin_bar_render', [ $this, 'add_search_menu_quick_link' ] );
	}

	/**
	 * Render page.
	 *
	 * @return void
	 */
	public function page(): void {
		?>
		<div id="wp-spot-search"></div>
		<?php
	}

	/**
	 * Load scripts for menu page.
	 *
	 * @return void
	 */
	public function scripts(): void {
		$dependency = require_once WPSS_PATH . '/assets/build/main.asset.php';

		wp_register_script(
			'wpss-main-script',
			trailingslashit( WPSS_URL ) . 'assets/build/main.js',
			$dependency['dependencies'],
			$dependency['version'],
			true
		);

		wp_register_style(
			'wpss-main-style',
			trailingslashit( WPSS_URL ) . 'assets/build/main.css',
			[],
			WPSS_VERSION,
		);

		wp_enqueue_script( 'wpss-main-script' );
		wp_enqueue_style( 'wpss-main-style' );

		wp_localize_script( 'wpss-main-script', 'wpSpotSearch', [
			'search_data'   => apply_filters( 'wp_spot_search_get_search_data', $this->get_all_menues() ),
			'enabled_trash' => defined( 'EMPTY_TRASH_DAYS' ) && EMPTY_TRASH_DAYS > 0,
		] );
	}

	/**
	 * Add search menu in admin dashboard as a quick link.
	 *
	 * @return void
	 */
	public function add_search_menu_quick_link(): void {
		global $wp_admin_bar;

		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}

        $wp_admin_bar->add_menu( array(
            'id'     => 'wp-spot-search-menu',
            'parent' => 'top-secondary',
            'title'  => __( 'Search', 'wp-spot-search' ),
			'href'   => '#',
			'meta' => [
				'title' => __( 'Search anything', 'wp-spot-search' ), //This title will show on hover.
			]
        ) );

	}

	/**
	 * Get all menues from admin dashboard.
	 *
	 * @return array
	 */
	public function get_all_menues(): array {
		global $submenu, $menu;

		$full_array = [];

		foreach ( $menu as $item ) {
			if ( empty( $item[0] ) ) {
				continue;
			}

			$icons = end( $item );

			$submenu_items = [];

			if ( ! empty( $submenu[ $item[2] ] ) ) {
				$submenu_items = $submenu[ $item[2] ];
			}

			if ( ! empty( $submenu_items ) ) {
				$submenu_items = array_values( $submenu_items );
				$menu_hook     = get_plugin_page_hook( $submenu_items[0][2], $item[2] );
				$menu_file     = $submenu_items[0][2];
				$pos           = strpos( $menu_file, '?' );

				if ( false !== $pos ) {
					$menu_file = substr( $menu_file, 0, $pos );
				}

				if ( ! empty( $menu_hook ) || ( ( 'index.php' !== $submenu_items[0][2] ) && file_exists( WP_PLUGIN_DIR . "/$menu_file" ) && ! file_exists( ABSPATH . "/wp-admin/$menu_file" ) ) ) {
	            	$temp['url'] = get_admin_url( null, 'admin.php?page=' . $submenu_items[0][2] );
				} else {
	            	$temp['url'] = get_admin_url( null, $submenu_items[0][2] );
				}

				$temp = [];

				foreach ( $submenu_items as $sub_item ) {
					$menu_file = $item[2];
					$pos       = strpos( $menu_file, '?' );

					if ( false !== $pos ) {
						$menu_file = substr( $menu_file, 0, $pos );
					}

					$menu_hook = get_plugin_page_hook( $sub_item[2], $item[2] );
					$sub_file  = $sub_item[2];
					$pos       = strpos( $sub_file, '?' );

					if ( false !== $pos ) {
						$sub_file = substr( $sub_file, 0, $pos );
					}

					$temp['title']    = wptexturize( $sub_item[0] );
					$temp['subtitle'] = wptexturize( $item[0] );
		            $temp['group']    = 'Menu';
		            $temp['type']     = 'menu';
					$temp['icon']     = $icons;
					$temp['terms']    = [
						'menu',
						trim( preg_replace('/[0-9]+/', '', wp_strip_all_tags( $item[0] ) ) ),
						trim( preg_replace('/[0-9]+/', '', wp_strip_all_tags( wptexturize( $sub_item[0] ) ) ) ),
					];

					if ( ! empty( $menu_hook ) || ( ( 'index.php' !== $sub_item[2] ) && file_exists( WP_PLUGIN_DIR . "/$sub_file" ) && ! file_exists( ABSPATH . "/wp-admin/$sub_file" ) ) ) {
						// If admin.php is the current page or if the parent exists as a file in the plugins or admin dir
						if ( ( file_exists( WP_PLUGIN_DIR . "/$menu_file" ) && ! is_dir( WP_PLUGIN_DIR . "/{$item[2]}" ) ) || file_exists( $menu_file ) ) {
							$sub_item_url = add_query_arg( array( 'page' => $sub_item[2] ), $item[2] );
						} else {
							$sub_item_url = add_query_arg( array( 'page' => $sub_item[2] ), 'admin.php' );
						}

						$temp['url'] = wp_specialchars_decode( get_admin_url( null, $sub_item_url ) );
					} else {
						$temp['url'] = wp_specialchars_decode( get_admin_url( null, $sub_item[2] ) );
					}

					$full_array[] = $temp;
				}
			} else {
				$menu_hook = get_plugin_page_hook( $item[2], 'admin.php' );
				$menu_file = $item[2];
				$pos       = strpos( $menu_file, '?' );

				if ( false !== $pos ) {
					$menu_file = substr( $menu_file, 0, $pos );
				}

				if ( ! empty( $menu_hook ) || ( ( 'index.php' != $item[2] ) && file_exists( WP_PLUGIN_DIR . "/$menu_file" ) && ! file_exists( ABSPATH . "/wp-admin/$menu_file" ) ) ) {
					$temp['url'] = wp_specialchars_decode( get_admin_url( null, add_query_arg( array( 'page' => $item[2] ), 'admin.php' ) ) );
				} else {
					$temp['url'] = wp_specialchars_decode( get_admin_url( null, $item[2] ) );
				}

				$temp['title']    = wptexturize( $item[0] );
				$temp['subtitle'] = wptexturize( $item[0] );
				$temp['group']    = 'Menu';
				$temp['type']     = 'menu';
				$temp['icon']     = $icons;
				$temp['terms']    = [
					'menu',
					trim( preg_replace('/[0-9]+/', '', wp_strip_all_tags( $item[0] ) ) ),
				];

				$full_array[] = $temp;
			}
		}

		error_log( print_r( $full_array, true ) );

		return $full_array;
	}

}
