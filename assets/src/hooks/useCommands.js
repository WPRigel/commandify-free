import { useState, useEffect, useCallback } from '@wordpress/element';

function useCommands() {
	const [ commands, setCommands ] = useState( [] );
	const [ loading, setLoading ] = useState( true ); // Start as loading
	const [ error, setError ] = useState( null );

	// Get commands from global object (passed via wp_localize_script)
	const loadCommands = useCallback( () => {
		if ( window.commandifyData && window.commandifyData.commands && Array.isArray( window.commandifyData.commands ) ) {
			setCommands( [ ...window.commandifyData.commands ] ); // Create new array reference to trigger re-render
			setLoading( false );
			setError( null );
		} else {
			// Commands not ready yet - keep loading
			setLoading( true );
			setError( null );
		}
	}, [] );

	useEffect( () => {
		// Load commands initially
		loadCommands();

		// Retry if commands are not immediately available (race condition with script loading)
		let retryTimeout;
		if ( ! window.commandifyData?.commands || ! Array.isArray( window.commandifyData.commands ) ) {
			retryTimeout = setTimeout( () => {
				loadCommands();
			}, 200 );
		}

		// Listen for toggle updates to refresh commands
		const handleToggleUpdate = ( event ) => {
			// Update the specific command in window.commandifyData.commands if event detail is provided
			if ( event.detail && event.detail.command_id && window.commandifyData?.commands ) {
				const cmdIndex = window.commandifyData.commands.findIndex( ( c ) => c.id === event.detail.command_id );
				if ( cmdIndex !== -1 ) {
					// Update the command state
					window.commandifyData.commands[ cmdIndex ].toggle_state = event.detail.new_state;
					window.commandifyData.commands[ cmdIndex ].state_label = event.detail.new_state ? 'ON' : 'OFF';
				}
			}
			// Reload commands to trigger re-render
			loadCommands();
		};
		window.addEventListener( 'commandify-toggle-updated', handleToggleUpdate );

		// Also listen for setting updates
		const handleSettingUpdate = ( event ) => {
			if ( event.detail && event.detail.setting_id && window.commandifyData?.commands ) {
				const cmdIndex = window.commandifyData.commands.findIndex( ( c ) => c.id === event.detail.setting_id );
				if ( cmdIndex !== -1 && window.commandifyData.commands[ cmdIndex ].setting ) {
					window.commandifyData.commands[ cmdIndex ].setting.current_value = event.detail.new_value;
					if ( window.commandifyData.commands[ cmdIndex ].setting.field_type === 'toggle' ) {
						window.commandifyData.commands[ cmdIndex ].toggle_state = event.detail.new_value;
						window.commandifyData.commands[ cmdIndex ].state_label = event.detail.new_value ? 'ON' : 'OFF';
					}
				}
			}
			loadCommands();
		};
		window.addEventListener( 'commandify-setting-updated', handleSettingUpdate );

		return () => {
			if ( retryTimeout ) {
				clearTimeout( retryTimeout );
			}
			window.removeEventListener( 'commandify-toggle-updated', handleToggleUpdate );
			window.removeEventListener( 'commandify-setting-updated', handleSettingUpdate );
		};
	}, [ loadCommands ] );

	// Check if commands are ready (loaded and not empty)
	const isReady = ! loading && commands.length > 0 && Array.isArray( window.commandifyData?.commands );

	return { commands, loading, error, isReady };
}

export default useCommands;

