<?php
use WpRigel\Commandify\Actions\PostActions;
use function WpRigel\Commandify\search_content_callback;

if ( ! defined( 'WP_CLI' ) || ! WP_CLI || 'localhost' !== wp_parse_url( home_url(), PHP_URL_HOST ) ) {
	throw new RuntimeException( 'Local CLI only' );
}
$ids = array();
$original_user = get_current_user_id();
$term = 'cmdfallback' . strtolower( wp_generate_password( 10, false, false ) );
$assertions = 0;
$assert = static function ( $value, $label ) use ( &$assertions ) {
	if ( ! $value ) {
		throw new RuntimeException( $label );
	}
	++$assertions;
	echo 'PASS: ' . $label . "\n";
};
$search = static function ( $query, $nonce = null ) {
	$request = new WP_REST_Request( 'GET', '/commandify/v1/content-search' );
	$request->set_param( 'query', $query );
	$request->set_header( 'X-WP-Nonce', $nonce ?? wp_create_nonce( 'wp_rest' ) );
	return rest_do_request( $request );
};
try {
	wp_set_current_user( 1 );
	register_post_type( 'cmd_fixture', array( 'public' => true, 'show_ui' => true, 'label' => 'Fixtures' ) );
	register_post_type( 'cmd_internal', array( 'public' => false, 'show_ui' => true ) );
	foreach ( array(
		array( 'post_type' => 'post', 'post_title' => $term ),
		array( 'post_type' => 'page', 'post_title' => 'Page fixture', 'post_content' => $term ),
		array( 'post_type' => 'cmd_fixture', 'post_title' => 'CPT fixture', 'post_excerpt' => $term ),
		array( 'post_type' => 'attachment', 'post_title' => 'Media fixture', 'post_content' => $term, 'post_status' => 'inherit', 'guid' => home_url( '/fixture.pdf' ), 'post_mime_type' => 'application/pdf' ),
		array( 'post_type' => 'post', 'post_title' => $term . ' trash', 'post_status' => 'trash' ),
		array( 'post_type' => 'cmd_internal', 'post_title' => $term ),
	) as $data ) {
		$ids[] = wp_insert_post( array_merge( array( 'post_status' => 'publish' ), $data ), true );
		if ( is_wp_error( end( $ids ) ) ) {
			throw new RuntimeException( 'Fixture creation failed' );
		}
	}
	$response = $search( $term );
	$results = $response->get_data();
	$assert( 200 === $response->get_status() && 4 === count( $results ), 'title, content, excerpt and attachment description match; trash/internal types excluded' );
	foreach ( $results as $result ) {
		$assert( 'submenu' === $result['type'] && ! empty( $result['actions'] ), 'result opens type-specific actions: ' . $result['category'] );
		if ( 'attachment' === $result['category'] ) {
			$assert( in_array( 'view-media-' . $ids[3], array_column( $result['actions'], 'id' ), true ), 'media opens file instead of post status actions' );
		} else {
			$id = (int) substr( $result['id'], strrpos( $result['id'], '-' ) + 1 );
			$assert( PostActions::get_actions( get_post( $id ) ) === $result['actions'], 'existing post actions and integration hooks preserved' );
		}
	}
	$assert( 403 === $search( $term, 'invalid' )->get_status(), 'invalid nonce denied' );
	$short = $search( 'ab' );
	$assert( 400 === $short->get_status(), 'short query rejected' );
	$assert( array() === search_content_callback( '  ' ), 'empty query does not search' );
	$assert( array() === search_content_callback( $term . 'missing' ), 'no-match query returns empty results' );
	$command_excluded = static function () { return array( 'cmd_fixture' ); };
	add_filter( 'commandify_excluded_post_types', $command_excluded );
	try {
		$assert( 1 === count( array_filter( search_content_callback( $term ), static function ( $item ) { return 'cmd_fixture' === $item['category']; } ) ), 'command-registration exclusions do not hide fallback content' );
	} finally {
		remove_filter( 'commandify_excluded_post_types', $command_excluded );
	}
	if ( post_type_exists( 'product' ) ) {
		$product_term = $term . 'product';
		$ids[] = wp_insert_post( array( 'post_type' => 'product', 'post_title' => $product_term, 'post_status' => 'publish' ) );
		$product_results = search_content_callback( $product_term );
		$assert( 1 === count( $product_results ) && 'product' === $product_results[0]['category'] && ! empty( $product_results[0]['actions'] ), 'WooCommerce products remain searchable with their actions' );
	}

	$private_term = $term . 'private';
	$ids[] = wp_insert_post( array( 'post_title' => $private_term, 'post_status' => 'private', 'post_author' => 999999 ) );
	$assert( 1 === count( search_content_callback( $private_term ) ), 'authorized private content is searchable' );
	$restrict = static function ( $caps ) {
		$caps['read_private_posts'] = false;
		return $caps;
	};
	add_filter( 'user_has_cap', $restrict );
	try {
		$assert( array() === search_content_callback( $private_term ), 'private content is hidden without read permission' );
	} finally {
		remove_filter( 'user_has_cap', $restrict );
	}
	$excluded = static function () { return array( 'cmd_fixture' ); };
	add_filter( 'commandify_content_search_excluded_post_types', $excluded );
	try {
		$assert( array() === array_filter( search_content_callback( $term ), static function ( $item ) { return 'cmd_fixture' === $item['category']; } ), 'excluded post types stay hidden' );
	} finally {
		remove_filter( 'commandify_content_search_excluded_post_types', $excluded );
	}

	for ( $i = 0; $i < 12; ++$i ) {
		$ids[] = wp_insert_post( array( 'post_title' => $term . ' limit ' . $i, 'post_status' => 'publish' ) );
	}
	$assert( 10 === count( search_content_callback( $term ) ), 'combined results limited to ten' );
	wp_set_current_user( 0 );
	$assert( in_array( $search( $term )->get_status(), array( 401, 403 ), true ), 'anonymous search denied' );
	$assert( array() === search_content_callback( $term ), 'callback also denies unauthorized users' );
	WP_CLI::success( $assertions . ' content-search assertions passed.' );
} finally {
	wp_set_current_user( $original_user );
	foreach ( $ids as $id ) {
		if ( ! is_wp_error( $id ) ) {
			wp_delete_post( $id, true );
		}
	}
	unregister_post_type( 'cmd_fixture' );
	unregister_post_type( 'cmd_internal' );
}
