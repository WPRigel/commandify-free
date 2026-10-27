<?php
/**
 * Run with wp --require=tests/local-bootstrap.php eval-file tests/local-integration.php.
 * Only disposable fixtures are mutated; all fixture IDs are removed in finally.
 */
if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) {
	exit( 1 );
}
$host = wp_parse_url( home_url(), PHP_URL_HOST );
if ( ! in_array( $host, array( 'localhost', '127.0.0.1', 'automations.local' ), true ) ) {
	WP_CLI::error( 'This test is restricted to the local development site.' );
}
add_filter( 'pre_wp_mail', '__return_false' );
$users = array();
$posts = array();
$orders = array();
$original_user = get_current_user_id();
$original_settings = get_option( 'commandify_settings', null );
$assertions = 0;
$assert = static function ( $condition, $message ) use ( &$assertions ) {
	if ( ! $condition ) {
		throw new RuntimeException( $message );
	}
	++$assertions;
	WP_CLI::log( 'PASS: ' . $message );
};
try {
	$suffix = wp_generate_password( 10, false, false );
	foreach ( array( 'administrator', 'subscriber', 'contributor', 'shop_manager' ) as $role ) {
		$id = wp_insert_user( array( 'user_login' => 'commandify_qa_' . $role . '_' . $suffix, 'user_email' => $role . '_' . $suffix . '@example.invalid', 'user_pass' => wp_generate_password( 24 ), 'role' => $role ) );
		if ( is_wp_error( $id ) ) {
			throw new RuntimeException( $id->get_error_message() );
		}
		$users[ $role ] = $id;
	}
	wp_set_current_user( $users['administrator'] );
	$registry = WpRigel\Commandify\Registry::get_instance();
	$registry->load_commands();
	$assert( WpRigel\Commandify\commandify_is_pro(), 'Pro bootstraps in the CLI test process only' );
	$request = static function ( $params ) {
		$request = new WP_REST_Request( 'POST', '/commandify/v1/execute' );
		$request->set_body_params( $params );
		$request->set_header( 'X-WP-Nonce', wp_create_nonce( 'wp_rest' ) );
		return rest_do_request( $request );
	};
	foreach ( array( 'subscriber', 'contributor', 'shop_manager' ) as $role ) {
		wp_set_current_user( $users[ $role ] );
		$response = $request( array( 'command_id' => 'wc-product-update-stock-1', 'product_id' => 1, 'stock_quantity' => 999 ) );
		$assert( 403 === $response->get_status(), $role . ' receives 403 with its own valid REST nonce' );
	}
	wp_set_current_user( $users['administrator'] );
	$target = wp_insert_post( array( 'post_title' => 'Commandify QA private ' . $suffix, 'post_content' => 'Disposable private content', 'post_status' => 'private', 'post_author' => $users['administrator'] ), true );
	$posts[] = $target;
	$own = wp_insert_post( array( 'post_title' => 'Commandify QA draft ' . $suffix, 'post_status' => 'draft', 'post_author' => $users['contributor'] ), true );
	$posts[] = $own;
	wp_set_current_user( $users['contributor'] );
	$result = WpRigel\Commandify\change_post_status_callback( array( 'command_id' => 'change-status-post-' . $own, 'new_status' => 'publish' ) );
	$assert( is_wp_error( $result ) && 'draft' === get_post_status( $own ), 'Contributor cannot publish its draft' );
	$result = WpRigel\Commandify\duplicate_post_callback( $target );
	$assert( empty( $result['success'] ), 'Contributor cannot duplicate another user private post' );
	wp_set_current_user( $users['shop_manager'] );
	$before_hash = get_userdata( $users['administrator'] )->user_pass;
	$password_request = new WP_REST_Request( 'POST' );
	$password_request->set_param( 'password', wp_generate_password( 24 ) );
	$result = WpRigel\Commandify\Pro\Features\DynamicPatterns::handle_user_actions( null, 'update-user-password-' . $users['administrator'], $password_request );
	$assert( is_wp_error( $result ) && $before_hash === get_userdata( $users['administrator'] )->user_pass, 'Shop manager cannot change a fixture administrator password' );
	wp_set_current_user( $users['administrator'] );
	$product = new WC_Product_Simple();
	$product->set_name( 'Commandify QA product ' . $suffix );
	$product->set_regular_price( '10' );
	$product->set_manage_stock( true );
	$product->set_stock_quantity( 5 );
	$product_id = $product->save();
	$posts[] = $product_id;
	$result = $request( array( 'command_id' => 'wc-product-update-stock-' . $product_id, 'product_id' => $product_id, 'stock_quantity' => 8 ) );
	$assert( ! empty( $result->get_data()['success'] ) && 8 === wc_get_product( $product_id )->get_stock_quantity(), 'Administrator product stock action persists through REST' );
	$order = wc_create_order( array( 'customer_id' => $users['subscriber'], 'created_via' => 'commandify-local-qa' ) );
	$orders[] = $order->get_id();
	$result = $request( array( 'command_id' => 'change-status-order-' . $order->get_id(), 'new_status' => 'on-hold' ) );
	$assert( ! empty( $result->get_data()['success'] ) && 'on-hold' === wc_get_order( $order->get_id() )->get_status(), 'Order status routes to WooCommerce rather than the post handler' );
	$result = $request( array( 'command_id' => 'trash-order-' . $order->get_id() ) );
	$assert( ! empty( $result->get_data()['success'] ) && 'trash' === wc_get_order( $order->get_id() )->get_status(), 'Order trash uses WooCommerce CRUD' );
	$result = $request( array( 'command_id' => 'trash-post-frontend', 'post_id' => $own ) );
	$assert( ! empty( $result->get_data()['success'] ) && 'trash' === get_post_status( $own ), 'Frontend action is registered and executable in REST' );
	WpRigel\Commandify\Settings::update_user_preferences( array( 'keyboard_shortcut' => 'mod+j' ) );
	WpRigel\Commandify\Settings::update_user_preferences( array( 'results_per_page' => 25 ) );
	$assert( 'mod+j' === WpRigel\Commandify\Settings::get_user_preferences()['keyboard_shortcut'], 'Partial preferences preserve the existing keyboard shortcut' );
	// A private fixture post type isolates bulk deletion from all user trash.
	register_post_type( 'commandify_qa', array( 'public' => false, 'capability_type' => 'post', 'map_meta_cap' => true ) );
	for ( $i = 0; $i < 205; ++$i ) {
		$id = wp_insert_post( array( 'post_type' => 'commandify_qa', 'post_title' => 'Commandify QA trash ' . $suffix, 'post_status' => 'trash' ) );
		$posts[] = $id;
	}
	$result = $request( array( 'command_id' => 'empty-trash', 'post_type' => 'commandify_qa', 'limit' => 100 ) )->get_data();
	$assert( 105 === $result['data']['remaining'] && true === $result['data']['continue'], 'First real trash batch reports the remaining items' );
	$batch_count = 0;
	while ( ! empty( $result['data']['continue'] ) ) {
		if ( ++$batch_count > 5 ) {
			throw new RuntimeException( 'Bulk delete did not finish within the expected batches.' );
		}
		$result = $request( array( 'command_id' => 'empty-trash', 'post_type' => 'commandify_qa', 'limit' => 100, 'offset' => $result['data']['offset'] ) )->get_data();
	}
	$assert( 0 === (int) wp_count_posts( 'commandify_qa' )->trash, 'All real trash batches complete without skipping' );
	WP_CLI::success( $assertions . ' local integration assertions passed.' );
} finally {
	wp_set_current_user( $users['administrator'] ?? $original_user );
	foreach ( $orders as $id ) {
		$order = wc_get_order( $id );
		if ( $order ) { $order->delete( true ); }
	}
	foreach ( $posts as $id ) { wp_delete_post( $id, true ); }
	require_once ABSPATH . 'wp-admin/includes/user.php';
	foreach ( $users as $id ) { wp_delete_user( $id ); }
	if ( null === $original_settings ) { delete_option( 'commandify_settings' ); } else { update_option( 'commandify_settings', $original_settings ); }
	wp_set_current_user( $original_user );
	WP_CLI::log( 'Disposable fixture cleanup completed.' );
}
