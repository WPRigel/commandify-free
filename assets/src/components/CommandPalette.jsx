import { useState, useEffect, useRef, useCallback, useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { applyFilters, doAction } from '@wordpress/hooks';
import SearchInput from './SearchInput';
import CommandList from './CommandList';
import ToastContainer from './Toast';
import ConfirmDialog from './ConfirmDialog';
import FormModal from './FormModal';
import HelpPanel from './HelpPanel';
import useCommands from '../hooks/useCommands';
import useSearch from '../hooks/useSearch';
import useToast from '../hooks/useToast';

function CommandPalette( { isOpen, onClose, preferences, setPreferences, proBundleLoaded, proDataReady } ) {
	const [ query, setQuery ] = useState( '' );
	const [ selectedIndex, setSelectedIndex ] = useState( 0 );
	const [ confirmDialog, setConfirmDialog ] = useState( null );
	const [ isExecuting, setIsExecuting ] = useState( false );
	const [ executingCommandId, setExecutingCommandId ] = useState( null );
	const [ progressComplete, setProgressComplete ] = useState( false );
	const [ showProgressBar, setShowProgressBar ] = useState( false );
	const [ searchMode, setSearchMode ] = useState( null );
	const [ searchResults, setSearchResults ] = useState( [] );
	const [ searchLoading, setSearchLoading ] = useState( false );
	const [ navigationStack, setNavigationStack ] = useState( [] );
	const [ mouseHoverEnabled, setMouseHoverEnabled ] = useState( true );
	const [ proReady, setProReady ] = useState( false );
	const [ favoriteIds, setFavoriteIds ] = useState( [] );
	const [ patternUpdate, setPatternUpdate ] = useState( 0 );
	const [ submenuItems, setSubmenuItems ] = useState( [] );
	const [ formModal, setFormModal ] = useState( null );
	const [ updatedFieldValues, setUpdatedFieldValues ] = useState( {} );
	const [ showHelp, setShowHelp ] = useState( false );
	const [ modifierKeyPressed, setModifierKeyPressed ] = useState( false );
	const [ currentTheme, setCurrentTheme ] = useState( 'light' );
	const { commands, loading } = useCommands();

	const progressTimerRef = useRef( null );

	const loadFavoriteIds = useCallback( async () => {
		if ( ! window.commandifyPro || ! window.commandifyPro.features || ! window.commandifyPro.features.favorites ) {
			return;
		}

		try {
			const response = await fetch( commandifyData.apiUrl + '/default-view', {
				headers: {
					'X-WP-Nonce': commandifyData.nonce,
				},
			} );

			if ( ! response.ok ) {
				throw new Error( `HTTP error! status: ${ response.status }` );
			}

			const data = await response.json();
			if ( data.favorites ) {
				const ids = data.favorites.map( ( cmd ) => cmd.id );
				setFavoriteIds( ids );
			}
		} catch ( err ) {
			// Silent fail - favorites are optional
			if ( window.commandifyData?.debug ) {
				// eslint-disable-next-line no-console
				console.error( '[Commandify] Failed to load favorites:', err );
			}
		}
	}, [] );

	useEffect( () => {
		const handleProLoaded = () => {
			setProReady( true );
			// Load favorite IDs when Pro loads
			loadFavoriteIds();
		};
		window.addEventListener( 'commandify-pro-loaded', handleProLoaded );

		// Also load on mount if Pro is already available
		if ( window.commandifyPro && window.commandifyPro.features && window.commandifyPro.features.favorites ) {
			loadFavoriteIds();
		}

		return () => {
			window.removeEventListener( 'commandify-pro-loaded', handleProLoaded );
			if ( progressTimerRef.current ) {
				clearTimeout( progressTimerRef.current );
				progressTimerRef.current = null;
			}
		};
	}, [ loadFavoriteIds ] );

	useEffect( () => {
		const handlePatternUpdated = () => {
			// Force re-render when pattern data arrives
			setPatternUpdate( ( prev ) => prev + 1 );
		};
		window.addEventListener( 'commandify-pattern-updated', handlePatternUpdated );

		return () => window.removeEventListener( 'commandify-pattern-updated', handlePatternUpdated );
	}, [] );

	// Dark mode detection and application
	useEffect( () => {
		const applyDarkMode = () => {
			// Get dark mode configuration from window.commandifyData
			const darkModeConfig = window.commandifyData?.darkMode;

			// Debug logging
			if ( window.commandifyData?.debug ) {
				// eslint-disable-next-line no-console
				console.log( '[Commandify Dark Mode] darkModeConfig:', darkModeConfig );
			}

			// If dark mode is not enabled (WP Dark Mode plugin is active), don't apply
			if ( ! darkModeConfig || ! darkModeConfig.enabled ) {
				if ( window.commandifyData?.debug ) {
					// eslint-disable-next-line no-console
					console.log( '[Commandify Dark Mode] Dark mode not enabled or config missing' );
				}
				setCurrentTheme( 'light' );
				return;
			}

			const preference = darkModeConfig.preference || 'system';
			let theme = 'light';

			if ( window.commandifyData?.debug ) {
				// eslint-disable-next-line no-console
				console.log( '[Commandify Dark Mode] Preference:', preference );
			}

			if ( preference === 'dark' ) {
				theme = 'dark';
			} else if ( preference === 'light' ) {
				theme = 'light';
			} else if ( preference === 'system' ) {
				// Detect system preference
				const prefersDark = window.matchMedia && window.matchMedia( '(prefers-color-scheme: dark)' ).matches;
				theme = prefersDark ? 'dark' : 'light';
			}

			if ( window.commandifyData?.debug ) {
				// eslint-disable-next-line no-console
				console.log( '[Commandify Dark Mode] Applying theme:', theme );
			}

			setCurrentTheme( theme );
		};

		// Apply on mount
		applyDarkMode();

		// Listen for system preference changes (only if user preference is 'system')
		const darkModeConfig = window.commandifyData?.darkMode;
		if ( darkModeConfig && darkModeConfig.preference === 'system' ) {
			const mediaQuery = window.matchMedia( '(prefers-color-scheme: dark)' );
			const handleChange = ( e ) => {
				setCurrentTheme( e.matches ? 'dark' : 'light' );
			};

			// Modern browsers
			if ( mediaQuery.addEventListener ) {
				mediaQuery.addEventListener( 'change', handleChange );
			} else {
				// Older browsers
				mediaQuery.addListener( handleChange );
			}

			return () => {
				if ( mediaQuery.removeEventListener ) {
					mediaQuery.removeEventListener( 'change', handleChange );
				} else {
					mediaQuery.removeListener( handleChange );
				}
			};
		}
	}, [] );

	// Listen for dark mode preference changes
	useEffect( () => {
		const handleDarkModeChange = ( event ) => {
			if ( window.commandifyData?.darkMode ) {
				window.commandifyData.darkMode.preference = event.detail.preference;
			}

			const preference = event.detail.preference;
			let theme = 'light';

			if ( preference === 'dark' ) {
				theme = 'dark';
			} else if ( preference === 'light' ) {
				theme = 'light';
			} else if ( preference === 'system' ) {
				const prefersDark = window.matchMedia && window.matchMedia( '(prefers-color-scheme: dark)' ).matches;
				theme = prefersDark ? 'dark' : 'light';
			}

			setCurrentTheme( theme );
		};

		window.addEventListener( 'commandify-dark-mode-changed', handleDarkModeChange );

		return () => window.removeEventListener( 'commandify-dark-mode-changed', handleDarkModeChange );
	}, [] );

	// Use preferences for debounce delay and results limit
	const debounceDelay = preferences?.debounce_delay || 150;
	const resultsPerPage = preferences?.results_per_page || 50;
	const hiddenCommands = preferences?.hidden_commands || [];

	// No debouncing for pre-loaded commands (instant filtering)
	const { results: filteredResults, searching, searchTime } = useSearch( query, commands, 0 );

	const currentScreen = commandifyData.currentScreen || '';

	// Memoize filtered results to avoid recalculating on every render
	const results = useMemo( () => {
		// Filter out hidden commands
		let filtered = filteredResults
			.filter( ( cmd ) => ! hiddenCommands.includes( cmd.id ) );

		// Filter by screen context BEFORE smart-default-view runs
		// Post status filtering happens inside smart-default-view
		if ( currentScreen ) {
			const contextual = [];
			const nonContextual = [];

			filtered.forEach( ( cmd ) => {
				// Keep global commands (no context)
				if ( ! cmd.context || cmd.context.length === 0 ) {
					nonContextual.push( cmd );
					return;
				}

				// Keep navigation and search commands regardless
				if ( cmd.type === 'navigation' || cmd.type === 'search' ) {
					if ( cmd.context.includes( currentScreen ) ) {
						contextual.push( cmd );
					} else {
						nonContextual.push( cmd );
					}
					return;
				}

				// Check if current screen matches command's context
				if ( cmd.context.includes( currentScreen ) ) {
					contextual.push( cmd );
				} else {
					// Context mismatch commands are removed entirely
				}
			} );

			filtered = [ ...contextual, ...nonContextual ];
		}

		// Apply filters (smart-default-view will handle post status filtering and grouping)
		const filteredCommands = applyFilters( 'commandify.commands', filtered, { query, searchMode, isOpen, proReady, currentScreen, patternUpdate } );

		// Ensure result is always an array
		let finalCommands = Array.isArray( filteredCommands ) ? filteredCommands : filtered;

		// Limit results AFTER filters to ensure user preference is respected
		finalCommands = finalCommands.slice( 0, resultsPerPage );

		return finalCommands;
	}, [ filteredResults, hiddenCommands, currentScreen, resultsPerPage, query, searchMode, isOpen, proReady, patternUpdate, proDataReady ] );

	// When Pro is available but not yet ready, and we're on the initial default view,
	// keep showing a loading state instead of flashing the ungrouped free list.
	// Check BOTH bundle loaded (filters registered) AND data ready (API loaded)
	const isInitialProLoading = typeof window !== 'undefined'
		&& !! window.commandifyPro
		&& ( ! proBundleLoaded || ! proDataReady )
		&& isOpen
		&& ! searchMode
		&& ! query;

	const { toasts, success, error, removeToast } = useToast();
	const overlayRef = useRef( null );

	// Batch state resets when palette opens to reduce re-renders
	useEffect( () => {
		if ( isOpen ) {
			// React 18 batches these automatically, but we can also use startTransition for lower priority updates
			// Using flushSync would force synchronous updates - not needed here
			setQuery( '' );
			setSelectedIndex( 0 );
			setSearchMode( null );
			setSearchResults( [] );
			setNavigationStack( [] );
			setSubmenuItems( [] );
		}
	}, [ isOpen ] );

	useEffect( () => {
		setSelectedIndex( 0 );
	}, [ query ] );

	// NOTE: The blocks below handle search-mode API calls and submenu filtering.
	// Similar logic existed twice; duplicate effects were removed to avoid double requests.

	const handleConfirm = () => {
		if ( confirmDialog && confirmDialog.command ) {
			executeAction( confirmDialog.command );
		}
		setConfirmDialog( null );
	};

	const handleCancelConfirm = () => {
		setConfirmDialog( null );
	};

	const handleBackFromSearch = useCallback( () => {
		// React 18 automatically batches these setState calls into a single re-render
		if ( navigationStack.length > 0 ) {
			// Pop the last state from navigation stack
			const previousState = navigationStack[ navigationStack.length - 1 ];
			setNavigationStack( ( prev ) => prev.slice( 0, -1 ) );

			// Restore previous state (batched automatically)
			setSearchMode( previousState.searchMode );
			setSearchResults( previousState.searchResults );
			setQuery( previousState.query );
			setSelectedIndex( previousState.selectedIndex );
		} else {
			// No previous state, go back to main command list (batched automatically)
			setSearchMode( null );
			setQuery( '' );
			setSearchResults( [] );
			setSelectedIndex( 0 );
		}
	}, [ navigationStack ] );

	useEffect( () => {
		if ( ! searchMode || searchMode.isSubmenu ) {
			return;
		}

		// Check if min_chars is required and query is too short
		const minChars = searchMode.min_chars || 0;
		if ( query.length < minChars && minChars > 0 ) {
			setSearchResults( [] );
			return;
		}

		// Use debouncing for API calls (search mode with backend queries)
		// Use command's custom debounce if specified, otherwise use user preference
		const customDebounce = typeof searchMode.debounce === 'number' ? searchMode.debounce : debounceDelay;
		// Apply debounce: 0 delay for initial empty query load, customDebounce for all other queries
		const delay = query.length === 0 ? 0 : customDebounce;

		const searchTimeout = setTimeout( async () => {
			// For instant_results, use preloaded results (no API call needed)
			if ( searchMode.instant_results && searchMode.static_results ) {
				// Filter static results by query if provided
				const filteredResults = query.trim()
					? searchMode.static_results.filter( ( result ) => {
						const searchable = ( result.title + ' ' + ( result.description || '' ) ).toLowerCase();
						return searchable.includes( query.toLowerCase() );
					} )
					: searchMode.static_results;

				setSearchResults( filteredResults );
				return;
			}

			// For dynamic API-based searches, show loading and fetch from backend
			setSearchLoading( true );

			try {
				const response = await fetch( commandifyData.apiUrl + '/execute', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						'X-WP-Nonce': commandifyData.nonce,
					},
					body: JSON.stringify( {
						command_id: searchMode.id,
						search_query: query,
					} ),
				} );

				if ( ! response.ok ) {
					throw new Error( `HTTP error! status: ${ response.status }` );
				}

				const result = await response.json();
				if ( result.success && result.results ) {
					setSearchResults( result.results );
				}
			} catch ( err ) {
				// Show user-friendly error via toast
				error( __( 'Search failed. Please try again.', 'commandify' ) );
				if ( window.commandifyData?.debug ) {
					// eslint-disable-next-line no-console
					console.error( '[Commandify] Search error:', err );
				}
			} finally {
				setSearchLoading( false );
			}
		}, delay );

		return () => clearTimeout( searchTimeout );
	}, [ query, searchMode, debounceDelay ] );

	// Filter submenu items when query changes in submenu mode
	useEffect( () => {
		if ( ! searchMode || ! searchMode.isSubmenu ) {
			return;
		}

		if ( ! query || query.trim() === '' ) {
			// No query, show all submenu items
			setSearchResults( submenuItems );
			return;
		}

		// Filter submenu items based on query
		const searchQuery = query.toLowerCase().trim();
		const filtered = submenuItems.filter( ( item ) => {
			const title = ( item.title || '' ).toLowerCase();
			const description = ( item.description || '' ).toLowerCase();

			return title.includes( searchQuery ) || description.includes( searchQuery );
		} );

		setSearchResults( filtered );
	}, [ query, searchMode, submenuItems ] );

	const handleFormSubmit = useCallback( async ( formData ) => {
		// Prevent double submission
		if ( isExecuting ) {
			return;
		}

		const command = formModal;
		setIsExecuting( true );
		setExecutingCommandId( command.id );
		setProgressComplete( false );
		setShowProgressBar( false );
		const shouldDelayProgress = ! command?.instant;

		if ( progressTimerRef.current ) {
			clearTimeout( progressTimerRef.current );
		}
		if ( shouldDelayProgress ) {
			progressTimerRef.current = setTimeout( () => {
				setShowProgressBar( true );
			}, 120 );
		}

		try {
			const urlParams = new URLSearchParams( window.location.search );
			const postId = urlParams.get( 'post' ) || ( window.wp && window.wp.data && window.wp.data.select( 'core/editor' )?.getCurrentPostId() );

			const requestData = {
				command_id: command.id,
				context: {},
				post_id: postId || null,
				...formData,
			};

			if ( command.params ) {
				Object.assign( requestData, command.params );
			}

			const response = await fetch( commandifyData.apiUrl + '/execute', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'X-WP-Nonce': commandifyData.nonce,
				},
				body: JSON.stringify( requestData ),
			} );

			if ( ! response.ok ) {
				throw new Error( `HTTP error! status: ${ response.status }` );
			}

			const result = await response.json();

			setIsExecuting( false );
			setExecutingCommandId( null );
			setFormModal( null );
			setMouseHoverEnabled( true );

			if ( result.success ) {
				// Store updated field values for this command so modal shows latest values when reopened
				setUpdatedFieldValues( ( prev ) => ( {
					...prev,
					[ command.id ]: formData,
				} ) );
				success( result.message || __( 'Command executed successfully', 'commandify' ) );
				setProgressComplete( true );
				setTimeout( () => setProgressComplete( false ), 300 );

				// Handle dark mode preference change
				if ( command.id === 'palette-appearance' && formData.preference ) {
					// Update window.commandifyData for future reference
					if ( window.commandifyData?.darkMode ) {
						window.commandifyData.darkMode.preference = formData.preference;
					}

					// Dispatch event to update the theme immediately
					const event = new CustomEvent( 'commandify-dark-mode-changed', {
						detail: { preference: formData.preference },
					} );
					window.dispatchEvent( event );

					// Reload commands to update the description with new preference
					try {
						const commandsResponse = await fetch( commandifyData.apiUrl + '/commands', {
							method: 'GET',
							headers: {
								'X-WP-Nonce': commandifyData.nonce,
							},
						} );

						if ( commandsResponse.ok ) {
							const commandsResult = await commandsResponse.json();
							if ( commandsResult.success && commandsResult.data ) {
								setCommands( commandsResult.data );
							}
						}
					} catch ( err ) {
						// Silent fail - command refresh is optional
						if ( window.commandifyData?.debug ) {
							// eslint-disable-next-line no-console
							console.error( '[Commandify] Failed to reload commands:', err );
						}
					}
				}

				// Handle redirect response (e.g., after duplicate post)
				if ( result.redirect ) {
					// Decode HTML entities in redirect URL (WordPress REST API encodes them)
					const textarea = document.createElement( 'textarea' );
					textarea.innerHTML = result.redirect;
					const decodedUrl = textarea.value;
					window.location.href = decodedUrl;
					return;
				}

				// Handle reload response
				if ( result.reload ) {
					setTimeout( () => {
						window.location.reload();
					}, 1000 );
					return;
				}
			} else {
				error( result.message || __( 'Command execution failed', 'commandify' ) );
			}
		} catch ( err ) {
			setIsExecuting( false );
			setExecutingCommandId( null );
			setFormModal( null );
			setMouseHoverEnabled( true );
			error( err.message || __( 'An error occurred', 'commandify' ) );
		} finally {
			if ( progressTimerRef.current ) {
				clearTimeout( progressTimerRef.current );
				progressTimerRef.current = null;
			}
			setShowProgressBar( false );
		}
	}, [ formModal, isExecuting, success, error ] );

	const handleFormClose = useCallback( () => {
		if ( ! isExecuting ) {
			setFormModal( null );
			setMouseHoverEnabled( true );
		}
	}, [ isExecuting ] );

	const executeAction = useCallback( async ( command ) => {
		let instantComplete = false;
		let keepOpen = false; // Track if palette should stay open
		setProgressComplete( false );
		setShowProgressBar( false );
		const shouldDelayProgress = ! command?.instant;

		if ( progressTimerRef.current ) {
			clearTimeout( progressTimerRef.current );
		}
		if ( shouldDelayProgress ) {
			progressTimerRef.current = setTimeout( () => {
				setShowProgressBar( true );
			}, 120 );
		}

		// Check if this is a setting option action
		if ( command.setting_id && command.value !== undefined ) {
			// Use the custom setting handler
			if ( window.commandifyExecuteSettingOption ) {
				window.commandifyExecuteSettingOption( command.setting_id, command.value, {
					setIsExecuting,
					setExecutingCommandId,
					success,
					error,
					onClose,
					handleBack: handleBackFromSearch,
				} );
			} else {
				error( __( 'Settings handler not loaded', 'commandify' ) );
			}
			return;
		}

		setIsExecuting( true );
		setExecutingCommandId( command.id );

		try {
			// Get current post ID from URL or WordPress globals
			const urlParams = new URLSearchParams( window.location.search );
			const postId = urlParams.get( 'post' ) || ( window.wp && window.wp.data && window.wp.data.select( 'core/editor' )?.getCurrentPostId() );

			const requestData = {
				command_id: command.id,
				context: {},
				post_id: postId || null,
			};

			if ( command.params ) {
				Object.assign( requestData, command.params );
			}

			const response = await fetch( commandifyData.apiUrl + '/execute', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'X-WP-Nonce': commandifyData.nonce,
				},
				body: JSON.stringify( requestData ),
			} );

			if ( ! response.ok ) {
				throw new Error( `HTTP error! status: ${ response.status }` );
			}

			const result = await response.json();

			if ( result.success ) {
				// Handle batch processing continuation
				if ( result.data && result.data.continue === true && typeof result.data.offset !== 'undefined' ) {
					// Helper function to process batches recursively
					const processBatch = async ( currentOffset ) => {
						const batchRequestData = {
							...requestData,
							offset: currentOffset,
						};

						const batchResponse = await fetch( commandifyData.apiUrl + '/execute', {
							method: 'POST',
							headers: {
								'Content-Type': 'application/json',
								'X-WP-Nonce': commandifyData.nonce,
							},
							body: JSON.stringify( batchRequestData ),
						} );

						if ( ! batchResponse.ok ) {
							throw new Error( `HTTP error! status: ${ batchResponse.status }` );
						}

						const batchResult = await batchResponse.json();

						if ( ! batchResult.success ) {
							error( batchResult.message || __( 'Command execution failed', 'commandify' ) );
							setIsExecuting( false );
							setExecutingCommandId( null );
							return;
						}

						// Check if more batches need processing
						if ( batchResult.data && batchResult.data.continue === true && typeof batchResult.data.offset !== 'undefined' ) {
							// Small delay to prevent overwhelming the server
							await new Promise( ( resolve ) => setTimeout( resolve, 100 ) );
							// Continue with next batch
							await processBatch( batchResult.data.offset );
						} else {
							// All batches complete
							if ( ! batchResult.silent ) {
								success( batchResult.message || __( 'Command executed successfully', 'commandify' ) );
							}
							setIsExecuting( false );
							setExecutingCommandId( null );
							setTimeout( () => {
								onClose();
							}, 500 );
						}
					};

					// Start processing next batch
					await processBatch( result.data.offset );
					return;
				}

				// Check if result wants to keep palette open
				if ( result.keep_open ) {
					keepOpen = true;
				}

				// Show toast message only if not silent
				if ( ! result.silent ) {
					success( result.message || __( 'Command executed successfully', 'commandify' ) );
				}

				// If the result contains a JavaScript action, execute it
				if ( result.js_action ) {
					instantComplete = true;
					setProgressComplete( true );
					const handleAction = async ( singleAction ) => {
						if ( typeof singleAction !== 'string' ) {
							return;
						}
						const actionParts = singleAction.split( ':' );
						const action = actionParts[ 0 ];
						const target = actionParts.slice( 1 ).join( ':' ); // Handle URLs with colons

						if ( action === 'click' ) {
							const element = document.querySelector( target );
							if ( element ) {
								element.click();
								return true;
							}
						} else if ( action === 'doubleclick' || action === 'dblclick' ) {
							const element = document.querySelector( target );
							if ( element ) {
								const dblClickEvent = new MouseEvent( 'dblclick', { bubbles: true, cancelable: true } );
								element.dispatchEvent( dblClickEvent );
								return true;
							}
						} else if ( action === 'focus' ) {
							const element = document.querySelector( target );
							if ( element ) {
								setTimeout( () => {
									element.focus();
									element.scrollIntoView( { behavior: 'smooth', block: 'center' } );
								}, 100 );
								return true;
							}
						} else if ( action === 'open' ) {
							window.open( target, '_blank' );
							return true;
						} else if ( action === 'copy' ) {
							if ( navigator.clipboard && navigator.clipboard.writeText ) {
								try {
									await navigator.clipboard.writeText( target );
									return true;
								} catch ( err ) {
									if ( window.commandifyData?.debug ) {
										// eslint-disable-next-line no-console
										console.error( '[Commandify] Failed to copy:', err );
									}
									return false;
								}
							}
							return false;
						} else {
							// For unknown actions, dispatch a custom event that external scripts can listen to
							const customEvent = new CustomEvent( 'commandify-execute-js-action', {
								detail: {
									action: singleAction,
									handled: false,
								},
								bubbles: true,
								cancelable: true,
							} );
							document.dispatchEvent( customEvent );
							// Return true if the event was handled by an external listener
							return customEvent.detail.handled;
						}
						return false;
					};

					// Implement support for array of actions (PHP can return array for js_action)
					const jsActions = Array.isArray( result.js_action )
						? result.js_action.filter( Boolean )
						: typeof result.js_action === 'string' && result.js_action
							? [ result.js_action ]
							: [];

					const runAllJsActions = async () => {
						let didAny = false;
						let jsKeepOpen = keepOpen; // Use outer keepOpen as base

						for ( let i = 0; i < jsActions.length; i++ ) {
							const actionString = jsActions[ i ];
							if ( ! actionString || typeof actionString !== 'string' ) {
								continue;
							}

							if ( actionString.startsWith( 'copy:' ) ) {
								jsKeepOpen = true;
							}
							const success = await handleAction( actionString );
							if ( success ) {
								didAny = true;
								// Wait only between actions, not after the last one
								if ( i < jsActions.length - 1 ) {
									await new Promise( ( resolve ) => setTimeout( resolve, 350 ) );
								}
							}
						}

						// Only close if any action registered as successful and not keeping open
						if ( didAny && ! jsKeepOpen ) {
							setTimeout( () => {
								onClose();
							}, 100 );
						}
					};

					if ( jsActions.length > 0 ) {
						runAllJsActions();
					}
					return;
				}

				// If the result contains a reload flag, reload the page
				if ( result.reload ) {
					setTimeout( () => {
						window.location.reload();
					}, 1000 ); // Wait 1 second to show the toast message
					return;
				}

				// If the result contains a redirect, navigate to it
				if ( result.redirect ) {
					// Decode HTML entities in redirect URL (WordPress REST API encodes them)
					const textarea = document.createElement( 'textarea' );
					textarea.innerHTML = result.redirect;
					const decodedUrl = textarea.value;
					window.location.href = decodedUrl;
					return;
				}

				// If the result contains updated preferences, reload them
				if ( result.data && command.id && command.id.startsWith( 'set-' ) ) {
					// Reload preferences from the server
					try {
						const prefResponse = await fetch( commandifyData.apiUrl + '/preferences', {
							method: 'GET',
							headers: {
								'X-WP-Nonce': commandifyData.nonce,
							},
						} );

						if ( ! prefResponse.ok ) {
							throw new Error( `HTTP error! status: ${ prefResponse.status }` );
						}

						const prefResult = await prefResponse.json();
						if ( prefResult.success ) {
							setPreferences( prefResult.data );
						}
					} catch ( error ) {
						// Silent fail - preferences reload is optional
						if ( window.commandifyData?.debug ) {
							// eslint-disable-next-line no-console
							console.error( '[Commandify] Failed to reload preferences:', error );
						}
					}
				}

				// If the action returned updated_actions (e.g., after plugin install), show them
				if ( result.updated_actions && result.updated_actions.length > 0 ) {
					// Update the search results to show the new actions
					setSearchResults( result.updated_actions );
					setSelectedIndex( 0 );
				} else if ( command.type === 'navigation' ) {
					// For navigation commands, close the palette (they redirect)
					onClose();
				} else if ( command.has_dynamic_callback ) {
					// For dynamic callbacks (like activate/deactivate), go back to parent list
					if ( searchMode && searchMode.isSubmenu ) {
						// If we're in a submenu (plugin actions), go back to the parent list
						// This will return us to the "Activate Plugins" list
						handleBackFromSearch();
					} else if ( searchMode && ! searchMode.isSubmenu && searchMode.id !== 'install-plugin' && searchMode.id !== 'install-theme' ) {
						// If we're in a search mode, refresh the current list
						setTimeout( async () => {
							try {
								const response = await fetch( commandifyData.apiUrl + '/execute', {
									method: 'POST',
									headers: {
										'Content-Type': 'application/json',
										'X-WP-Nonce': commandifyData.nonce,
									},
									body: JSON.stringify( {
										command_id: searchMode.id,
										search_query: query,
									} ),
								} );

								if ( ! response.ok ) {
									throw new Error( `HTTP error! status: ${ response.status }` );
								}

								const result = await response.json();
								if ( result.success && result.results ) {
									setSearchResults( result.results );
								}
							} catch ( err ) {
								// Silent fail - search refresh is optional background task
								if ( window.commandifyData?.debug ) {
									// eslint-disable-next-line no-console
									console.error( '[Commandify] Search refresh error:', err );
								}
							}
						}, 100 );
					}
				} else {
					// For regular commands, close the palette unless keepOpen is set
					if ( ! keepOpen ) {
						onClose();
					}
				}
			} else {
				error( result.message || __( 'Command execution failed', 'commandify' ) );
			}
		} catch ( err ) {
			error( __( 'An error occurred while executing the command', 'commandify' ) );
		} finally {
			if ( progressTimerRef.current ) {
				clearTimeout( progressTimerRef.current );
				progressTimerRef.current = null;
			}
			if ( instantComplete ) {
				setIsExecuting( false );
				setExecutingCommandId( null );
				setProgressComplete( false );
				setShowProgressBar( false );
			} else {
				setProgressComplete( true );
				setTimeout( () => {
					setIsExecuting( false );
					setExecutingCommandId( null );
					setProgressComplete( false );
					setShowProgressBar( false );
				}, 400 );
			}
		}
	}, [ searchMode, query, success, error, onClose, handleBackFromSearch ] );

	const handleExecute = useCallback( ( command, event ) => {
		doAction( 'commandify.beforeExecute', command );

		if ( command.form && command.form.fields ) {
			setMouseHoverEnabled( false );
			setFormModal( command );
			return;
		}

		if ( command.type === 'navigation' ) {
			// Check if Cmd (Mac) or Ctrl (Windows/Linux) key is pressed
			const modifierKeyPressed = event && ( event.metaKey || event.ctrlKey );

			// Open in new tab if:
			// 1. Command explicitly has target="_blank", OR
			// 2. User is holding Cmd/Ctrl key
			if ( command.target === '_blank' || modifierKeyPressed ) {
				window.open( command.callback, '_blank' );
			} else {
				window.location.href = command.callback;
			}
			return;
		}

		if ( command.type === 'search' ) {
			setNavigationStack( ( prev ) => [ ...prev, {
				searchMode,
				searchResults,
				query,
				selectedIndex,
			} ] );
			setSearchMode( command );
			setQuery( '' );
			setSelectedIndex( 0 );
			return;
		}

		if ( command.type === 'submenu' && command.actions ) {
			setNavigationStack( ( prev ) => [ ...prev, {
				searchMode,
				searchResults,
				query,
				selectedIndex,
			} ] );
			setSearchMode( { ...command, isSubmenu: true } );
			setSubmenuItems( command.actions );
			setSearchResults( command.actions );
			setQuery( '' );
			setSelectedIndex( 0 );
			return;
		}

		if ( command.type === 'setting' ) {
			// Check for form first (new FormModal approach)
			if ( command.form && command.form.fields ) {
				setMouseHoverEnabled( false );
				setFormModal( command );
				return;
			}
			// Fallback to old actions-based approach
			if ( command.actions && command.actions.length > 0 ) {
				setNavigationStack( ( prev ) => [ ...prev, {
					searchMode,
					searchResults,
					query,
					selectedIndex,
				} ] );
				setSearchMode( { ...command, isSubmenu: true } );
				setSubmenuItems( command.actions );
				setSearchResults( command.actions );
				setQuery( '' );
				setSelectedIndex( 0 );
			} else if ( window.commandifyExecuteSetting ) {
				window.commandifyExecuteSetting( command, {
					setIsExecuting,
					setExecutingCommandId,
					success,
					error,
					onClose,
				} );
			} else {
				error( __( 'Settings handler not loaded', 'commandify' ) );
			}
			return;
		}

		if ( command.type === 'toggle' ) {
			if ( window.commandifyExecuteToggle ) {
				window.commandifyExecuteToggle( command, {
					setIsExecuting,
					setExecutingCommandId,
					success,
					error,
					onClose,
				} );
			} else {
				error( __( 'Toggle handler not loaded', 'commandify' ) );
			}
			return;
		}

		if ( command.type === 'action' ) {
			if ( command.confirm ) {
				const confirmConfig = typeof command.confirm === 'object' ? command.confirm : {};
				setConfirmDialog( {
					title: confirmConfig.title || __( 'Confirm Action', 'commandify' ),
					message: confirmConfig.message || __( 'Are you sure you want to proceed?', 'commandify' ),
					confirmText: confirmConfig.confirm_text || __( 'Confirm', 'commandify' ),
					cancelText: confirmConfig.cancel_text || __( 'Cancel', 'commandify' ),
					destructive: confirmConfig.destructive || false,
					command: command,
				} );
			} else {
				executeAction( command );
			}
			return;
		}

		executeAction( command );
	}, [ searchMode, searchResults, query, selectedIndex, navigationStack, submenuItems, success, error, onClose, executeAction ] );

	// Memoize current results to avoid recalculating in useEffect
	const currentResults = useMemo( () => {
		return searchMode ? searchResults : results;
	}, [ searchMode, searchResults, results ] );

	useEffect( () => {
		if ( ! isOpen || formModal ) {
			return undefined;
		}

		const handleKeyDown = ( e ) => {
			const totalCount = currentResults.length;

			if ( e.key === 'Escape' ) {
				e.preventDefault();
				if ( searchMode ) {
					handleBackFromSearch();
				} else {
					onClose();
				}
			} else if ( e.key === 'ArrowDown' ) {
				e.preventDefault();
				setMouseHoverEnabled( false );
				setSelectedIndex( ( prev ) => {
					const nextIndex = prev + 1;
					return nextIndex >= totalCount ? 0 : nextIndex;
				} );
			} else if ( e.key === 'ArrowUp' ) {
				e.preventDefault();
				setMouseHoverEnabled( false );
				setSelectedIndex( ( prev ) => {
					const prevIndex = prev - 1;
					return prevIndex < 0 ? totalCount - 1 : prevIndex;
				} );
			} else if ( e.key === 'Enter' ) {
				e.preventDefault();
				if ( currentResults && currentResults[ selectedIndex ] ) {
					handleExecute( currentResults[ selectedIndex ], e );
				}
			} else if ( e.key === 'Backspace' && query === '' && searchMode ) {
				e.preventDefault();
				handleBackFromSearch();
			}
		};

		document.addEventListener( 'keydown', handleKeyDown );
		return () => document.removeEventListener( 'keydown', handleKeyDown );
	}, [ isOpen, formModal, searchMode, currentResults, selectedIndex, query, onClose, handleExecute, handleBackFromSearch ] );

	// Track modifier key (Cmd on Mac, Ctrl on Windows/Linux) for new tab indicator
	useEffect( () => {
		if ( ! isOpen ) {
			return;
		}

		const handleModifierKeyDown = ( e ) => {
			if ( e.metaKey || e.ctrlKey ) {
				setModifierKeyPressed( true );
			}
		};

		const handleModifierKeyUp = ( e ) => {
			// Check if both metaKey and ctrlKey are released
			if ( ! e.metaKey && ! e.ctrlKey ) {
				setModifierKeyPressed( false );
			}
		};

		// Reset on window blur (user switches windows while holding key)
		const handleBlur = () => {
			setModifierKeyPressed( false );
		};

		document.addEventListener( 'keydown', handleModifierKeyDown );
		document.addEventListener( 'keyup', handleModifierKeyUp );
		window.addEventListener( 'blur', handleBlur );

		return () => {
			document.removeEventListener( 'keydown', handleModifierKeyDown );
			document.removeEventListener( 'keyup', handleModifierKeyUp );
			window.removeEventListener( 'blur', handleBlur );
		};
	}, [ isOpen ] );

	const handleOverlayClick = ( e ) => {
		if ( e.target === overlayRef.current ) {
			onClose();
		}
	};

	// Memoize handleHover to prevent CommandList re-renders
	const handleHover = useCallback( ( index ) => {
		if ( mouseHoverEnabled ) {
			setSelectedIndex( index );
		}
	}, [ mouseHoverEnabled ] );

	const handleMouseMove = useCallback( () => {
		if ( ! mouseHoverEnabled ) {
			setMouseHoverEnabled( true );
		}
	}, [ mouseHoverEnabled ] );

	// Memoize handleFavoriteToggle to prevent CommandList re-renders
	const handleFavoriteToggle = useCallback( async ( commandId ) => {
		if ( ! window.commandifyPro || ! window.commandifyPro.features || ! window.commandifyPro.features.favorites ) {
			return;
		}

		try {
			const response = await fetch( commandifyData.apiUrl + '/favorites/' + commandId, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'X-WP-Nonce': commandifyData.nonce,
				},
			} );

			if ( ! response.ok ) {
				throw new Error( `HTTP error! status: ${ response.status }` );
			}

			const data = await response.json();

			if ( data.success ) {
				// Update local state
				if ( data.is_favorite ) {
					setFavoriteIds( ( prev ) => [ ...prev, commandId ] );
				} else {
					setFavoriteIds( ( prev ) => prev.filter( ( id ) => id !== commandId ) );
				}

				// Reload Pro data to update default view
				window.dispatchEvent( new CustomEvent( 'commandify-reload-pro' ) );
			}
		} catch ( err ) {
			// Show user-friendly error via toast
			error( __( 'Failed to update favorite. Please try again.', 'commandify' ) );
			if ( window.commandifyData?.debug ) {
				// eslint-disable-next-line no-console
				console.error( '[Commandify] Failed to toggle favorite:', err );
			}
		}
	}, [] ); // No dependencies - uses functional state updates

	const showFavoriteButton = !! ( window.commandifyPro?.features?.favorites );

	return (
		<>
			{formModal && (
				<FormModal
					form={formModal.form}
					command={formModal}
					onSubmit={handleFormSubmit}
					onClose={handleFormClose}
					isExecuting={isExecuting}
					updatedFieldValues={updatedFieldValues[ formModal.id ]}
				/>
			)}

			{isOpen && (
				<div
					className="commandify-overlay"
					data-commandify-theme={currentTheme}
					ref={overlayRef}
					onClick={handleOverlayClick}
				>
					<div className="commandify-palette" onMouseMove={handleMouseMove}>
						{/* Progress bar - shown when executing */}
						{isExecuting && showProgressBar && (
							<div className="commandify-progress-bar">
								<div className={`commandify-progress-bar-fill ${ isExecuting ? 'is-loading' : '' } ${ progressComplete ? 'is-complete' : '' }`}></div>
							</div>
						)}
						{searchMode && (
							<div className="commandify-breadcrumb">
								<button onClick={handleBackFromSearch} className="commandify-back-button">
									<span className="dashicons dashicons-arrow-left-alt2"></span>
								</button>
								<span className="commandify-breadcrumb-text">{searchMode.title}</span>
							</div>
						)}
						<SearchInput
							value={query}
							onChange={setQuery}
							placeholder={searchMode ? searchMode.placeholder : __( 'Type a command or search...', 'commandify' )}
							disabled={isExecuting || !! formModal}
							searchTime={! searchMode ? searchTime : 0}
							searching={searchMode ? searchLoading : searching}
						/>
						<CommandList
							commands={searchMode ? searchResults : results}
							selectedIndex={selectedIndex}
							onSelect={handleExecute}
							onHover={handleHover}
							loading={isInitialProLoading || ( searchMode ? searchLoading : ( loading || searching ) )}
							isExecuting={isExecuting}
							executingCommandId={executingCommandId}
							onFavoriteToggle={handleFavoriteToggle}
							favoriteIds={favoriteIds}
							showFavoriteButton={showFavoriteButton}
							query={query}
							modifierKeyPressed={modifierKeyPressed}
						/>
						{/* Footer helper bar */}
						<div className="commandify-footer">
							<div className="commandify-footer-hints">
								<span className="commandify-footer-hint">
									<kbd>↑</kbd><kbd>↓</kbd> {__( 'Navigate', 'commandify' )}
								</span>
								<span className="commandify-footer-hint">
									<kbd>↵</kbd> {__( 'Select', 'commandify' )}
								</span>
								{( searchMode || submenuItems.length > 0 ) && (
									<span className="commandify-footer-hint">
										<kbd>←</kbd> {__( 'Back', 'commandify' )}
									</span>
								)}
								<span className="commandify-footer-hint">
									<kbd>Esc</kbd> {__( 'Close', 'commandify' )}
								</span>
							</div>
							<div className="commandify-footer-actions">
								<button
									className="commandify-footer-help"
									onClick={ () => setShowHelp( true ) }
									title={ __( 'Open help', 'commandify' ) }
								>
									<span className="dashicons dashicons-info"></span>
									{ __( 'Help', 'commandify' ) }
								</button>
								{! loading && ! searching && (
									<div className="commandify-footer-count">
										{( searchMode ? searchResults : results ).length} {__( 'commands', 'commandify' )}
									</div>
								)}
							</div>
						</div>
					</div>
				</div>
			)}
			<ConfirmDialog
				isOpen={confirmDialog !== null}
				onConfirm={handleConfirm}
				onCancel={handleCancelConfirm}
				title={confirmDialog?.title}
				message={confirmDialog?.message}
				confirmText={confirmDialog?.confirmText}
				cancelText={confirmDialog?.cancelText}
				destructive={confirmDialog?.destructive}
			/>
			<ToastContainer toasts={toasts} onClose={removeToast} />
			<HelpPanel isOpen={showHelp} onClose={ () => setShowHelp( false ) } />
		</>
	);
}

export default CommandPalette;

