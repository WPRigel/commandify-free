import { useState, useEffect } from '@wordpress/element';

function CommandItem({ command, isSelected, onClick, onMouseEnter, isExecuting, disabled, onFavoriteToggle, isFavorite, showFavoriteButton }) {
    const isCommandDisabled = command.disabled || disabled;
    const className = `commandify-command ${isSelected ? 'is-selected' : ''} ${isCommandDisabled ? 'is-disabled' : ''} ${isExecuting ? 'is-executing' : ''}`;

    // Check if icon is a URL or dashicon class
    const isImageIcon = command.icon && (command.icon.startsWith('http://') || command.icon.startsWith('https://'));

    const handleFavoriteClick = (e) => {
        e.stopPropagation(); // Prevent command execution
        if (onFavoriteToggle) {
            onFavoriteToggle(command.id);
        }
    };

    return (
        <div
            className={className}
            onClick={isCommandDisabled ? undefined : onClick}
            onMouseEnter={isCommandDisabled ? undefined : onMouseEnter}
            role="option"
            aria-selected={isSelected}
        >
            <div className="commandify-command-icon">
                {isExecuting ? (
                    <span className="dashicons dashicons-update spin"></span>
                ) : isImageIcon ? (
                    <img src={command.icon} alt="" className="commandify-command-icon-img" />
                ) : (
                    <span className={`dashicons ${command.icon}`}></span>
                )}
            </div>
            <div className="commandify-command-content">
                <div className="commandify-command-title">{command.title}</div>
                {command.description && (
                    <div className="commandify-command-description">{command.description}</div>
                )}
            </div>
            {command.category && (
                <div className="commandify-command-badge">{command.category}</div>
            )}
            {showFavoriteButton && (
                <button
                    className={`commandify-favorite-btn ${isFavorite ? 'is-favorite' : ''}`}
                    onClick={handleFavoriteClick}
                    aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                >
                    {isFavorite ? '★' : '☆'}
                </button>
            )}
        </div>
    );
}

export default CommandItem;
