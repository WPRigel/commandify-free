<?php
use WpRigel\Commandify\Settings;
if (!defined('WP_CLI') || !WP_CLI || 'localhost' !== wp_parse_url(home_url(), PHP_URL_HOST)) { throw new RuntimeException('Local CLI only'); }
add_filter('pre_wp_mail','__return_false');
$original_user=get_current_user_id();$original_cookie=$_COOKIE[LOGGED_IN_COOKIE]??null;$users=array();$assertions=0;
$assert=static function($value,$label) use (&$assertions){if(!$value){throw new RuntimeException($label);}++$assertions;echo 'PASS: '.$label."\n";};
$real_admin_meta=get_user_meta(1,Settings::USER_PREFS_KEY,true);
try {
    foreach(array('administrator','subscriber') as $role){
        $suffix=wp_generate_password(10,false,false);
        $user=wp_insert_user(array('user_login'=>'commandify_tabs_'.$suffix,'user_email'=>$suffix.'@example.invalid','user_pass'=>wp_generate_password(32),'role'=>$role));
        if(is_wp_error($user)){throw new RuntimeException($user->get_error_message());}
        $users[]=$user;
        wp_set_current_user($user);
        $token=WP_Session_Tokens::get_instance($user)->create(time()+120);
        $auth=wp_generate_auth_cookie($user,time()+120,'auth',$token);
        $logged=wp_generate_auth_cookie($user,time()+120,'logged_in',$token);
        $_COOKIE[LOGGED_IN_COOKIE]=$logged;
        $nonce=wp_create_nonce('update-user_'.$user);
        $body=array('action'=>'commandify_save_preferences','commandify_keyboard_shortcut'=>'mod+j','commandify_results_per_page'=>37,'user_id'=>1);
        $post=static function($data) use($auth,$logged){return wp_remote_post(admin_url('admin-post.php'),array('timeout'=>15,'redirection'=>0,'cookies'=>array(AUTH_COOKIE=>$auth,LOGGED_IN_COOKIE=>$logged),'body'=>$data));};
        if('administrator'===$role){
            foreach(array(null,'invalid-nonce') as $bad){
                $data=$body;if(null!==$bad){$data['_wpnonce']=$bad;}
                $r=$post($data);
                $assert(!is_wp_error($r) && 403===wp_remote_retrieve_response_code($r),'missing/invalid preference nonce receives 403');
                $assert(''===get_user_meta($user,Settings::USER_PREFS_KEY,true),'rejected request leaves preferences unchanged');
            }
            $body['_wpnonce']=$nonce;$r=$post($body);
            $assert(!is_wp_error($r) && 302===wp_remote_retrieve_response_code($r) && strpos(wp_remote_retrieve_header($r,'location'),'page=commandify-settings&tab=preferences')!==false,'valid preference form returns to its tab');
            wp_cache_delete($user,'user_meta');$prefs=get_user_meta($user,Settings::USER_PREFS_KEY,true);
            $assert('mod+j'===$prefs['keyboard_shortcut'] && 37===$prefs['results_per_page'],'valid request persists only the signed-in fixture preferences');
        }else{
            $body['_wpnonce']=$nonce;$r=$post($body);
            $assert(!is_wp_error($r) && 403===wp_remote_retrieve_response_code($r),'subscriber with valid nonce cannot use administrator preferences form');
        }
    }
    wp_cache_delete(1,'user_meta');
    $assert($real_admin_meta===get_user_meta(1,Settings::USER_PREFS_KEY,true),'posted user_id cannot modify another account');
    WP_CLI::success($assertions.' HTTP preference assertions passed.');
} finally {
    wp_set_current_user($original_user);
    require_once ABSPATH.'wp-admin/includes/user.php';
    foreach($users as $user){wp_delete_user($user);}
    if(null===$original_cookie){unset($_COOKIE[LOGGED_IN_COOKIE]);}else{$_COOKIE[LOGGED_IN_COOKIE]=$original_cookie;}
    echo "Disposable users and sessions removed.\n";
}
