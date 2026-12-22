<?php
use PHPUnit\Framework\TestCase;
use WpRigel\Commandify\Assets;
use WpRigel\Commandify\Settings;
class AdminBarLauncherTest extends TestCase {
    private function nodes( array $settings = array(), array $state = array() ): array {
        $GLOBALS['commandify_test'] = array_merge( array( 'scripts' => array( 'commandify' ) ), $state );
        update_option( Settings::OPTION_KEY, $settings );
        $bar = new class() {
            public $nodes = array();
            public function add_node( $node ) { $this->nodes[] = $node; }
        };
        Assets::add_admin_bar_launcher( $bar );
        return $bar->nodes;
    }
    public function testAdminScreenGetsOneNamedLauncherByDefault(): void {
        $nodes = $this->nodes();
        $this->assertCount( 1, $nodes );
        $this->assertSame( 'commandify-launcher', $nodes[0]['id'] );
        $this->assertStringContainsString( '<span class="ab-label">Commandify</span>', $nodes[0]['title'] );
    }
    public function testLauncherIsHiddenWhenTurnedOffOrThePaletteIsUnavailable(): void {
        $this->assertSame( array(), $this->nodes( array( 'show_admin_bar_launcher' => false ) ) );
        $this->assertSame( array(), $this->nodes( array( 'enable_palette' => false ) ) );
        $this->assertSame( array(), $this->nodes( array(), array( 'caps' => array( 'edit_posts' ) ) ) );
        $this->assertSame( array(), $this->nodes( array(), array( 'scripts' => array() ) ) );
    }
    public function testFrontendLauncherFollowsTheFrontendSetting(): void {
        $this->assertSame( array(), $this->nodes( array(), array( 'is_admin' => false ) ) );
        $this->assertCount( 1, $this->nodes( array( 'enable_frontend' => true ), array( 'is_admin' => false ) ) );
    }
    public function testLauncherSettingIsSavedWithTheGeneralTabOnly(): void {
        $GLOBALS['commandify_test'] = array();
        $settings = Settings::get_instance();
        $settings->register_settings();
        $this->assertFalse( $settings->sanitize_settings( array( '_tab' => 'general' ) )['show_admin_bar_launcher'] );
        $this->assertTrue( $settings->sanitize_settings( array( '_tab' => 'general', 'show_admin_bar_launcher' => '1' ) )['show_admin_bar_launcher'] );
        $this->assertTrue( $settings->sanitize_settings( array( '_tab' => 'performance' ) )['show_admin_bar_launcher'] );
    }
}
