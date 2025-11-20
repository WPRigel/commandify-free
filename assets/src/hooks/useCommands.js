import { useState, useEffect, useCallback } from '@wordpress/element';

function useCommands() {
	const [ commands, setCommands ] = useState( [] );
	const [ loading, setLoading ] = useState( false );
	const [ error, setError ] = useState( null );

	// Get commands from global object (passed via wp_localize_script)
	const loadCommands = useCallback( () => {
		if ( window.commandifyData && window.commandifyData.commands ) {
			setCommands( [ ...window.commandifyData.commands ] ); // Create new array reference to trigger re-render
			setLoading( false );
		} else {
			setError( 'Commands not available' );
			setLoading( false );
		}
	}, [] );

	useEffect( () => {
		// Load commands initially
		loadCommands();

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
			window.removeEventListener( 'commandify-toggle-updated', handleToggleUpdate );
			window.removeEventListener( 'commandify-setting-updated', handleSettingUpdate );
		};
	}, [ loadCommands ] );

	return { commands, loading, error };
}

export default useCommands;

