import { useState, useEffect } from '@wordpress/element';

/**
 * Sanitize HTML to prevent XSS attacks
 * Allows safe HTML tags and attributes
 */
function sanitizeHtml(html) {
    if (!html) return '';

    const div = document.createElement('div');
    div.innerHTML = html;

    // Remove script tags and event handlers
    const scripts = div.querySelectorAll('script');
    scripts.forEach(script => script.remove());

    // Remove on* event attributes
    const allElements = div.querySelectorAll('*');
    allElements.forEach(el => {
        Array.from(el.attributes).forEach(attr => {
            if (attr.name.startsWith('on')) {
                el.removeAttribute(attr.name);
            }
        });
    });

    return div.innerHTML;
}

function CommandItem({ command, isSelected, onClick, onMouseEnter, isExecuting, disabled, onFavoriteToggle, isFavorite, showFavoriteButton }) {
    const isCommandDisabled = command.disabled || disabled;
    const className = `commandify-command ${isSelected ? 'is-selected' : ''} ${isCommandDisabled ? 'is-disabled' : ''} ${isExecuting ? 'is-executing' : ''}`;

    // Check if icon is a URL or dashicon class
    const isImageIcon = command.icon && (command.icon.startsWith('http://') || command.icon.startsWith('https://'));

    // Check if this is a rich preview command with metadata
    const hasMetadata = command.metadata && typeof command.metadata === 'object';
    const isUserPreview = hasMetadata && command.metadata.type === 'user';
    const isPostPreview = hasMetadata && command.metadata.type === 'post';
    const hasCustomHtml = hasMetadata && command.metadata.html;

    // Check if this is a toggle command
    const isToggle = command.type === 'toggle';
    const toggleState = command.toggle_state;
    const stateLabel = command.state_label || (toggleState ? 'ON' : 'OFF');

    const handleFavoriteClick = (e) => {
        e.stopPropagation(); // Prevent command execution
        if (onFavoriteToggle) {
            onFavoriteToggle(command.id);
        }
    };

    return (
        <div
            className={`${className} ${hasMetadata ? 'has-preview' : ''}`}
            onClick={isCommandDisabled ? undefined : onClick}
            onMouseEnter={isCommandDisabled ? undefined : onMouseEnter}
            role="option"
            aria-selected={isSelected}
        >
            <div className="commandify-command-icon">
                {isExecuting ? (
                    <span className="dashicons dashicons-update spin"></span>
                ) : isUserPreview && command.metadata.avatar ? (
                    <img src={command.metadata.avatar} alt="" className="commandify-command-avatar" />
                ) : isImageIcon ? (
                    <img src={command.icon} alt="" className="commandify-command-icon-img" />
                ) : (
                    <span className={`dashicons ${command.icon}`}></span>
                )}
            </div>
            <div className="commandify-command-content">
                {hasCustomHtml ? (
                    <div
                        className={`commandify-preview-custom ${command.metadata.css_class || ''}`}
                        dangerouslySetInnerHTML={{ __html: sanitizeHtml(command.metadata.html) }}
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
                                {command.metadata.categories.map((cat, index) => (
                                    <span key={index} className="commandify-preview-tag">{cat}</span>
                                ))}
                            </div>
                        )}
                        {command.metadata.tags && command.metadata.tags.length > 0 && (
                            <div className="commandify-preview-taxonomy">
                                <span className="commandify-preview-taxonomy-label">Tags:</span>
                                {command.metadata.tags.map((tag, index) => (
                                    <span key={index} className="commandify-preview-tag">{tag}</span>
                                ))}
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
                                <span className={`commandify-toggle-indicator ${toggleState ? 'is-on' : 'is-off'}`}>
                                    {toggleState ? '🟢' : '🔘'} {stateLabel}
                                </span>
                            )}
                        </div>
                        {command.description && (
                            <div className="commandify-command-description">{command.description}</div>
                        )}
                    </>
                )}
            </div>
            {command.category && !isToggle && (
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
