import { __ } from '@wordpress/i18n';
import { useEffect, useRef, useMemo, useCallback, memo } from '@wordpress/element';
import CommandItem from './CommandItem';
import SkeletonLoader from './SkeletonLoader';
import { LISTBOX_ID, groupCommands } from '../utils/commandList';

function CommandList( { commands, selectedIndex, onSelect, onHover, loading, isExecuting, executingCommandId, onFavoriteToggle, favoriteIds, showFavoriteButton, query, modifierKeyPressed } ) {
	const containerRef = useRef( null );

	// Must be before early returns to follow Rules of Hooks
	const groups = useMemo( () => groupCommands( commands ), [ commands ] );

	// Stable callbacks to prevent unnecessary re-renders of CommandItem
	// Must be before early returns to follow Rules of Hooks
	const handleCommandClick = useCallback( ( command, event ) => {
		if ( ! isExecuting ) {
			onSelect( command, event );
		}
	}, [ isExecuting, onSelect ] );

	const handleCommandHover = useCallback( ( index ) => {
		if ( ! isExecuting ) {
			onHover( index );
		}
	}, [ isExecuting, onHover ] );

	useEffect( () => {
		if ( containerRef.current && selectedIndex >= 0 ) {
			const container = containerRef.current;

			if ( selectedIndex === 0 ) {
				container.scrollTop = 0;
				return;
			}

			const allCommandElements = container.querySelectorAll( '.commandify-command' );
			const selectedElement = allCommandElements[ selectedIndex ];

			if ( selectedElement ) {
				const containerRect = container.getBoundingClientRect();
				const itemRect = selectedElement.getBoundingClientRect();

				if ( itemRect.top < containerRect.top ) {
					selectedElement.scrollIntoView( { behavior: 'instant', block: 'nearest' } );
				} else if ( itemRect.bottom > containerRect.bottom ) {
					selectedElement.scrollIntoView( { behavior: 'instant', block: 'nearest' } );
				}
			}
		}
	}, [ selectedIndex ] );

	// Early returns AFTER all hooks
	if ( loading ) {
		return <SkeletonLoader count={8} />;
	}

	if ( commands.length === 0 ) {
		return (
			<div className="commandify-empty">
				<span className="dashicons dashicons-search"></span>
				<p className="commandify-empty-title">{__( 'No commands found', 'commandify' )}</p>
				{query && query.length > 0 && (
					<div className="commandify-empty-suggestions">
						<p className="commandify-empty-suggestions-title">{__( 'Suggestions:', 'commandify' )}</p>
						<ul className="commandify-empty-suggestions-list">
							<li>{__( 'Try using fewer characters', 'commandify' )}</li>
							<li>{__( 'Search for "posts", "pages", or "media"', 'commandify' )}</li>
							<li>{__( 'Type "install" to add plugins', 'commandify' )}</li>
							<li>{__( 'Type "activate" to enable plugins', 'commandify' )}</li>
						</ul>
					</div>
				)}
				{! query && (
					<p className="commandify-empty-hint">{__( 'Start typing to search commands', 'commandify' )}</p>
				)}
			</div>
		);
	}

	const renderItem = ( command, index ) => (
		<CommandItem
			key={command.id}
			command={command}
			isSelected={index === selectedIndex}
			onClick={handleCommandClick}
			onMouseEnter={handleCommandHover}
			commandIndex={index}
			isExecuting={isExecuting && executingCommandId === command.id}
			disabled={isExecuting}
			onFavoriteToggle={onFavoriteToggle}
			isFavorite={favoriteIds && favoriteIds.includes( command.id )}
			showFavoriteButton={showFavoriteButton}
			modifierKeyPressed={modifierKeyPressed}
		/>
	);

	let nextIndex = 0;

	return (
		<div
			className="commandify-results"
			id={LISTBOX_ID}
			role="listbox"
			aria-label={__( 'Commands', 'commandify' )}
			tabIndex={-1} // Browsers add scrollable areas to the Tab order. The search input controls this one.
			ref={containerRef}
		>
			{groups ? groups.map( ( [ groupName, items ] ) => (
				<div key={groupName} className="commandify-group" role="group" aria-label={groupName}>
					<div className="commandify-group-header" aria-hidden="true">
						<span className="commandify-group-icon">{items[ 0 ].groupIcon || '📁'}</span>
						<span className="commandify-group-title">{groupName}</span>
					</div>
					<div className="commandify-group-items">
						{items.map( ( command ) => renderItem( command, nextIndex++ ) )}
					</div>
				</div>
			) ) : commands.map( renderItem )}
		</div>
	);
}

// Wrap in React.memo to prevent unnecessary re-renders when props haven't changed
export default memo( CommandList );

