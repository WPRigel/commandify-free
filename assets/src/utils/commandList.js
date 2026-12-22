export const LISTBOX_ID = 'commandify-results';

// Includes the command, so assistive technology notices when a new command takes the same position.
export function getOptionId( command, index ) {
	return `commandify-option-${ index }-${ String( command.id ).replace( /[^\w-]/g, '-' ) }`;
}

/**
 * Split commands into groups, in the order the groups first appear.
 *
 * @param {Array} commands Commands, grouped when the first one has a group.
 * @return {Array|null} Pairs of group name and commands, or null when the list is not grouped.
 */
export function groupCommands( commands ) {
	if ( ! commands.length || ! Object.prototype.hasOwnProperty.call( commands[ 0 ], 'group' ) ) {
		return null;
	}

	const groups = new Map();
	commands.forEach( ( command ) => {
		if ( ! groups.has( command.group ) ) {
			groups.set( command.group, [] );
		}
		groups.get( command.group ).push( command );
	} );
	return [ ...groups ];
}

// The order in which the list shows the commands, so the arrow keys follow what is on screen.
export function toVisibleOrder( commands ) {
	const groups = groupCommands( commands );
	return groups ? groups.flatMap( ( [ , items ] ) => items ) : commands;
}
