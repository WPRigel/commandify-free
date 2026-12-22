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
            public function get_node( $id ) { return in_array( $id, $GLOBALS['commandify_test']['core_nodes'] ?? array(), true ) ? (object) array( 'id' => $id ) : null; }
            public function add_node( $node ) { $this->nodes[] = $node; }
        };
        Assets::add_admin_bar_launcher( $bar );
        return $bar->nodes;
    }
    public function testAdminScreenGetsOneNamedLauncherByDefault(): void {
        $nodes = $this->nodes();
        $this->assertCount( 1, $nodes );
        $this->assertSame( 'commandify-launcher', $nodes[0]['id'] );
        $this->assertStringContainsString( 'Open Commandify', $nodes[0]['title'] );
    }
    protected function tearDown(): void { unset( $_SERVER['HTTP_USER_AGENT'] ); }
    /** @dataProvider shortcuts */
    public function testLauncherShowsTheShortcutForTheComputer( string $shortcut, string $mac, string $other ): void {
        foreach ( array( 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' => $mac, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' => $other ) as $agent => $expected ) {
            $_SERVER['HTTP_USER_AGENT'] = $agent;
            $node = $this->nodes( array( 'keyboard_shortcut' => $shortcut ) )[0];
            $this->assertStringContainsString( '<span class="ab-label">' . $expected . '<span class="screen-reader-text">', $node['title'] );
            $this->assertSame( "Open Commandify ($expected)", esc_html( $node['meta']['title'] ) );
        }
    }
    public function shortcuts(): array {
        return array(
            array( 'mod+k', '⌘K', 'Ctrl+K' ),
            array( 'mod+shift+p', '⌘⇧P', 'Ctrl+Shift+P' ),
            array( 'alt+space', '⌥Space', 'Alt+Space' ),
            array( 'shift+shift', '⇧ ⇧', 'Shift Shift' ),
            array( 'mod+mod', '⌘ ⌘', 'Ctrl Ctrl' ),
            array( '', '⌘K', 'Ctrl+K' ),
            array( 'mod+<b>', '⌘&lt;b&gt;', 'Ctrl+&lt;b&gt;' ),
        );
    }
    public function testPersonalShortcutWinsOverTheSiteSetting(): void {
        $meta = array( 'meta' => array( 7 => array( Settings::USER_PREFS_KEY => array( 'keyboard_shortcut' => 'mod+e' ) ) ) );
        $this->assertStringContainsString( 'Ctrl+E', $this->nodes( array( 'keyboard_shortcut' => 'mod+p' ), $meta )[0]['title'] );
    }
    public function testLauncherShowsItsNameNextToTheWordPressPaletteButton(): void {
        $node = $this->nodes( array(), array( 'core_nodes' => array( 'command-palette' ) ) )[0];
        $this->assertStringContainsString( '<span class="ab-label">Commandify</span>', $node['title'] );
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
