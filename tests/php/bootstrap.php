<?php
/** Isolated WordPress doubles. No database, mail or filesystem mutations. */
define( 'ABSPATH', __DIR__ . '/fixtures/' );
define( 'COMMANDIFY_PATH', dirname( __DIR__, 2 ) . '/' );
define( 'COMMANDIFY_FILE', COMMANDIFY_PATH . 'commandify.php' );
define( 'HOUR_IN_SECONDS', 3600 );
$GLOBALS['commandify_test'] = array();
class WP_Error {
	public $code;
	public $message;
	public $data;
	public function __construct( $code = '', $message = '', $data = array() ) { $this->code = $code; $this->message = $message; $this->data = $data; }
	public function get_error_code() { return $this->code; }
	public function get_error_message() { return $this->message; }
	public function get_error_data() { return $this->data; }
}
class WP_REST_Response {
	private $data;
	public function __construct( $data, $status = 200 ) { $this->data = $data; }
	public function get_data() { return $this->data; }
}
class WP_REST_Request {
	private $params;
	public function __construct( $params = array() ) { $this->params = $params; }
	public function get_param( $name ) { return $this->params[ $name ] ?? null; }
	public function get_params() { return $this->params; }
	public function set_param( $name, $value ) { $this->params[ $name ] = $value; }
	public function get_header( $name ) { return $this->params['_nonce'] ?? 'valid'; }
}
class WP_Post {
	public $ID = 1;
	public $post_type = 'post';
	public $post_status = 'draft';
	public $post_author = 1;
	public $post_title = 'Fixture';
	public $post_content = 'Private fixture';
}
class WP_Query {
	public $posts;
	public $found_posts;
	public function __construct( $args ) { $all = array_keys( $GLOBALS['commandify_test']['posts'] ?? array() ); $this->found_posts = count( $all ); $this->posts = array_slice( $all, $args['offset'] ?? 0, $args['posts_per_page'] ); }
}
function add_action( ...$args ) {}
function add_filter( ...$args ) {}
function do_action( ...$args ) {}
function apply_filters( $name, $value, ...$args ) { return isset( $GLOBALS['commandify_test']['filters'][ $name ] ) ? $GLOBALS['commandify_test']['filters'][ $name ]( $value, ...$args ) : $value; }
function __( $text, $domain = '' ) { return $text; }
function esc_html__( $text, $domain = '' ) { return $text; }
function esc_html( $text ) { return htmlspecialchars( $text, ENT_QUOTES ); }
function is_admin() { return $GLOBALS['commandify_test']['is_admin'] ?? true; }
function wp_script_is( $handle, $status = 'enqueued' ) { return in_array( $handle, $GLOBALS['commandify_test']['scripts'] ?? array(), true ); }
function current_user_can( $capability, ...$args ) { $caps = $GLOBALS['commandify_test']['caps'] ?? array( '*' ); return in_array( '*', $caps, true ) || in_array( $capability . ( $args ? ':' . $args[0] : '' ), $caps, true ) || in_array( $capability, $caps, true ); }
function is_user_logged_in() { return true; }
function wp_verify_nonce( $nonce, $action ) { return 'valid' === $nonce; }
function rest_ensure_response( $value ) { return $value; }
function is_wp_error( $value ) { return $value instanceof WP_Error; }
function get_current_user_id() { return 7; }
function get_post( $id ) { return $GLOBALS['commandify_test']['posts'][ $id ] ?? null; }
function get_post_type( $id ) { $post = get_post( $id ); return $post ? $post->post_type : false; }
function post_type_exists( $type ) { return in_array( $type, array( 'post', 'page', 'product' ), true ); }
function get_post_type_object( $type ) { return (object) array( 'cap' => (object) array( 'edit_posts' => 'edit_posts', 'create_posts' => 'edit_posts', 'publish_posts' => 'publish_posts', 'delete_posts' => 'delete_posts' ), 'labels' => (object) array( 'name' => 'Posts', 'singular_name' => 'Post' ) ); }
function get_posts( $args ) { $posts = array_keys( $GLOBALS['commandify_test']['posts'] ?? array() ); return array_slice( $posts, $args['offset'] ?? 0, $args['posts_per_page'] ); }
function wp_count_posts( $type ) { return (object) array( 'trash' => count( $GLOBALS['commandify_test']['posts'] ?? array() ) ); }
function wp_delete_post( $id, $force ) { unset( $GLOBALS['commandify_test']['posts'][ $id ] ); return true; }
function wp_update_post( $data, $error = false ) { $GLOBALS['commandify_test']['post_write'] = $data; return $data['ID']; }
function wp_insert_post( $data, $error = false ) { $GLOBALS['commandify_test']['post_write'] = $data; return 900; }
function wp_slash( $value ) { return $value; }
function get_comments( $args ) { return array_slice( $GLOBALS['commandify_test']['comments'], 0, $args['number'] ); }
function wp_delete_comment( $id, $force ) { $GLOBALS['commandify_test']['comments'] = array_values( array_diff( $GLOBALS['commandify_test']['comments'], array( $id ) ) ); return true; }
function wp_count_comments() { return (object) array( 'spam' => count( $GLOBALS['commandify_test']['comments'] ) ); }
function sanitize_key( $value ) { return preg_replace( '/[^a-z0-9_-]/', '', strtolower( $value ) ); }
function sanitize_text_field( $value ) { return strip_tags( (string) $value ); }
function esc_url_raw( $value ) { return $value; }
function absint( $value ) { return abs( (int) $value ); }
function wp_parse_args( $args, $defaults ) { return array_merge( $defaults, $args ); }
function get_user_meta( $id, $key, $single ) { return $GLOBALS['commandify_test']['meta'][ $id ][ $key ] ?? ''; }
function update_user_meta( $id, $key, $value ) { $old = get_user_meta( $id, $key, true ); $GLOBALS['commandify_test']['meta'][ $id ][ $key ] = $value; return $old !== $value; }
function get_option( $key, $default = false ) { return $GLOBALS['commandify_test']['options'][ $key ] ?? $default; }
function update_option( $key, $value ) { $old = get_option( $key ); $GLOBALS['commandify_test']['options'][ $key ] = $value; return $old !== $value; }
function get_user_by( $field, $id ) { return (object) array( 'ID' => $id, 'roles' => array( 'administrator' ) ); }
function get_userdata( $id ) { return get_user_by( 'id', $id ); }
function get_editable_roles() { return array( 'subscriber' => array( 'name' => 'Subscriber' ) ); }
function wp_set_password( $password, $id ) { $GLOBALS['commandify_test']['password_target'] = $id; }
function plugin_dir_path( $file ) { return dirname( $file ) . '/'; }
function wp_unslash( $value ) { return $value; }
function wc_get_product( $id ) { $GLOBALS['commandify_test']['product_read'] = true; return false; }
function wc_get_order( $id ) { return $GLOBALS['commandify_test']['order'] ?? false; }
require_once COMMANDIFY_PATH . 'includes/functions.php';
foreach ( array( 'Registry', 'RestApi', 'Settings', 'Assets', 'Actions/BaseActions', 'Actions/PostActions' ) as $class ) { require_once COMMANDIFY_PATH . 'includes/' . $class . '.php'; }
require_once COMMANDIFY_PATH . 'includes/core-commands/action-commands.php';


function wp_cache_delete( ...$args ) {}
function _count_posts_cache_key( $type ) { return $type; }
function register_setting( ...$args ) {}
function add_settings_section( $id, $title, $callback, $page ) { $GLOBALS['wp_settings_sections'][$page][$id] = compact( 'id', 'title', 'callback' ); }
function add_settings_field( $id, $title, $callback, $page, $section, $args ) { $GLOBALS['wp_settings_fields'][$page][$section][$id] = compact( 'id', 'title', 'callback', 'args' ); }
function get_bloginfo( $field ) { return '7.1.3'; }
