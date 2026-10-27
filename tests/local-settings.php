<?php
use WpRigel\Commandify\Settings;
use WpRigel\Commandify\Pro\License\LicensePage;
if (!defined('WP_CLI') || !WP_CLI || !in_array(wp_parse_url(home_url(),PHP_URL_HOST), array('localhost','127.0.0.1','automations.local'), true)) { throw new RuntimeException('Local CLI only'); }
if (!current_user_can('manage_options')) { WP_CLI::error('Run this local test with --user=<administrator>.'); }
$has_pro=class_exists(LicensePage::class);
$settings=Settings::get_instance();
$original=get_option(Settings::OPTION_KEY,null);
$original_get=$_GET;
$assertions=0;
$assert=static function($condition,$message) use (&$assertions) { if(!$condition){throw new RuntimeException($message);} ++$assertions; echo 'PASS: '.$message."\n"; };
try {
    $tabs=Settings::get_tabs();
    $expected=array('general','performance','preferences');
    if ($has_pro) { $expected[]='license'; }
    $assert(array_keys($tabs)===$expected,'expected settings tabs present; License is last when Pro is active');
    $settings->register_settings();
    $html=static function($tab) use($settings) { $_GET['tab']=$tab; ob_start();$settings->render_settings_page();return ob_get_clean(); };
    $general=$html('general');
    $assert(strpos($general,'commandify_settings[keyboard_shortcut]')!==false && strpos($general,'commandify_settings[cache_ttl]')===false,'General only renders general fields');
    $performance=$html('performance');
    $assert(strpos($performance,'commandify_settings[cache_ttl]')!==false && strpos($performance,'commandify_settings[keyboard_shortcut]')===false,'Performance only renders performance fields');
    $assert(strpos($performance,'Cache Management')!==false,'cache management is in Performance');
    $prefs=$html('preferences');
    $assert(strpos($prefs,'name="commandify_keyboard_shortcut"')!==false && strpos($prefs,'name="commandify_results_per_page"')!==false,'User Preferences contains editable account controls');
    $assert(strpos($prefs,'name="action" value="commandify_save_preferences"')!==false,'personal preferences use the dedicated nonce-protected form');
    if ($has_pro) {
        $license=$html('license');
        $assert(strpos($license,'value="commandify_pro_license"')!==false,'license form renders inside License tab');
        $assert(substr_count($license,'<h1>')===1 && strpos($license,'action="options.php"')===false,'License tab has one page heading and no nested global settings form');
    }
    remove_filter('sanitize_option_'.Settings::OPTION_KEY,array($settings,'sanitize_settings'));
    update_option(Settings::OPTION_KEY,array('enable_palette'=>true,'enable_frontend'=>true,'keyboard_shortcut'=>'mod+j','disable_wp_command_palette'=>true,'show_recent_commands'=>true,'results_per_page'=>65,'debounce_delay'=>450,'cache_ttl'=>8,'enable_favorites'=>true),false);
    $settings->register_settings();
    update_option(Settings::OPTION_KEY,array('_tab'=>'performance','results_per_page'=>35,'debounce_delay'=>250,'cache_ttl'=>4));
    $saved=get_option(Settings::OPTION_KEY);
    $assert($saved['keyboard_shortcut']==='mod+j' && $saved['enable_frontend']===true && $saved['enable_favorites']===true,'real options API performance save preserves general and inactive Pro fields');
    $assert($saved['results_per_page']===35 && $saved['debounce_delay']===250 && $saved['cache_ttl']===4,'real options API persists performance changes');
    update_option(Settings::OPTION_KEY,array('_tab'=>'general','keyboard_shortcut'=>'mod+k'));
    $saved=get_option(Settings::OPTION_KEY);
    $assert($saved['enable_palette']===false && $saved['enable_frontend']===false,'General checkboxes can be unchecked');
    $assert($saved['results_per_page']===35 && $saved['debounce_delay']===250 && $saved['cache_ttl']===4,'real options API general save preserves performance');
    $assert($saved['enable_favorites']===true,'inactive Pro preference is not lost');
    if ($has_pro) { $assert(strpos(LicensePage::get_url(),'page=commandify-settings&tab=license')!==false,'license actions use unified URL'); }
    WP_CLI::success($assertions.' settings integration assertions passed.');
} finally {
    remove_filter('sanitize_option_'.Settings::OPTION_KEY,array($settings,'sanitize_settings'));
    if(null===$original){delete_option(Settings::OPTION_KEY);}else{update_option(Settings::OPTION_KEY,$original,false);}
    $_GET=$original_get;
    WpRigel\Commandify\Cache::clear();
    echo "Original settings restored.\n";
}
