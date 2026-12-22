/**
 * Help Panel Component
 *
 * Shows contextual help for all Commandify features
 * Extensible via window.commandifyHelp.sections for Pro features
 *
 * @package
 */

import { useState, useMemo, useEffect, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import useDialogFocus from '../hooks/useDialogFocus';

function HelpPanel( { isOpen, onClose } ) {
	const [ searchQuery, setSearchQuery ] = useState( '' );
	const [ expandedSections, setExpandedSections ] = useState( [ 'getting-started' ] );
	const searchRef = useRef( null );
	const dialogRef = useDialogFocus( { isOpen, initialFocusRef: searchRef } );

	// Get keyboard shortcut from settings and format for display
	const getKeyboardShortcut = () => {
		const shortcut = window.commandifyData?.preferences?.keyboard_shortcut || 'mod+k';
		const isMac = navigator.platform.toUpperCase().indexOf( 'MAC' ) >= 0;

		// Check if this is a double-tap shortcut (e.g., "shift+shift", "mod+mod", "alt+alt")
		const keys = shortcut.toLowerCase().split( '+' );
		if ( keys.length === 2 && keys[ 0 ] === keys[ 1 ] ) {
			// Double-tap shortcut - format as "Key Key (Double Key)"
			let keyName = keys[ 0 ];
			keyName = keyName === 'mod' ? ( isMac ? 'Cmd' : 'Ctrl' ) : keyName;
			keyName = keyName === 'alt' ? ( isMac ? 'Option' : 'Alt' ) : keyName;
			keyName = keyName.charAt( 0 ).toUpperCase() + keyName.slice( 1 );
			return `${ keyName } ${ keyName }`;
		}

		// Convert mod+k format to user-friendly display
		return shortcut
			.replace( /mod/gi, isMac ? 'Cmd' : 'Ctrl' )
			.replace( /\+/g, '+' )
			.split( '+' )
			.map( ( key ) => key.charAt( 0 ).toUpperCase() + key.slice( 1 ) )
			.join( '+' );
	};

	// Get settings URL

	// Get help sections (free + pro via hook)
	const helpSections = useMemo( () => {
		const keyboardShortcut = getKeyboardShortcut();

		const baseSections = [
			{
				id: 'getting-started',
				title: __( 'Getting Started', 'commandify' ),
				icon: '🚀',
				items: [
					{
						title: __( 'Open Command Palette', 'commandify' ),
						content: `${ __( 'Press', 'commandify' ) } ${ keyboardShortcut } ${ __( 'anywhere in WordPress admin.', 'commandify' ) } ${ __( 'You can customize this shortcut in', 'commandify' ) } Settings > Commandify.`,
					},
					{
						title: __( 'Search & Navigate', 'commandify' ),
						content: __( 'Type to search for pages, posts, or actions. Use ↑↓ arrow keys to navigate results.', 'commandify' ),
					},
					{
						title: __( 'Execute Commands', 'commandify' ),
						content: __( 'Press Enter to execute the selected command or Esc to close the palette.', 'commandify' ),
					},
				],
			},
			{
				id: 'command-types',
				title: __( 'Command Types', 'commandify' ),
				icon: '📁',
				items: [
					{
						title: __( 'Navigation Commands', 'commandify' ),
						content: __( 'Go to any WordPress admin page. Examples: "Dashboard", "Plugins", "Settings".', 'commandify' ),
					},
					{
						title: __( 'Action Commands', 'commandify' ),
						content: __( 'Run WordPress actions instantly. Examples: "Clear Cache", "Check for Updates".', 'commandify' ),
					},
					{
						title: __( 'Search Commands', 'commandify' ),
						content: __( 'Search your content. Type "post", "page", "user", or "media" to find and open items.', 'commandify' ),
					},
					{
						title: __( 'Install Commands', 'commandify' ),
						content: __( 'Install plugins and themes. Type "install plugin" or "install theme" to search WordPress.org.', 'commandify' ),
					},
				],
			},
			{
				id: 'keyboard-shortcuts',
				title: __( 'Keyboard Shortcuts', 'commandify' ),
				icon: '⌨️',
				items: [
					{
						title: keyboardShortcut,
						content: `${ __( 'Open/close command palette', 'commandify' ) } (${ __( 'customize in', 'commandify' ) } Settings > Commandify)`,
					},
					{
						title: __( 'Enter', 'commandify' ),
						content: __( 'Execute selected command', 'commandify' ),
					},
					{
						title: __( 'Cmd/Ctrl + Enter', 'commandify' ),
						content: __( 'Open navigation links in new tab (also works with Cmd/Ctrl + Click)', 'commandify' ),
					},
					{
						title: __( 'Esc', 'commandify' ),
						content: __( 'Close palette or go back', 'commandify' ),
					},
					{
						title: __( '↑ / ↓', 'commandify' ),
						content: __( 'Navigate through results', 'commandify' ),
					},
					{
						title: __( 'Backspace (empty input)', 'commandify' ),
						content: __( 'Go back to previous view', 'commandify' ),
					},
				],
			},
			{
				id: 'tips-tricks',
				title: __( 'Tips & Tricks', 'commandify' ),
				icon: '💡',
				items: [
					{
						title: __( 'Quick Actions on Hover', 'commandify' ),
						content: __( 'Hover over posts/pages/users to see quick actions like Edit, View, and Trash.', 'commandify' ),
					},
					{
						title: __( 'Create New Content', 'commandify' ),
						content: __( 'Type "new post", "new page", or "new user" to quickly create content.', 'commandify' ),
					},
					{
						title: __( 'Install & Activate', 'commandify' ),
						content: __( 'When installing plugins/themes, you can activate them immediately after installation.', 'commandify' ),
					},
					{
						title: __( 'Customize Preferences', 'commandify' ),
						content: `${ __( 'Visit', 'commandify' ) } Settings > Commandify ${ __( 'to customize keyboard shortcuts, results per page, debounce delay, and cache settings.', 'commandify' ) }`,
					},
				],
			},
		];

		// Allow Pro features to add sections via window.commandifyHelp
		if ( window.commandifyHelp?.sections ) {
			return [ ...baseSections, ...window.commandifyHelp.sections ];
		}

		return baseSections;
	}, [ isOpen ] );

	// Filter sections based on search
	const filteredSections = useMemo( () => {
		if ( ! searchQuery ) {
			return helpSections;
		}

		const query = searchQuery.toLowerCase();
		return helpSections
			.map( ( section ) => ( {
				...section,
				items: section.items.filter(
					( item ) =>
						item.title.toLowerCase().includes( query ) ||
						item.content.toLowerCase().includes( query ),
				),
			} ) )
			.filter( ( section ) => section.items.length > 0 );
	}, [ helpSections, searchQuery ] );

	// Auto-expand sections when search finds results
	useEffect( () => {
		if ( searchQuery && filteredSections.length > 0 ) {
			// Expand all sections that have search results
			setExpandedSections( filteredSections.map( ( section ) => section.id ) );
		} else if ( ! searchQuery ) {
			// Reset to default when search is cleared
			setExpandedSections( [ 'getting-started' ] );
		}
	}, [ searchQuery, filteredSections ] );

	// Handle Escape key to close
	useEffect( () => {
		const handleEscape = ( e ) => {
			if ( e.key === 'Escape' && isOpen ) {
				onClose();
			}
		};
		window.addEventListener( 'keydown', handleEscape );
		return () => window.removeEventListener( 'keydown', handleEscape );
	}, [ isOpen, onClose ] );

	// Reset search when panel closes
	useEffect( () => {
		if ( ! isOpen ) {
			setSearchQuery( '' );
		}
	}, [ isOpen ] );

	const toggleSection = ( sectionId ) => {
		setExpandedSections( ( prev ) =>
			prev.includes( sectionId )
				? prev.filter( ( id ) => id !== sectionId )
				: [ ...prev, sectionId ],
		);
	};

	if ( ! isOpen ) {
		return null;
	}

	return (
		<div className="commandify-help-overlay" onClick={ onClose }>
			<div
				className="commandify-help-panel"
				ref={ dialogRef }
				role="dialog"
				aria-modal="true"
				aria-labelledby="commandify-help-title"
				onClick={ ( e ) => e.stopPropagation() }
			>
				{/* Header */}
				<div className="commandify-help-header">
					<h2 id="commandify-help-title">
						<span className="dashicons dashicons-info"></span>
						{ __( 'Commandify Help', 'commandify' ) }
					</h2>
					<button
						className="commandify-help-close"
						onClick={ onClose }
						aria-label={ __( 'Close help', 'commandify' ) }
					>
						<span className="dashicons dashicons-no-alt"></span>
					</button>
				</div>

				{/* Search */}
				<div className="commandify-help-search">
					<span className="dashicons dashicons-search"></span>
					<input
						type="text"
						ref={ searchRef }
						aria-label={ __( 'Search help', 'commandify' ) }
						placeholder={ __( 'Search help...', 'commandify' ) }
						value={ searchQuery }
						onChange={ ( e ) => setSearchQuery( e.target.value ) }
					/>
					{ searchQuery && (
						<button
							className="commandify-help-search-clear"
							onClick={ () => setSearchQuery( '' ) }
							aria-label={ __( 'Clear search', 'commandify' ) }
						>
							<span className="dashicons dashicons-no-alt"></span>
						</button>
					) }
				</div>

				{/* Content */}
				<div className="commandify-help-content">
					{ filteredSections.length === 0 ? (
						<div className="commandify-help-empty">
							<span className="dashicons dashicons-search"></span>
							<p>{ __( 'No help articles found.', 'commandify' ) }</p>
							<button
								className="commandify-help-clear-search"
								onClick={ () => setSearchQuery( '' ) }
							>
								{ __( 'Clear search', 'commandify' ) }
							</button>
						</div>
					) : (
						filteredSections.map( ( section ) => (
							<div
								key={ section.id }
								className={ `commandify-help-section ${ expandedSections.includes( section.id ) ? 'is-expanded' : '' }` }
							>
								<button
									className="commandify-help-section-header"
									onClick={ () => toggleSection( section.id ) }
									aria-expanded={ expandedSections.includes( section.id ) }
								>
									<span className="commandify-help-section-icon">{ section.icon }</span>
									<span className="commandify-help-section-title">{ section.title }</span>
									<span className="commandify-help-section-count">
										{ section.items.length }
									</span>
									<span className="commandify-help-section-toggle">
										<span className="dashicons dashicons-arrow-down-alt2"></span>
									</span>
								</button>
								{ expandedSections.includes( section.id ) && (
									<div className="commandify-help-section-content">
										{ section.items.map( ( item, index ) => (
											<div key={ index } className="commandify-help-item">
												<h4>{ item.title }</h4>
												<p>{ item.content }</p>
											</div>
										) ) }
									</div>
								) }
							</div>
						) )
					) }
				</div>

				{/* Footer */}
				<div className="commandify-help-footer">
					<p>
						{ __( 'Need more help?', 'commandify' ) }{ ' ' }
						<a
							href="https://wprigel.com/commandify/docs"
							target="_blank"
							rel="noopener noreferrer"
						>
							{ __( 'Visit Documentation', 'commandify' ) }
						</a>
					</p>
				</div>
			</div>
		</div>
	);
}

export default HelpPanel;
