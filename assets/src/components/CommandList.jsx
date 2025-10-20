import { __ } from '@wordpress/i18n';
import { useEffect, useRef } from '@wordpress/element';
import CommandItem from './CommandItem';

function CommandList({ commands, selectedIndex, onSelect, onHover, loading, isExecuting, executingCommandId }) {
    const containerRef = useRef(null);

    // Scroll selected item into view instantly
    useEffect(() => {
        if (containerRef.current && selectedIndex >= 0) {
            const container = containerRef.current;
            const selectedElement = container.children[selectedIndex];

            if (selectedElement) {
                const containerRect = container.getBoundingClientRect();
                const itemRect = selectedElement.getBoundingClientRect();

                // Check if item is above the visible area
                if (itemRect.top < containerRect.top) {
                    selectedElement.scrollIntoView({ behavior: 'instant', block: 'start' });
                }
                // Check if item is below the visible area
                else if (itemRect.bottom > containerRect.bottom) {
                    selectedElement.scrollIntoView({ behavior: 'instant', block: 'end' });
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
                />
            ))}
        </div>
    );
}

export default CommandList;

