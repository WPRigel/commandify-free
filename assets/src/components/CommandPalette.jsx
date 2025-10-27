import { useState, useEffect, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { applyFilters, doAction } from '@wordpress/hooks';
import SearchInput from './SearchInput';
import CommandList from './CommandList';
import ToastContainer from './Toast';
import ConfirmDialog from './ConfirmDialog';
import useCommands from '../hooks/useCommands';
import useSearch from '../hooks/useSearch';
import useToast from '../hooks/useToast';

function CommandPalette({ isOpen, onClose, preferences, setPreferences }) {
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [confirmDialog, setConfirmDialog] = useState(null);
    const [isExecuting, setIsExecuting] = useState(false);
    const [executingCommandId, setExecutingCommandId] = useState(null);
    const [searchMode, setSearchMode] = useState(null);
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [navigationStack, setNavigationStack] = useState([]);
    const [mouseHoverEnabled, setMouseHoverEnabled] = useState(true);
    const [proReady, setProReady] = useState(false);
    const [favoriteIds, setFavoriteIds] = useState([]);
    const [patternUpdate, setPatternUpdate] = useState(0);
    const [submenuItems, setSubmenuItems] = useState([]);
    const { commands, loading } = useCommands();

    useEffect(() => {
        const handleProLoaded = () => {
            setProReady(true);
            // Load favorite IDs when Pro loads
            loadFavoriteIds();
        };
        window.addEventListener('commandify-pro-loaded', handleProLoaded);

        // Also load on mount if Pro is already available
        if (window.commandifyPro && window.commandifyPro.features && window.commandifyPro.features.favorites) {
            loadFavoriteIds();
        }

        return () => window.removeEventListener('commandify-pro-loaded', handleProLoaded);
    }, []);

    useEffect(() => {
        const handlePatternUpdated = () => {
            // Force re-render when pattern data arrives
            setPatternUpdate(prev => prev + 1);
        };
        window.addEventListener('commandify-pattern-updated', handlePatternUpdated);

        return () => window.removeEventListener('commandify-pattern-updated', handlePatternUpdated);
    }, []);

    const loadFavoriteIds = async () => {
        if (!window.commandifyPro || !window.commandifyPro.features || !window.commandifyPro.features.favorites) {
            return;
        }

        try {
            const response = await fetch(commandifyData.apiUrl + '/default-view', {
                headers: {
                    'X-WP-Nonce': commandifyData.nonce
                }
            });
            const data = await response.json();
            if (data.favorites) {
                const ids = data.favorites.map(cmd => cmd.id);
                setFavoriteIds(ids);
            }
        } catch (err) {
            console.error('Failed to load favorites:', err);
        }
    };

    // Use preferences for debounce delay and results limit
    const debounceDelay = preferences?.debounce_delay || 150;
    const resultsPerPage = preferences?.results_per_page || 50;
    const hiddenCommands = preferences?.hidden_commands || [];

    // No debouncing for pre-loaded commands (instant filtering)
    const { results: filteredResults, searching, searchTime } = useSearch(query, commands, 0);

    // Filter out hidden commands
    let results = filteredResults
        .filter(cmd => !hiddenCommands.includes(cmd.id));

    const currentScreen = commandifyData.currentScreen || '';

    // Filter by screen context BEFORE smart-default-view runs
    // Post status filtering happens inside smart-default-view
    if (currentScreen) {
        results = results.filter(cmd => {
            // Keep global commands (no context)
            if (!cmd.context || cmd.context.length === 0) {
                return true;
            }

            // Keep navigation and search commands regardless
            if (cmd.type === 'navigation' || cmd.type === 'search') {
                return true;
            }

            // Check if current screen matches command's context
            return cmd.context.includes(currentScreen);
        });
    }

    // Limit results
    results = results.slice(0, resultsPerPage);

    // Apply filters (smart-default-view will handle post status filtering and grouping)
    results = applyFilters('commandify.commands', results, { query, searchMode, isOpen, proReady, currentScreen, patternUpdate });

    const { toasts, success, error, removeToast } = useToast();
    const overlayRef = useRef(null);

        useEffect(() => {
            if (isOpen) {
                setQuery('');
                setSelectedIndex(0);
                setSearchMode(null);
                setSearchResults([]);
                setNavigationStack([]);
                setSubmenuItems([]);
            }
        }, [isOpen]);

    useEffect(() => {
        setSelectedIndex(0);
    }, [query]);


    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isOpen) return;

            const currentResults = searchMode ? searchResults : results;
            const totalCount = currentResults.length;

            if (e.key === 'Escape') {
                e.preventDefault();
                if (searchMode) {
                    handleBackFromSearch();
                } else {
                    onClose();
                }
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setMouseHoverEnabled(false);
                setSelectedIndex(prev => {
                    const nextIndex = prev + 1;
                    // Loop to first item if at the end
                    return nextIndex >= totalCount ? 0 : nextIndex;
                });
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setMouseHoverEnabled(false);
                setSelectedIndex(prev => {
                    const prevIndex = prev - 1;
                    // Loop to last item if at the beginning
                    return prevIndex < 0 ? totalCount - 1 : prevIndex;
                });
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (currentResults && currentResults[selectedIndex]) {
                    handleExecute(currentResults[selectedIndex]);
                }
            } else if (e.key === 'Backspace' && query === '' && searchMode) {
                e.preventDefault();
                handleBackFromSearch();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, selectedIndex, results, searchResults, searchMode, query, onClose]);

    const handleExecute = (command) => {
        doAction('commandify.beforeExecute', command);

        if (command.type === 'navigation') {
            window.location.href = command.callback;
        } else if (command.type === 'search') {
            // Push current state to navigation stack
            setNavigationStack(prev => [...prev, {
                searchMode,
                searchResults,
                query,
                selectedIndex
            }]);
            setSearchMode(command);
            setQuery('');
            setSelectedIndex(0);
        } else if (command.type === 'submenu' && command.actions) {
            // Push current state to navigation stack
            setNavigationStack(prev => [...prev, {
                searchMode,
                searchResults,
                query,
                selectedIndex
            }]);
            setSearchMode({ ...command, isSubmenu: true });
            setSubmenuItems(command.actions);
            setSearchResults(command.actions);
            setQuery('');
            setSelectedIndex(0);
        } else if (command.type === 'setting') {
            if (command.actions && command.actions.length > 0) {
                // Setting commands with actions (select fields) work like submenu
                setNavigationStack(prev => [...prev, {
                    searchMode,
                    searchResults,
                    query,
                    selectedIndex
                }]);
                setSearchMode({ ...command, isSubmenu: true });
                setSubmenuItems(command.actions);
                setSearchResults(command.actions);
                setQuery('');
                setSelectedIndex(0);
            } else {
                // Setting commands without actions (toggle, text, etc) use custom handler
                if (window.commandifyExecuteSetting) {
                    window.commandifyExecuteSetting(command, {
                        setIsExecuting,
                        setExecutingCommandId,
                        success,
                        error,
                        onClose
                    });
                } else {
                    error(__('Settings handler not loaded', 'commandify'));
                }
            }
        } else if (command.type === 'toggle') {
            // Legacy toggle support (should not be used anymore)
            if (window.commandifyExecuteToggle) {
                window.commandifyExecuteToggle(command, {
                    setIsExecuting,
                    setExecutingCommandId,
                    success,
                    error,
                    onClose
                });
            } else {
                error(__('Toggle handler not loaded', 'commandify'));
            }
        } else if (command.type === 'action') {
            // Check if command needs confirmation
            if (command.confirm) {
                const confirmConfig = typeof command.confirm === 'object' ? command.confirm : {};
                setConfirmDialog({
                    title: confirmConfig.title || __('Confirm Action', 'commandify'),
                    message: confirmConfig.message || __('Are you sure you want to proceed?', 'commandify'),
                    confirmText: confirmConfig.confirm_text || __('Confirm', 'commandify'),
                    cancelText: confirmConfig.cancel_text || __('Cancel', 'commandify'),
                    destructive: confirmConfig.destructive || false,
                    command: command
                });
            } else {
                executeAction(command);
            }
        }
    };

    const handleConfirm = () => {
        if (confirmDialog && confirmDialog.command) {
            executeAction(confirmDialog.command);
        }
        setConfirmDialog(null);
    };

    const handleCancelConfirm = () => {
        setConfirmDialog(null);
    };

    const handleBackFromSearch = () => {
        if (navigationStack.length > 0) {
            // Pop the last state from navigation stack
            const previousState = navigationStack[navigationStack.length - 1];
            setNavigationStack(prev => prev.slice(0, -1));

            // Restore previous state
            setSearchMode(previousState.searchMode);
            setSearchResults(previousState.searchResults);
            setQuery(previousState.query);
            setSelectedIndex(previousState.selectedIndex);
        } else {
            // No previous state, go back to main command list
            setSearchMode(null);
            setQuery('');
            setSearchResults([]);
            setSelectedIndex(0);
        }
    };

    useEffect(() => {
        if (!searchMode || searchMode.isSubmenu) {
            return;
        }

        // Check if min_chars is required and query is too short
        const minChars = searchMode.min_chars || 0;
        if (query.length < minChars && minChars > 0) {
            setSearchResults([]);
            return;
        }

        // Use debouncing for API calls (search mode with backend queries)
        const searchTimeout = setTimeout(async () => {
            setSearchLoading(true);
            try {
                const response = await fetch(commandifyData.apiUrl + '/execute', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-WP-Nonce': commandifyData.nonce
                    },
                    body: JSON.stringify({
                        command_id: searchMode.id,
                        search_query: query
                    })
                });

                const result = await response.json();
                if (result.success && result.results) {
                    setSearchResults(result.results);
                }
            } catch (err) {
                console.error('Search error:', err);
            } finally {
                setSearchLoading(false);
            }
        }, query.length === 0 ? 0 : debounceDelay); // No delay for initial load, use preference delay for filtering

        return () => clearTimeout(searchTimeout);
    }, [query, searchMode, debounceDelay]);

    // Filter submenu items when query changes in submenu mode
    useEffect(() => {
        if (!searchMode || !searchMode.isSubmenu) {
            return;
        }

        if (!query || query.trim() === '') {
            // No query, show all submenu items
            setSearchResults(submenuItems);
            return;
        }

        // Filter submenu items based on query
        const searchQuery = query.toLowerCase().trim();
        const filtered = submenuItems.filter(item => {
            const title = (item.title || '').toLowerCase();
            const description = (item.description || '').toLowerCase();

            return title.includes(searchQuery) || description.includes(searchQuery);
        });

        setSearchResults(filtered);
    }, [query, searchMode, submenuItems]);

    const executeAction = async (command) => {
        // Check if this is a setting option action
        if (command.setting_id && command.value !== undefined) {
            // Use the custom setting handler
            if (window.commandifyExecuteSettingOption) {
                window.commandifyExecuteSettingOption(command.setting_id, command.value, {
                    setIsExecuting,
                    setExecutingCommandId,
                    success,
                    error,
                    onClose,
                    handleBack: handleBackFromSearch
                });
            } else {
                error(__('Settings handler not loaded', 'commandify'));
            }
            return;
        }

        setIsExecuting(true);
        setExecutingCommandId(command.id);

        try {
            // Get current post ID from URL or WordPress globals
            const urlParams = new URLSearchParams(window.location.search);
            const postId = urlParams.get('post') || (window.wp && window.wp.data && window.wp.data.select('core/editor')?.getCurrentPostId());

            const response = await fetch(commandifyData.apiUrl + '/execute', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': commandifyData.nonce
                },
                body: JSON.stringify({
                    command_id: command.id,
                    context: {},
                    post_id: postId || null
                })
            });

            const result = await response.json();

            if (result.success) {
                // Show toast message only if not silent
                if (!result.silent) {
                    success(result.message || __('Command executed successfully', 'commandify'));
                }

                // If the result contains a JavaScript action, execute it
                if (result.js_action) {
                    const actionParts = result.js_action.split(':');
                    const action = actionParts[0];
                    const target = actionParts.slice(1).join(':'); // Handle URLs with colons

                    if (action === 'click') {
                        const element = document.querySelector(target);
                        if (element) {
                            element.click();
                            onClose();
                            return;
                        }
                    } else if (action === 'doubleclick' || action === 'dblclick' ) {
                        // Support for double-click actions
                        const element = document.querySelector(target);
                        if (element) {
                            // Dispatch both 'click' and 'dblclick' events to ensure compatibility with different handlers
                            // Instead of simulating two clicks, dispatch a real dblclick event
                            const dblClickEvent = new MouseEvent('dblclick', { bubbles: true, cancelable: true });
                            element.dispatchEvent(dblClickEvent);
                            onClose();
                            return;
                        }
                    } else if (action === 'focus') {
                        const element = document.querySelector(target);
                        if (element) {
                            onClose();
                            setTimeout(() => {
                                element.focus();
                                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }, 100);
                            return;
                        }
                    } else if (action === 'open') {
                        window.open(target, '_blank');
                        onClose();
                        return;
                    }
                }

                // If the result contains a reload flag, reload the page
                if (result.reload) {
                    setTimeout(() => {
                        window.location.reload();
                    }, 1000); // Wait 1 second to show the toast message
                    return;
                }

                // If the result contains a redirect, navigate to it
                if (result.redirect) {
                    window.location.href = result.redirect;
                    return;
                }

                // If the result contains updated preferences, reload them
                if (result.data && command.id && command.id.startsWith('set-')) {
                    // Reload preferences from the server
                    try {
                        const prefResponse = await fetch(commandifyData.apiUrl + '/preferences', {
                            method: 'GET',
                            headers: {
                                'X-WP-Nonce': commandifyData.nonce
                            }
                        });
                        const prefResult = await prefResponse.json();
                        if (prefResult.success) {
                            setPreferences(prefResult.data);
                        }
                    } catch (error) {
                        console.error('Failed to reload preferences:', error);
                    }
                }

                // If the action returned updated_actions (e.g., after plugin install), show them
                if (result.updated_actions && result.updated_actions.length > 0) {
                    // Update the search results to show the new actions
                    setSearchResults(result.updated_actions);
                    setSelectedIndex(0);
                } else if (command.type === 'navigation') {
                    // For navigation commands, close the palette (they redirect)
                    onClose();
                } else if (command.has_dynamic_callback) {
                    // For dynamic callbacks (like activate/deactivate), go back to parent list
                    if (searchMode && searchMode.isSubmenu) {
                        // If we're in a submenu (plugin actions), go back to the parent list
                        // This will return us to the "Activate Plugins" list
                        handleBackFromSearch();
                    } else if (searchMode && !searchMode.isSubmenu) {
                        // If we're in a search mode, refresh the current list
                        setTimeout(async () => {
                            try {
                                const response = await fetch(commandifyData.apiUrl + '/execute', {
                                    method: 'POST',
                                    headers: {
                                        'Content-Type': 'application/json',
                                        'X-WP-Nonce': commandifyData.nonce
                                    },
                                    body: JSON.stringify({
                                        command_id: searchMode.id,
                                        search_query: query
                                    })
                                });

                                const result = await response.json();
                                if (result.success && result.results) {
                                    setSearchResults(result.results);
                                }
                            } catch (err) {
                                console.error('Search refresh error:', err);
                            }
                        }, 100);
                    }
                } else {
                    // For regular commands, close the palette
                    onClose();
                }
            } else {
                error(result.message || __('Command execution failed', 'commandify'));
            }
        } catch (err) {
            error(__('An error occurred while executing the command', 'commandify'));
        } finally {
            setIsExecuting(false);
            setExecutingCommandId(null);
        }
    };

    const handleOverlayClick = (e) => {
        if (e.target === overlayRef.current) {
            onClose();
        }
    };

    const handleHover = (index) => {
        if (mouseHoverEnabled) {
            setSelectedIndex(index);
        }
    };

    const handleMouseMove = () => {
        if (!mouseHoverEnabled) {
            setMouseHoverEnabled(true);
        }
    };

    const handleFavoriteToggle = async (commandId) => {
        if (!window.commandifyPro || !window.commandifyPro.features || !window.commandifyPro.features.favorites) {
            return;
        }

        try {
            const response = await fetch(commandifyData.apiUrl + '/favorites/' + commandId, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': commandifyData.nonce
                }
            });
            const data = await response.json();

            if (data.success) {
                // Update local state
                if (data.is_favorite) {
                    setFavoriteIds(prev => [...prev, commandId]);
                } else {
                    setFavoriteIds(prev => prev.filter(id => id !== commandId));
                }

                // Reload Pro data to update default view
                window.dispatchEvent(new CustomEvent('commandify-reload-pro'));
            }
        } catch (err) {
            console.error('Failed to toggle favorite:', err);
        }
    };

    const showFavoriteButton = !!(window.commandifyPro?.features?.favorites);

    return (
        <>
            {isOpen && (
                <div
                    className="commandify-overlay"
                    ref={overlayRef}
                    onClick={handleOverlayClick}
                >
                    <div className="commandify-palette" onMouseMove={handleMouseMove}>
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
                            placeholder={searchMode ? searchMode.placeholder : __('Type a command or search...', 'commandify')}
                            disabled={isExecuting}
                            searchTime={!searchMode ? searchTime : 0}
                        />
                        <CommandList
                            commands={searchMode ? searchResults : results}
                            selectedIndex={selectedIndex}
                            onSelect={handleExecute}
                            onHover={handleHover}
                            loading={searchMode ? searchLoading : (loading || searching)}
                            isExecuting={isExecuting}
                            executingCommandId={executingCommandId}
                            onFavoriteToggle={handleFavoriteToggle}
                            favoriteIds={favoriteIds}
                            showFavoriteButton={showFavoriteButton}
                        />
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
        </>
    );
}

export default CommandPalette;

