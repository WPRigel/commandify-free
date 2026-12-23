// CommandItem component - optimized with React.memo

import { memo } from '@wordpress/element';
import { sanitizeHtml } from '../utils/htmlSanitizer';
import { getOptionId } from '../utils/commandList';

// Helper function to get dashicon class for command type
const getTypeBadgeIcon = ( type ) => {
	const icons = {
		navigation: 'dashicons-admin-links',
		action: 'dashicons-admin-generic',
		search: 'dashicons-search',
		submenu: 'dashicons-ellipsis',
		setting: 'dashicons-admin-tools',
		pattern: 'dashicons-admin-customizer',
	};
	return icons[ type ] || 'dashicons-admin-generic';
};

function CommandItem( { command, isSelected, onClick, onMouseEnter, isExecuting, disabled, onFavoriteToggle, isFavorite, showFavoriteButton, commandIndex, modifierKeyPressed } ) {
	const isCommandDisabled = command.disabled || disabled;
	const className = `commandify-command ${ isSelected ? 'is-selected' : '' } ${ isCommandDisabled ? 'is-disabled' : '' } ${ isExecuting ? 'is-executing' : '' }`;

	// Check if icon is a URL, data URI, or dashicon class
	const isImageIcon = command.icon && (
		command.icon.startsWith( 'http://' ) ||
		command.icon.startsWith( 'https://' ) ||
		command.icon.startsWith( '//' ) ||
		command.icon.startsWith( 'data:' )
	);

	// Menu icons are drawn for the dark admin menu, often in white, so they need care on a light row.
	// WordPress repaints this format to match its menu: use only the shape, in the color of the palette's other icons.
	const isMenuSvgIcon = isImageIcon && command.icon.startsWith( 'data:image/svg+xml;base64,' );
	// WordPress shows any other image as it is, maybe a full color logo: keep it, on a dark background like the menu.
	const isMenuImageIcon = isImageIcon && ( command.category === 'navigation' || command.type === 'search' );

	// Check if icon is a Gravatar/avatar URL (should not have filter applied)
	const isAvatarIcon = isImageIcon && (
		command.icon.includes( 'gravatar.com' ) ||
		command.icon.includes( '/avatar/' ) ||
		command.category === 'users'
	);

	// Check if icon is a font icon (Elementor eicons, Font Awesome, etc.)
	// These icon fonts are already loaded by their respective plugins
	const isFontIcon = command.icon && (
		command.icon.startsWith( 'eicon-' ) || // Elementor icons
		command.icon.startsWith( 'fa-' ) || // Font Awesome
		command.icon.startsWith( 'fas-' ) || // Font Awesome Solid
		command.icon.startsWith( 'far-' ) || // Font Awesome Regular
		command.icon.startsWith( 'fab-' ) || // Font Awesome Brands
		command.icon.startsWith( 'ti-' ) // Themify Icons
	);

	// Check if this is a rich preview command with metadata
	const hasMetadata = command.metadata && typeof command.metadata === 'object';
	const isUserPreview = hasMetadata && command.metadata.type === 'user';
	const isPostPreview = hasMetadata && command.metadata.type === 'post';
	const hasCustomHtml = hasMetadata && command.metadata.html;

	// Check if this is a toggle command
	const isToggle = command.type === 'toggle';
	const toggleState = command.toggle_state;
	const stateLabel = command.state_label || ( toggleState ? 'ON' : 'OFF' );

	// Show new tab indicator if modifier key is pressed and this is a navigation command
	const showNewTabIndicator = modifierKeyPressed && command.type === 'navigation';

	const handleFavoriteClick = ( e ) => {
		e.stopPropagation(); // Prevent command execution
		if ( onFavoriteToggle ) {
			onFavoriteToggle( command.id );
		}
	};

	// Create stable event handlers
	const handleClick = ( e ) => {
		if ( ! isCommandDisabled ) {
			onClick( command, e );
		}
	};

	const handleMouseEnter = () => {
		if ( ! isCommandDisabled ) {
			onMouseEnter( commandIndex );
		}
	};

	return (
		<div
			className={`${ className } ${ hasMetadata ? 'has-preview' : '' }`}
			onClick={handleClick}
			onMouseDown={( e ) => e.preventDefault()} // Keep focus in the search input.
			onMouseEnter={handleMouseEnter}
			id={getOptionId( command, commandIndex )}
			role="option"
			aria-selected={isSelected}
			aria-disabled={isCommandDisabled ? true : undefined}
		>
			<div className="commandify-command-icon">
				{isUserPreview && command.metadata.avatar ? (
					<img src={command.metadata.avatar} alt="" className="commandify-command-avatar" />
				) : isAvatarIcon ? (
					<img src={command.icon} alt="" className="commandify-command-avatar" />
				) : isMenuSvgIcon ? (
					<span
						className="commandify-command-icon-svg"
						style={{ maskImage: `url("${ command.icon }")`, WebkitMaskImage: `url("${ command.icon }")` }}
					></span>
				) : isImageIcon ? (
					<img src={command.icon} alt="" className={`commandify-command-icon-img ${ isMenuImageIcon ? 'is-menu-icon' : '' }`} />
				) : isFontIcon ? (
					<i className={command.icon}></i>
				) : (
					<span className={`dashicons ${ command.icon }`}></span>
				)}
			</div>
			<div className="commandify-command-content">
				{hasCustomHtml ? (
					<div
						className={`commandify-preview-custom ${ command.metadata.css_class || '' }`}
						dangerouslySetInnerHTML={{ __html: sanitizeHtml( command.metadata.html ) }}
					/>
				) : isPostPreview ? (
					<div className="commandify-preview-post">
						<div className="commandify-preview-header">
							<div className="commandify-preview-title">{command.metadata.title}</div>
							<div className="commandify-preview-id">ID: {command.metadata.post_id}</div>
						</div>
						<div className="commandify-preview-meta">
							<span className="commandify-preview-meta-item">
								<span className="dashicons dashicons-admin-post"></span>
								{command.metadata.post_type}
							</span>
							<span className="commandify-preview-meta-item">
								<span className="dashicons dashicons-calendar"></span>
								{command.metadata.date}
							</span>
							<span className="commandify-preview-meta-item">
								<span className="dashicons dashicons-admin-users"></span>
								{command.metadata.author}
							</span>
							<span className="commandify-preview-meta-item">
								<span className="dashicons dashicons-flag"></span>
								{command.metadata.status}
							</span>
						</div>
						{command.metadata.categories && command.metadata.categories.length > 0 && (
							<div className="commandify-preview-taxonomy">
								<span className="commandify-preview-taxonomy-label">Categories:</span>
								{command.metadata.categories.map( ( cat, index ) => (
									<span key={index} className="commandify-preview-tag">{cat}</span>
								) )}
							</div>
						)}
						{command.metadata.tags && command.metadata.tags.length > 0 && (
							<div className="commandify-preview-taxonomy">
								<span className="commandify-preview-taxonomy-label">Tags:</span>
								{command.metadata.tags.map( ( tag, index ) => (
									<span key={index} className="commandify-preview-tag">{tag}</span>
								) )}
							</div>
						)}
						{command.metadata.excerpt && (
							<div className="commandify-preview-excerpt">{command.metadata.excerpt}</div>
						)}
					</div>
				) : isUserPreview ? (
					<div className="commandify-preview-user">
						<div className="commandify-preview-header">
							<div className="commandify-preview-title">{command.metadata.display_name}</div>
							<div className="commandify-preview-id">ID: {command.metadata.user_id}</div>
						</div>
						<div className="commandify-preview-user-email">{command.metadata.email}</div>
						<div className="commandify-preview-meta">
							<span className="commandify-preview-meta-item">
								<span className="dashicons dashicons-admin-users"></span>
								{command.metadata.role}
							</span>
							<span className="commandify-preview-meta-item">
								<span className="dashicons dashicons-calendar"></span>
                                Registered {command.metadata.registered}
							</span>
							<span className="commandify-preview-meta-item">
								<span className="dashicons dashicons-admin-post"></span>
								{command.metadata.post_count} posts
							</span>
						</div>
					</div>
				) : (
					<>
						<div className="commandify-command-title">
							{command.title}
							{isToggle && (
								<span className={`commandify-toggle-indicator ${ toggleState ? 'is-on' : 'is-off' }`}>
									{toggleState ? '🟢' : '🔘'} {stateLabel}
								</span>
							)}
							{showNewTabIndicator && (
								<span className="commandify-new-tab-indicator" title="Will open in new tab">
									↗
								</span>
							)}
						</div>
						{command.description && (
							<div className="commandify-command-description">{command.description}</div>
						)}
					</>
				)}
			</div>
			{! isToggle && (
				<kbd className="commandify-enter-indicator" aria-hidden="true">
					↵
				</kbd>
			)}
			{/* For the mouse only: an option cannot contain controls. The keyboard uses the button in the footer. */}
			{showFavoriteButton && (
				<button
					type="button"
					tabIndex={-1}
					aria-hidden="true"
					className={`commandify-favorite-btn ${ isFavorite ? 'is-favorite' : '' }`}
					onClick={handleFavoriteClick}
					title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
				>
					{isFavorite ? '★' : '☆'}
				</button>
			)}
			{! isToggle && (
				<div className={`commandify-command-badge commandify-badge-${ command.type || 'action' }`}>
					<span className={`dashicons ${ getTypeBadgeIcon( command.type ) }`}></span>
				</div>
			)}
		</div>
	);
}

