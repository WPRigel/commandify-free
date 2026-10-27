<?php
use PHPUnit\Framework\TestCase;
use WpRigel\Commandify\Settings;
class SettingsTabsTest extends TestCase {
    protected function setUp(): void {
        $GLOBALS['commandify_test'] = array();
        $GLOBALS['wp_settings_fields'] = array();
        $GLOBALS['wp_settings_sections'] = array();
        $_GET = array();
        Settings::get_instance()->register_settings();
    }
    protected function tearDown(): void { $_GET = array(); }
    public function testPerformanceSavePreservesGeneralAndUnregisteredProSettings(): void {
        update_option( Settings::OPTION_KEY, array( 'enable_palette' => false, 'enable_frontend' => true, 'keyboard_shortcut' => 'mod+j', 'enable_favorites' => true ) );
        $result = Settings::get_instance()->sanitize_settings( array( '_tab' => 'performance', 'results_per_page' => 35, 'debounce_delay' => 400, 'cache_ttl' => 6, 'enable_palette' => '1' ) );
        $this->assertFalse( $result['enable_palette'] );
        $this->assertTrue( $result['enable_frontend'] );
        $this->assertTrue( $result['enable_favorites'] );
        $this->assertSame( 'mod+j', $result['keyboard_shortcut'] );
        $this->assertSame( 35, $result['results_per_page'] );
        $this->assertSame( 400, $result['debounce_delay'] );
        $this->assertSame( 6, $result['cache_ttl'] );
    }
    public function testGeneralSaveCanUncheckCheckboxesWithoutResettingPerformance(): void {
        update_option( Settings::OPTION_KEY, array( 'enable_palette' => true, 'enable_frontend' => true, 'results_per_page' => 75, 'debounce_delay' => 600, 'cache_ttl' => 12 ) );
        $result = Settings::get_instance()->sanitize_settings( array( '_tab' => 'general', 'keyboard_shortcut' => 'mod+k', 'results_per_page' => 10 ) );
        $this->assertFalse( $result['enable_palette'] );
        $this->assertFalse( $result['enable_frontend'] );
        $this->assertSame( 75, $result['results_per_page'] );
        $this->assertSame( 600, $result['debounce_delay'] );
        $this->assertSame( 12, $result['cache_ttl'] );
    }
    public function testRegisteredAddonCheckboxOnlyChangesWhenItsTabIsSaved(): void {
        add_settings_field( 'enable_favorites', 'Favorites', '__return_null', 'commandify-settings', 'commandify_general_section', array() );
        $GLOBALS['commandify_test']['filters']['commandify_sanitize_settings'] = static function ( $sanitized, $input ) {
            $sanitized['enable_favorites'] = isset( $input['enable_favorites'] );
            return $sanitized;
        };
        update_option( Settings::OPTION_KEY, array( 'enable_favorites' => true ) );
        $performance = Settings::get_instance()->sanitize_settings( array( '_tab' => 'performance' ) );
        $this->assertTrue( $performance['enable_favorites'] );
        $general = Settings::get_instance()->sanitize_settings( array( '_tab' => 'general' ) );
        $this->assertFalse( $general['enable_favorites'] );
    }
    public function testLicenseAndUnknownTabsCannotOverwriteGlobalOptions(): void {
        update_option( Settings::OPTION_KEY, array( 'enable_palette' => true, 'results_per_page' => 75 ) );
        $current = Settings::get_instance()->get_settings();
        foreach ( array( 'license', 'unknown', array( 'general' ) ) as $tab ) {
            $this->assertSame( $current, Settings::get_instance()->sanitize_settings( array( '_tab' => $tab, 'results_per_page' => 20 ) ) );
        }
    }
    public function testUnknownOrMalformedNavigationFallsBackToGeneral(): void {
        foreach ( array( 'unknown', array( 'performance' ) ) as $tab ) {
            $_GET['tab'] = $tab;
            $this->assertSame( 'general', Settings::get_current_tab() );
        }
        $_GET['tab'] = 'performance';
        $this->assertSame( 'performance', Settings::get_current_tab() );
    }
    public function testLicenseRemainsLastWhenAnAddonAppendsOtherTabs(): void {
        $GLOBALS['commandify_test']['filters']['commandify_settings_tabs'] = static function ( $tabs ) {
            return array_merge( $tabs, array( 'license' => 'License', 'advanced' => 'Advanced' ) );
        };
        $keys = array_keys( Settings::get_tabs() );
        $this->assertSame( 'license', end( $keys ) );
        $_GET['tab'] = 'license';
        $this->assertSame( 'license', Settings::get_current_tab() );
    }
}
