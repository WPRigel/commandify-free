<?php
use PHPUnit\Framework\TestCase;
use WpRigel\Commandify\Registry;
use WpRigel\Commandify\RestApi;
use WpRigel\Commandify\Settings;
class RegressionTest extends TestCase {
	protected function setUp(): void {
		$GLOBALS['commandify_test'] = array( 'caps' => array( '*' ), 'posts' => array(), 'meta' => array(), 'comments' => array() );
		$property = new ReflectionProperty( Registry::class, 'commands' );
		if ( PHP_VERSION_ID < 80100 ) {
			$property->setAccessible( true );
		}
		$property->setValue( Registry::get_instance(), array() );
	}
	public function testLowPrivilegeUsersCannotExecuteEvenWithValidNonce(): void {
		foreach ( array( array( 'read' ), array( 'read', 'edit_posts' ), array( 'read', 'edit_users' ) ) as $caps ) {
			$GLOBALS['commandify_test']['caps'] = $caps;
			$this->assertFalse( RestApi::verify_nonce( new WP_REST_Request() ) );
			$this->assertSame( 'insufficient_permissions', RestApi::execute_command( new WP_REST_Request( array( 'command_id' => 'wc-product-trash-1' ) ) )->get_error_code() );
		}
	}
	public function testAdministratorStillNeedsValidNonce(): void {
		$this->assertTrue( RestApi::verify_nonce( new WP_REST_Request() ) );
		$this->assertInstanceOf( WP_Error::class, RestApi::verify_nonce( new WP_REST_Request( array( '_nonce' => 'invalid' ) ) ) );
	}
	public function testContributorCannotPublishOwnDraft(): void {
		$GLOBALS['commandify_test']['posts'][1] = new WP_Post();
		$GLOBALS['commandify_test']['caps'] = array( 'edit_post' );
		$result = WpRigel\Commandify\change_post_status_callback( array( 'command_id' => 'change-status-post-1', 'new_status' => 'publish' ) );
		$this->assertInstanceOf( WP_Error::class, $result );
		$this->assertArrayNotHasKey( 'post_write', $GLOBALS['commandify_test'] );
	}
	public function testDuplicateRequiresAccessToOriginal(): void {
		$GLOBALS['commandify_test']['posts'][1] = new WP_Post();
		$GLOBALS['commandify_test']['caps'] = array( 'edit_posts' );
		$this->assertFalse( WpRigel\Commandify\duplicate_post_callback( 1 )['success'] );
		$this->assertArrayNotHasKey( 'post_write', $GLOBALS['commandify_test'] );
	}
	public function testOrderCommandsAreNotClaimedByPostStatusHandler(): void {
		$this->assertNull( WpRigel\Commandify\handle_post_actions( null, 'change-status-order-1', new WP_REST_Request() ) );
	}
	public function testBulkTrashDeletesEveryItemWithoutSkipping(): void {
		foreach ( range( 1, 600 ) as $id ) { $GLOBALS['commandify_test']['posts'][ $id ] = new WP_Post(); }
		$offset = 0;
		for ( $batch = 0; $batch < 3; ++$batch ) {
			$result = WpRigel\Commandify\empty_trash_callback( array( 'post_type' => 'post', 'offset' => $offset ) );
			$offset = $result['data']['offset'];
		}
		$this->assertSame( 600, $offset );
		$this->assertTrue( $result['data']['completed'] );
		$this->assertEmpty( $GLOBALS['commandify_test']['posts'] );
	}
	public function testBulkDeleteChecksEachObject(): void {
		$GLOBALS['commandify_test']['posts'][1] = new WP_Post();
		$GLOBALS['commandify_test']['caps'] = array( 'delete_posts' );
		$this->assertInstanceOf( WP_Error::class, WpRigel\Commandify\empty_trash_callback( array( 'post_type' => 'post' ) ) );
		$this->assertCount( 1, $GLOBALS['commandify_test']['posts'] );
	}
	public function testSanitizationPreservesActionParametersAndConfirmation(): void {
		$generator = new class extends WpRigel\Commandify\Actions\BaseActions { public function sanitize( $action ) { return $this->sanitize_action( $action ); } };
		$action = array( 'id' => 'fixture', 'params' => array( 'template_id' => 1 ), 'instant' => true, 'confirm' => array( 'message' => 'Confirm?' ), 'callback' => function () {} );
		$result = $generator->sanitize( $action );
		$this->assertSame( $action['params'], $result['params'] );
		$this->assertSame( $action['confirm'], $result['confirm'] );
		$this->assertArrayNotHasKey( 'callback', $result );
	}
	public function testPartialPreferencesPreserveExistingValuesAndAllowReset(): void {
		Settings::update_user_preferences( array( 'keyboard_shortcut' => 'mod+j', 'results_per_page' => 25 ) );
		Settings::update_user_preferences( array( 'results_per_page' => 50 ) );
		$this->assertSame( 'mod+j', Settings::get_user_preferences()['keyboard_shortcut'] );
		$this->assertTrue( Settings::update_user_preferences( array( 'results_per_page' => 50 ) ) );
		Settings::update_user_preferences( array( 'keyboard_shortcut' => null ) );
		$this->assertNull( Settings::get_user_preferences()['keyboard_shortcut'] );
	}
	public function testCallbackErrorsAndResponsesArePreserved(): void {
		foreach ( array( new WP_Error( 'fixture', 'Expected failure' ), new WP_REST_Response( array( 'success' => false ), 400 ) ) as $expected ) {
			$id = 'fixture-' . get_class( $expected );
			$id = strtolower( str_replace( '_', '-', $id ) );
			Registry::get_instance()->register_command( array( 'id' => $id, 'title' => 'Fixture', 'type' => 'action', 'callback' => static function () use ( $expected ) { return $expected; } ) );
			$this->assertSame( $expected, RestApi::execute_command( new WP_REST_Request( array( 'command_id' => $id ) ) ) );
		}
	}
	public function testDisabledCommandsCannotRun(): void {
		Registry::get_instance()->register_command( array( 'id' => 'disabled', 'title' => 'Fixture', 'type' => 'action', 'disabled' => true, 'callback' => static function () { throw new RuntimeException( 'Must not run' ); } ) );
		$this->assertSame( 'insufficient_permissions', RestApi::execute_command( new WP_REST_Request( array( 'command_id' => 'disabled' ) ) )->get_error_code() );
	}
}