// Wrap in React.memo to prevent unnecessary re-renders
// Custom comparison function to handle complex command objects
const arePropsEqual = ( prevProps, nextProps ) => {
	// Quick checks for primitive props
	if (
		prevProps.isSelected !== nextProps.isSelected ||
		prevProps.isExecuting !== nextProps.isExecuting ||
		prevProps.disabled !== nextProps.disabled ||
		prevProps.isFavorite !== nextProps.isFavorite ||
		prevProps.showFavoriteButton !== nextProps.showFavoriteButton ||
		prevProps.commandIndex !== nextProps.commandIndex ||
		prevProps.modifierKeyPressed !== nextProps.modifierKeyPressed
	) {
		return false;
	}

	// IMPORTANT: Always check toggle state even if command reference is the same
	// because useCommands.js mutates the command object in place for toggle updates
	if (
		prevProps.command.toggle_state !== nextProps.command.toggle_state ||
		prevProps.command.state_label !== nextProps.command.state_label
	) {
		return false;
	}

	// Check if setting current_value changed (for setting commands)
	if (
		prevProps.command.setting?.current_value !== nextProps.command.setting?.current_value
	) {
		return false;
	}

	// IMPORTANT: Always check description even if command reference is the same
	// because dark-mode.js and other scripts mutate the command object in place
	if (
		prevProps.command.description !== nextProps.command.description
	) {
		return false;
	}

	// Check if command object changed (compare by reference first, then id)
	if ( prevProps.command !== nextProps.command ) {
		if ( prevProps.command.id !== nextProps.command.id ) {
			return false;
		}
		// If same ID, check if relevant properties changed
		if (
			prevProps.command.title !== nextProps.command.title ||
			prevProps.command.description !== nextProps.command.description ||
			prevProps.command.icon !== nextProps.command.icon ||
			prevProps.command.disabled !== nextProps.command.disabled
		) {
			return false;
		}
	}

	// Props are equal - skip re-render
	return true;
};

export default memo( CommandItem, arePropsEqual );
