import { __ } from '@wordpress/i18n';
import { useEffect, useRef } from '@wordpress/element';
import CommandItem from './CommandItem';

function CommandList({ commands, selectedIndex, onSelect, onHover, loading, isExecuting, executingCommandId, onFavoriteToggle, favoriteIds, showFavoriteButton }) {
    const containerRef = useRef(null);

    const isGrouped = commands.length > 0 && commands[0].hasOwnProperty('group');

    useEffect(() => {
        if (containerRef.current && selectedIndex >= 0) {
            const container = containerRef.current;

            if (selectedIndex === 0) {
                container.scrollTop = 0;
                return;
            }

            const allCommandElements = container.querySelectorAll('.commandify-command');
            const selectedElement = allCommandElements[selectedIndex];

            if (selectedElement) {
                const containerRect = container.getBoundingClientRect();
                const itemRect = selectedElement.getBoundingClientRect();

                if (itemRect.top < containerRect.top) {
                    selectedElement.scrollIntoView({ behavior: 'instant', block: 'nearest' });
                }
                else if (itemRect.bottom > containerRect.bottom) {
                    selectedElement.scrollIntoView({ behavior: 'instant', block: 'nearest' });
                }
            }
        }
    }, [selectedIndex]);
    if (loading) {
        return (
            <div className="commandify-loading">
                <span className="dashicons dashicons-update spin"></span>
                <span>{__('Loading commands...', 'commandify')}</span>
            </div>
        );
    }

    if (commands.length === 0) {
        return (
            <div className="commandify-empty">
                <span className="dashicons dashicons-search"></span>
                <p>{__('No commands found', 'commandify')}</p>
            </div>
        );
    }

    if (isGrouped) {
        const groups = {};
        let flatIndex = 0;

        commands.forEach(command => {
            if (!groups[command.group]) {
                groups[command.group] = [];
            }
            groups[command.group].push({ ...command, flatIndex: flatIndex++ });
        });

        return (
            <div className="commandify-results" role="listbox" ref={containerRef}>
                {Object.entries(groups).map(([groupName, groupCommands]) => (
                    <div key={groupName} className="commandify-group">
                        <div className="commandify-group-header">
                            <span className="commandify-group-icon">{groupCommands[0].groupIcon || '📁'}</span>
                            <span className="commandify-group-title">{groupName}</span>
                        </div>
                        <div className="commandify-group-items">
                            {groupCommands.map((command) => (
                                <CommandItem
                                    key={command.id}
                                    command={command}
                                    isSelected={command.flatIndex === selectedIndex}
                                    onClick={() => !isExecuting && onSelect(command)}
                                    onMouseEnter={() => !isExecuting && onHover(command.flatIndex)}
                                    isExecuting={isExecuting && executingCommandId === command.id}
                                    disabled={isExecuting}
                                    onFavoriteToggle={onFavoriteToggle}
                                    isFavorite={favoriteIds && favoriteIds.includes(command.id)}
                                    showFavoriteButton={showFavoriteButton}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="commandify-results" role="listbox" ref={containerRef}>
            {commands.map((command, index) => (
                <CommandItem
                    key={command.id}
                    command={command}
                    isSelected={index === selectedIndex}
                    onClick={() => !isExecuting && onSelect(command)}
                    onMouseEnter={() => !isExecuting && onHover(index)}
                    isExecuting={isExecuting && executingCommandId === command.id}
                    disabled={isExecuting}
                    onFavoriteToggle={onFavoriteToggle}
                    isFavorite={favoriteIds && favoriteIds.includes(command.id)}
                    showFavoriteButton={showFavoriteButton}
                />
            ))}
        </div>
    );
}

export default CommandList;

