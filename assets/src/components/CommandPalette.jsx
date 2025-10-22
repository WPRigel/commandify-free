import { useState, useEffect, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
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
    const [smartViewTotalCount, setSmartViewTotalCount] = useState(0);
    const [smartViewCommands, setSmartViewCommands] = useState([]);
    const { commands, loading } = useCommands();

    // Use preferences for debounce delay and results limit
    const debounceDelay = preferences?.debounce_delay || 150;
    const resultsPerPage = preferences?.results_per_page || 50;
    const hiddenCommands = preferences?.hidden_commands || [];

    // No debouncing for pre-loaded commands (instant filtering)
    const { results: filteredResults, searching, searchTime } = useSearch(query, commands, 0);

    // Filter out hidden commands and limit results
    const results = filteredResults
        .filter(cmd => !hiddenCommands.includes(cmd.id))
        .slice(0, resultsPerPage);

    const { toasts, success, error, removeToast } = useToast();
    const overlayRef = useRef(null);

        useEffect(() => {
            if (isOpen) {
                setQuery('');
                setSelectedIndex(0);
                setSearchMode(null);
                setSearchResults([]);
                setNavigationStack([]);
            }
        }, [isOpen]);

    useEffect(() => {
        setSelectedIndex(0);
    }, [query]);

    // Track command execution for Pro features
    const trackCommandExecution = async (commandId) => {
        try {
            await fetch(commandifyData.apiUrl + '/track-command', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': commandifyData.nonce
                },
                body: JSON.stringify({
                    command_id: commandId
                })
            });
        } catch (err) {
            // Silently fail - tracking is not critical
        }
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isOpen) return;

            // Determine the total count based on current view
            let totalCount;
            let currentResults;

            // If showing smart default view (empty query and Pro active)
            if (!searchMode && query === '' && window.CommandifyProSmartView) {
                totalCount = smartViewTotalCount;
                currentResults = smartViewCommands; // Use smart view commands
            } else {
                currentResults = searchMode ? searchResults : results;
                totalCount = currentResults.length;
            }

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
    }, [isOpen, selectedIndex, results, searchResults, searchMode, query, onClose, smartViewTotalCount, smartViewCommands]);

    const handleExecute = (command) => {
        // Track command execution for Pro features (recent commands)
        if (window.commandifyPro && window.commandifyPro.enabled) {
            trackCommandExecution(command.id);
        }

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
            setSearchResults(command.actions);
            setQuery('');
            setSelectedIndex(0);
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

    const executeAction = async (command) => {
        setIsExecuting(true);
        setExecutingCommandId(command.id);

        try {
            const response = await fetch(commandifyData.apiUrl + '/execute', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': commandifyData.nonce
                },
                body: JSON.stringify({
                    command_id: command.id,
                    context: {}
                })
            });

            const result = await response.json();

            if (result.success) {
                success(result.message || __('Command executed successfully', 'commandify'));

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
                        {/* Show Smart Default View when query is empty and Pro is active */}
                        {!searchMode && query === '' && window.CommandifyProSmartView && (
                            window.wp.element.createElement(window.CommandifyProSmartView, {
                                query: query,
                                onSelect: handleExecute,
                                isOpen: isOpen,
                                selectedIndex: selectedIndex,
                                onHover: handleHover,
                                onTotalCountChange: setSmartViewTotalCount,
                                onCommandsChange: setSmartViewCommands
                            })
                        )}
                        {/* Show regular command list when searching or Pro is not active */}
                        {(searchMode || query !== '' || !window.CommandifyProSmartView) && (
                            <CommandList
                                commands={searchMode ? searchResults : results}
                                selectedIndex={selectedIndex}
                                onSelect={handleExecute}
                                onHover={handleHover}
                                loading={searchMode ? searchLoading : (loading || searching)}
                                isExecuting={isExecuting}
                                executingCommandId={executingCommandId}
                            />
                        )}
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

