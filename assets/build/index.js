/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./assets/src/App.jsx":
/*!****************************!*\
  !*** ./assets/src/App.jsx ***!
  \****************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react-dom */ "react-dom");
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(react_dom__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _components_CommandPalette__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./components/CommandPalette */ "./assets/src/components/CommandPalette.jsx");
/* harmony import */ var _components_ErrorBoundary__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./components/ErrorBoundary */ "./assets/src/components/ErrorBoundary.jsx");
/* harmony import */ var _hooks_useKeyboard__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./hooks/useKeyboard */ "./assets/src/hooks/useKeyboard.js");
/* harmony import */ var _hooks_useCommands__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./hooks/useCommands */ "./assets/src/hooks/useCommands.js");







function App() {
  const [isOpen, setIsOpen] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [preferences, setPreferences] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(window.commandifyData?.preferences || {});
  const [proBundleLoaded, setProBundleLoaded] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(window.commandifyProBundleLoaded || false);
  const [proDataReady, setProDataReady] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(window.commandifyProDataReady || false);
  const {
    commands,
    loading: commandsLoading,
    isReady: commandsReady
  } = (0,_hooks_useCommands__WEBPACK_IMPORTED_MODULE_6__["default"])();

  // Listen for Pro bundle and data becoming ready
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const handleProLoaded = () => {
      setProBundleLoaded(window.commandifyProBundleLoaded || false);
      setProDataReady(window.commandifyProDataReady || false);
    };
    window.addEventListener('commandify-pro-loaded', handleProLoaded);
    return () => window.removeEventListener('commandify-pro-loaded', handleProLoaded);
  }, []);

  // Get keyboard shortcut from preferences
  const keyboardShortcut = preferences.keyboard_shortcut || 'mod+k';
  (0,_hooks_useKeyboard__WEBPACK_IMPORTED_MODULE_5__["default"])({
    [keyboardShortcut]: e => {
      e.preventDefault();
      // Always allow opening - will show loading state if data not ready
      setIsOpen(prev => !prev);
    }
  }, true);
  const handleErrorReset = () => {
    setIsOpen(false);
    // Small delay before reopening to ensure clean reset
    setTimeout(() => setIsOpen(true), 100);
  };
  return (0,react_dom__WEBPACK_IMPORTED_MODULE_2__.createPortal)((0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_components_ErrorBoundary__WEBPACK_IMPORTED_MODULE_4__["default"], {
    onReset: handleErrorReset
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_components_CommandPalette__WEBPACK_IMPORTED_MODULE_3__["default"], {
    isOpen: isOpen,
    onClose: () => setIsOpen(false),
    preferences: preferences,
    setPreferences: setPreferences,
    proBundleLoaded: proBundleLoaded,
    proDataReady: proDataReady
  })), document.body);
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (App);

/***/ }),

/***/ "./assets/src/components/CommandItem.jsx":
/*!***********************************************!*\
  !*** ./assets/src/components/CommandItem.jsx ***!
  \***********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _utils_htmlSanitizer__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../utils/htmlSanitizer */ "./assets/src/utils/htmlSanitizer.js");

// CommandItem component - optimized with React.memo




// Helper function to get dashicon class for command type
const getTypeBadgeIcon = type => {
  const icons = {
    navigation: 'dashicons-admin-links',
    action: 'dashicons-admin-generic',
    search: 'dashicons-search',
    submenu: 'dashicons-ellipsis',
    setting: 'dashicons-admin-tools',
    pattern: 'dashicons-admin-customizer'
  };
  return icons[type] || 'dashicons-admin-generic';
};
function CommandItem({
  command,
  isSelected,
  onClick,
  onMouseEnter,
  isExecuting,
  disabled,
  onFavoriteToggle,
  isFavorite,
  showFavoriteButton,
  commandIndex,
  commandFlatIndex,
  modifierKeyPressed
}) {
  const isCommandDisabled = command.disabled || disabled;
  const className = `commandify-command ${isSelected ? 'is-selected' : ''} ${isCommandDisabled ? 'is-disabled' : ''} ${isExecuting ? 'is-executing' : ''}`;

  // Get the index to use (flatIndex for grouped, regular index for non-grouped)
  const indexToUse = typeof commandFlatIndex !== 'undefined' ? commandFlatIndex : commandIndex;

  // Check if icon is a URL, data URI, or dashicon class
  const isImageIcon = command.icon && (command.icon.startsWith('http://') || command.icon.startsWith('https://') || command.icon.startsWith('//') || command.icon.startsWith('data:'));

  // Check if icon is a Gravatar/avatar URL (should not have filter applied)
  const isAvatarIcon = isImageIcon && (command.icon.includes('gravatar.com') || command.icon.includes('/avatar/') || command.category === 'users');

  // Check if icon is a font icon (Elementor eicons, Font Awesome, etc.)
  // These icon fonts are already loaded by their respective plugins
  const isFontIcon = command.icon && (command.icon.startsWith('eicon-') ||
  // Elementor icons
  command.icon.startsWith('fa-') ||
  // Font Awesome
  command.icon.startsWith('fas-') ||
  // Font Awesome Solid
  command.icon.startsWith('far-') ||
  // Font Awesome Regular
  command.icon.startsWith('fab-') ||
  // Font Awesome Brands
  command.icon.startsWith('ti-') // Themify Icons
  );

  // Check if this is a rich preview command with metadata
  const hasMetadata = command.metadata && typeof command.metadata === 'object';
  const isUserPreview = hasMetadata && command.metadata.type === 'user';
  const isPostPreview = hasMetadata && command.metadata.type === 'post';
  const hasCustomHtml = hasMetadata && command.metadata.html;

  // Check if this is a toggle command
  const isToggle = command.type === 'toggle';
  const toggleState = command.toggle_state;
  const stateLabel = command.state_label || (toggleState ? 'ON' : 'OFF');

  // Show new tab indicator if modifier key is pressed and this is a navigation command
  const showNewTabIndicator = modifierKeyPressed && command.type === 'navigation';
  const handleFavoriteClick = e => {
    e.stopPropagation(); // Prevent command execution
    if (onFavoriteToggle) {
      onFavoriteToggle(command.id);
    }
  };

  // Create stable event handlers
  const handleClick = e => {
    if (!isCommandDisabled) {
      onClick(command, e);
    }
  };
  const handleMouseEnter = () => {
    if (!isCommandDisabled) {
      onMouseEnter(indexToUse);
    }
  };
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: `${className} ${hasMetadata ? 'has-preview' : ''}`,
    onClick: handleClick,
    onMouseEnter: handleMouseEnter,
    role: "option",
    "aria-selected": isSelected
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-command-icon"
  }, isUserPreview && command.metadata.avatar ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("img", {
    src: command.metadata.avatar,
    alt: "",
    className: "commandify-command-avatar"
  }) : isAvatarIcon ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("img", {
    src: command.icon,
    alt: "",
    className: "commandify-command-avatar"
  }) : isImageIcon ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("img", {
    src: command.icon,
    alt: "",
    className: "commandify-command-icon-img"
  }) : isFontIcon ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("i", {
    className: command.icon
  }) : (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: `dashicons ${command.icon}`
  })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-command-content"
  }, hasCustomHtml ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: `commandify-preview-custom ${command.metadata.css_class || ''}`,
    dangerouslySetInnerHTML: {
      __html: (0,_utils_htmlSanitizer__WEBPACK_IMPORTED_MODULE_2__.sanitizeHtml)(command.metadata.html)
    }
  }) : isPostPreview ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-preview-post"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-preview-header"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-preview-title"
  }, command.metadata.title), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-preview-id"
  }, "ID: ", command.metadata.post_id)), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-preview-meta"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-preview-meta-item"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-admin-post"
  }), command.metadata.post_type), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-preview-meta-item"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-calendar"
  }), command.metadata.date), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-preview-meta-item"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-admin-users"
  }), command.metadata.author), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-preview-meta-item"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-flag"
  }), command.metadata.status)), command.metadata.categories && command.metadata.categories.length > 0 && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-preview-taxonomy"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-preview-taxonomy-label"
  }, "Categories:"), command.metadata.categories.map((cat, index) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    key: index,
    className: "commandify-preview-tag"
  }, cat))), command.metadata.tags && command.metadata.tags.length > 0 && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-preview-taxonomy"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-preview-taxonomy-label"
  }, "Tags:"), command.metadata.tags.map((tag, index) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    key: index,
    className: "commandify-preview-tag"
  }, tag))), command.metadata.excerpt && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-preview-excerpt"
  }, command.metadata.excerpt)) : isUserPreview ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-preview-user"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-preview-header"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-preview-title"
  }, command.metadata.display_name), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-preview-id"
  }, "ID: ", command.metadata.user_id)), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-preview-user-email"
  }, command.metadata.email), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-preview-meta"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-preview-meta-item"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-admin-users"
  }), command.metadata.role), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-preview-meta-item"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-calendar"
  }), "Registered ", command.metadata.registered), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-preview-meta-item"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-admin-post"
  }), command.metadata.post_count, " posts"))) : (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-command-title"
  }, command.title, isToggle && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: `commandify-toggle-indicator ${toggleState ? 'is-on' : 'is-off'}`
  }, toggleState ? '🟢' : '🔘', " ", stateLabel), showNewTabIndicator && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-new-tab-indicator",
    title: "Will open in new tab"
  }, "\u2197")), command.description && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-command-description"
  }, command.description))), !isToggle && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("kbd", {
    className: "commandify-enter-indicator",
    "aria-label": "Press Enter to select"
  }, "\u21B5"), showFavoriteButton && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    className: `commandify-favorite-btn ${isFavorite ? 'is-favorite' : ''}`,
    onClick: handleFavoriteClick,
    "aria-label": isFavorite ? 'Remove from favorites' : 'Add to favorites',
    title: isFavorite ? 'Remove from favorites' : 'Add to favorites'
  }, isFavorite ? '★' : '☆'), !isToggle && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: `commandify-command-badge commandify-badge-${command.type || 'action'}`
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: `dashicons ${getTypeBadgeIcon(command.type)}`
  })));
}

// Wrap in React.memo to prevent unnecessary re-renders
// Custom comparison function to handle complex command objects
const arePropsEqual = (prevProps, nextProps) => {
  // Quick checks for primitive props
  if (prevProps.isSelected !== nextProps.isSelected || prevProps.isExecuting !== nextProps.isExecuting || prevProps.disabled !== nextProps.disabled || prevProps.isFavorite !== nextProps.isFavorite || prevProps.showFavoriteButton !== nextProps.showFavoriteButton || prevProps.commandIndex !== nextProps.commandIndex || prevProps.commandFlatIndex !== nextProps.commandFlatIndex || prevProps.modifierKeyPressed !== nextProps.modifierKeyPressed) {
    return false;
  }

  // IMPORTANT: Always check toggle state even if command reference is the same
  // because useCommands.js mutates the command object in place for toggle updates
  if (prevProps.command.toggle_state !== nextProps.command.toggle_state || prevProps.command.state_label !== nextProps.command.state_label) {
    return false;
  }

  // Check if setting current_value changed (for setting commands)
  if (prevProps.command.setting?.current_value !== nextProps.command.setting?.current_value) {
    return false;
  }

  // Check if command object changed (compare by reference first, then id)
  if (prevProps.command !== nextProps.command) {
    if (prevProps.command.id !== nextProps.command.id) {
      return false;
    }
    // If same ID, check if relevant properties changed
    if (prevProps.command.title !== nextProps.command.title || prevProps.command.description !== nextProps.command.description || prevProps.command.icon !== nextProps.command.icon) {
      return false;
    }
  }

  // Props are equal - skip re-render
  return true;
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ((0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.memo)(CommandItem, arePropsEqual));

/***/ }),

/***/ "./assets/src/components/CommandList.jsx":
/*!***********************************************!*\
  !*** ./assets/src/components/CommandList.jsx ***!
  \***********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _CommandItem__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./CommandItem */ "./assets/src/components/CommandItem.jsx");
/* harmony import */ var _SkeletonLoader__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./SkeletonLoader */ "./assets/src/components/SkeletonLoader.jsx");





function CommandList({
  commands,
  selectedIndex,
  onSelect,
  onHover,
  loading,
  isExecuting,
  executingCommandId,
  onFavoriteToggle,
  favoriteIds,
  showFavoriteButton,
  query,
  modifierKeyPressed
}) {
  const containerRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_2__.useRef)(null);

  // Memoize isGrouped check to avoid recalculation
  const isGrouped = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_2__.useMemo)(() => {
    return commands.length > 0 && commands[0].hasOwnProperty('group');
  }, [commands]);

  // Memoize grouped commands to avoid recalculating on every render
  // Must be before early returns to follow Rules of Hooks
  const groupedCommands = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_2__.useMemo)(() => {
    if (!isGrouped) {
      return null;
    }
    const groups = {};
    let flatIndex = 0;
    commands.forEach(command => {
      if (!groups[command.group]) {
        groups[command.group] = [];
      }
      groups[command.group].push({
        ...command,
        flatIndex: flatIndex++
      });
    });
    return groups;
  }, [commands, isGrouped]);

  // Stable callbacks to prevent unnecessary re-renders of CommandItem
  // Must be before early returns to follow Rules of Hooks
  const handleCommandClick = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_2__.useCallback)((command, event) => {
    if (!isExecuting) {
      onSelect(command, event);
    }
  }, [isExecuting, onSelect]);
  const handleCommandHover = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_2__.useCallback)(index => {
    if (!isExecuting) {
      onHover(index);
    }
  }, [isExecuting, onHover]);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_2__.useEffect)(() => {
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
          selectedElement.scrollIntoView({
            behavior: 'instant',
            block: 'nearest'
          });
        } else if (itemRect.bottom > containerRect.bottom) {
          selectedElement.scrollIntoView({
            behavior: 'instant',
            block: 'nearest'
          });
        }
      }
    }
  }, [selectedIndex]);

  // Early returns AFTER all hooks
  if (loading) {
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_SkeletonLoader__WEBPACK_IMPORTED_MODULE_4__["default"], {
      count: 8
    });
  }
  if (commands.length === 0) {
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "commandify-empty"
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
      className: "dashicons dashicons-search"
    }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
      className: "commandify-empty-title"
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('No commands found', 'commandify')), query && query.length > 0 && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "commandify-empty-suggestions"
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
      className: "commandify-empty-suggestions-title"
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Suggestions:', 'commandify')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("ul", {
      className: "commandify-empty-suggestions-list"
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("li", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Try using fewer characters', 'commandify')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("li", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Search for "posts", "pages", or "media"', 'commandify')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("li", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Type "install" to add plugins', 'commandify')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("li", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Type "activate" to enable plugins', 'commandify')))), !query && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
      className: "commandify-empty-hint"
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Start typing to search commands', 'commandify')));
  }
  if (isGrouped && groupedCommands) {
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "commandify-results",
      role: "listbox",
      ref: containerRef
    }, Object.entries(groupedCommands).map(([groupName, groupCommands]) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      key: groupName,
      className: "commandify-group"
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "commandify-group-header"
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
      className: "commandify-group-icon"
    }, groupCommands[0].groupIcon || '📁'), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
      className: "commandify-group-title"
    }, groupName)), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "commandify-group-items"
    }, groupCommands.map(command => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_CommandItem__WEBPACK_IMPORTED_MODULE_3__["default"], {
      key: command.id,
      command: command,
      isSelected: command.flatIndex === selectedIndex,
      onClick: handleCommandClick,
      onMouseEnter: handleCommandHover,
      commandFlatIndex: command.flatIndex,
      isExecuting: isExecuting && executingCommandId === command.id,
      disabled: isExecuting,
      onFavoriteToggle: onFavoriteToggle,
      isFavorite: favoriteIds && favoriteIds.includes(command.id),
      showFavoriteButton: showFavoriteButton,
      modifierKeyPressed: modifierKeyPressed
    }))))));
  }
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-results",
    role: "listbox",
    ref: containerRef
  }, commands.map((command, index) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_CommandItem__WEBPACK_IMPORTED_MODULE_3__["default"], {
    key: command.id,
    command: command,
    isSelected: index === selectedIndex,
    onClick: handleCommandClick,
    onMouseEnter: handleCommandHover,
    commandIndex: index,
    isExecuting: isExecuting && executingCommandId === command.id,
    disabled: isExecuting,
    onFavoriteToggle: onFavoriteToggle,
    isFavorite: favoriteIds && favoriteIds.includes(command.id),
    showFavoriteButton: showFavoriteButton,
    modifierKeyPressed: modifierKeyPressed
  })));
}

// Wrap in React.memo to prevent unnecessary re-renders when props haven't changed
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ((0,_wordpress_element__WEBPACK_IMPORTED_MODULE_2__.memo)(CommandList));

/***/ }),

/***/ "./assets/src/components/CommandPalette.jsx":
/*!**************************************************!*\
  !*** ./assets/src/components/CommandPalette.jsx ***!
  \**************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _wordpress_hooks__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/hooks */ "@wordpress/hooks");
/* harmony import */ var _wordpress_hooks__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_wordpress_hooks__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _SearchInput__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./SearchInput */ "./assets/src/components/SearchInput.jsx");
/* harmony import */ var _CommandList__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./CommandList */ "./assets/src/components/CommandList.jsx");
/* harmony import */ var _Toast__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./Toast */ "./assets/src/components/Toast.jsx");
/* harmony import */ var _ConfirmDialog__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./ConfirmDialog */ "./assets/src/components/ConfirmDialog.jsx");
/* harmony import */ var _FormModal__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./FormModal */ "./assets/src/components/FormModal.jsx");
/* harmony import */ var _HelpPanel__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ./HelpPanel */ "./assets/src/components/HelpPanel.jsx");
/* harmony import */ var _hooks_useCommands__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../hooks/useCommands */ "./assets/src/hooks/useCommands.js");
/* harmony import */ var _hooks_useSearch__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ../hooks/useSearch */ "./assets/src/hooks/useSearch.js");
/* harmony import */ var _hooks_useToast__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ../hooks/useToast */ "./assets/src/hooks/useToast.js");













function CommandPalette({
  isOpen,
  onClose,
  preferences,
  setPreferences,
  proBundleLoaded,
  proDataReady
}) {
  const [query, setQuery] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [selectedIndex, setSelectedIndex] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(0);
  const [confirmDialog, setConfirmDialog] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [isExecuting, setIsExecuting] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [executingCommandId, setExecutingCommandId] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [progressComplete, setProgressComplete] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [showProgressBar, setShowProgressBar] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [searchMode, setSearchMode] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [searchResults, setSearchResults] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)([]);
  const [searchLoading, setSearchLoading] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [navigationStack, setNavigationStack] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)([]);
  const [mouseHoverEnabled, setMouseHoverEnabled] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(true);
  const [proReady, setProReady] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [favoriteIds, setFavoriteIds] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)([]);
  const [patternUpdate, setPatternUpdate] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(0);
  const [submenuItems, setSubmenuItems] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)([]);
  const [formModal, setFormModal] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [updatedFieldValues, setUpdatedFieldValues] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)({});
  const [showHelp, setShowHelp] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [modifierKeyPressed, setModifierKeyPressed] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const {
    commands,
    loading
  } = (0,_hooks_useCommands__WEBPACK_IMPORTED_MODULE_10__["default"])();
  const progressTimerRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);
  const loadFavoriteIds = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(async () => {
    if (!window.commandifyPro || !window.commandifyPro.features || !window.commandifyPro.features.favorites) {
      return;
    }
    try {
      const response = await fetch(commandifyData.apiUrl + '/default-view', {
        headers: {
          'X-WP-Nonce': commandifyData.nonce
        }
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.favorites) {
        const ids = data.favorites.map(cmd => cmd.id);
        setFavoriteIds(ids);
      }
    } catch (err) {
      // Silent fail - favorites are optional
      if (window.commandifyData?.debug) {
        // eslint-disable-next-line no-console
        console.error('[Commandify] Failed to load favorites:', err);
      }
    }
  }, []);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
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
    return () => {
      window.removeEventListener('commandify-pro-loaded', handleProLoaded);
      if (progressTimerRef.current) {
        clearTimeout(progressTimerRef.current);
        progressTimerRef.current = null;
      }
    };
  }, [loadFavoriteIds]);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const handlePatternUpdated = () => {
      // Force re-render when pattern data arrives
      setPatternUpdate(prev => prev + 1);
    };
    window.addEventListener('commandify-pattern-updated', handlePatternUpdated);
    return () => window.removeEventListener('commandify-pattern-updated', handlePatternUpdated);
  }, []);

  // Use preferences for debounce delay and results limit
  const debounceDelay = preferences?.debounce_delay || 150;
  const resultsPerPage = preferences?.results_per_page || 50;
  const hiddenCommands = preferences?.hidden_commands || [];

  // No debouncing for pre-loaded commands (instant filtering)
  const {
    results: filteredResults,
    searching,
    searchTime
  } = (0,_hooks_useSearch__WEBPACK_IMPORTED_MODULE_11__["default"])(query, commands, 0);
  const currentScreen = commandifyData.currentScreen || '';

  // Memoize filtered results to avoid recalculating on every render
  const results = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => {
    // Filter out hidden commands
    let filtered = filteredResults.filter(cmd => !hiddenCommands.includes(cmd.id));

    // Filter by screen context BEFORE smart-default-view runs
    // Post status filtering happens inside smart-default-view
    if (currentScreen) {
      const contextual = [];
      const nonContextual = [];
      filtered.forEach(cmd => {
        // Keep global commands (no context)
        if (!cmd.context || cmd.context.length === 0) {
          nonContextual.push(cmd);
          return;
        }

        // Keep navigation and search commands regardless
        if (cmd.type === 'navigation' || cmd.type === 'search') {
          if (cmd.context.includes(currentScreen)) {
            contextual.push(cmd);
          } else {
            nonContextual.push(cmd);
          }
          return;
        }

        // Check if current screen matches command's context
        if (cmd.context.includes(currentScreen)) {
          contextual.push(cmd);
        } else {
          // Context mismatch commands are removed entirely
        }
      });
      filtered = [...contextual, ...nonContextual];
    }

    // Apply filters (smart-default-view will handle post status filtering and grouping)
    const filteredCommands = (0,_wordpress_hooks__WEBPACK_IMPORTED_MODULE_3__.applyFilters)('commandify.commands', filtered, {
      query,
      searchMode,
      isOpen,
      proReady,
      currentScreen,
      patternUpdate
    });

    // Ensure result is always an array
    let finalCommands = Array.isArray(filteredCommands) ? filteredCommands : filtered;

    // Limit results AFTER filters to ensure user preference is respected
    finalCommands = finalCommands.slice(0, resultsPerPage);
    return finalCommands;
  }, [filteredResults, hiddenCommands, currentScreen, resultsPerPage, query, searchMode, isOpen, proReady, patternUpdate, proDataReady]);

  // When Pro is available but not yet ready, and we're on the initial default view,
  // keep showing a loading state instead of flashing the ungrouped free list.
  // Check BOTH bundle loaded (filters registered) AND data ready (API loaded)
  const isInitialProLoading = typeof window !== 'undefined' && !!window.commandifyPro && (!proBundleLoaded || !proDataReady) && isOpen && !searchMode && !query;
  const {
    toasts,
    success,
    error,
    removeToast
  } = (0,_hooks_useToast__WEBPACK_IMPORTED_MODULE_12__["default"])();
  const overlayRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);

  // Batch state resets when palette opens to reduce re-renders
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (isOpen) {
      // React 18 batches these automatically, but we can also use startTransition for lower priority updates
      // Using flushSync would force synchronous updates - not needed here
      setQuery('');
      setSelectedIndex(0);
      setSearchMode(null);
      setSearchResults([]);
      setNavigationStack([]);
      setSubmenuItems([]);
    }
  }, [isOpen]);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    setSelectedIndex(0);
  }, [query]);

  // NOTE: The blocks below handle search-mode API calls and submenu filtering.
  // Similar logic existed twice; duplicate effects were removed to avoid double requests.

  const handleConfirm = () => {
    if (confirmDialog && confirmDialog.command) {
      executeAction(confirmDialog.command);
    }
    setConfirmDialog(null);
  };
  const handleCancelConfirm = () => {
    setConfirmDialog(null);
  };
  const handleBackFromSearch = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
    // React 18 automatically batches these setState calls into a single re-render
    if (navigationStack.length > 0) {
      // Pop the last state from navigation stack
      const previousState = navigationStack[navigationStack.length - 1];
      setNavigationStack(prev => prev.slice(0, -1));

      // Restore previous state (batched automatically)
      setSearchMode(previousState.searchMode);
      setSearchResults(previousState.searchResults);
      setQuery(previousState.query);
      setSelectedIndex(previousState.selectedIndex);
    } else {
      // No previous state, go back to main command list (batched automatically)
      setSearchMode(null);
      setQuery('');
      setSearchResults([]);
      setSelectedIndex(0);
    }
  }, [navigationStack]);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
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
    // Use command's custom debounce if specified, otherwise use user preference
    const customDebounce = typeof searchMode.debounce === 'number' ? searchMode.debounce : debounceDelay;
    // Apply debounce: 0 delay for initial empty query load, customDebounce for all other queries
    const delay = query.length === 0 ? 0 : customDebounce;
    const searchTimeout = setTimeout(async () => {
      // For instant_results, use preloaded results (no API call needed)
      if (searchMode.instant_results && searchMode.static_results) {
        // Filter static results by query if provided
        const filteredResults = query.trim() ? searchMode.static_results.filter(result => {
          const searchable = (result.title + ' ' + (result.description || '')).toLowerCase();
          return searchable.includes(query.toLowerCase());
        }) : searchMode.static_results;
        setSearchResults(filteredResults);
        return;
      }

      // For dynamic API-based searches, show loading and fetch from backend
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
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const result = await response.json();
        if (result.success && result.results) {
          setSearchResults(result.results);
        }
      } catch (err) {
        // Show user-friendly error via toast
        error((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Search failed. Please try again.', 'commandify'));
        if (window.commandifyData?.debug) {
          // eslint-disable-next-line no-console
          console.error('[Commandify] Search error:', err);
        }
      } finally {
        setSearchLoading(false);
      }
    }, delay);
    return () => clearTimeout(searchTimeout);
  }, [query, searchMode, debounceDelay]);

  // Filter submenu items when query changes in submenu mode
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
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
  const handleFormSubmit = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(async formData => {
    // Prevent double submission
    if (isExecuting) {
      return;
    }
    const command = formModal;
    setIsExecuting(true);
    setExecutingCommandId(command.id);
    setProgressComplete(false);
    setShowProgressBar(false);
    const shouldDelayProgress = !command?.instant;
    if (progressTimerRef.current) {
      clearTimeout(progressTimerRef.current);
    }
    if (shouldDelayProgress) {
      progressTimerRef.current = setTimeout(() => {
        setShowProgressBar(true);
      }, 120);
    }
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const postId = urlParams.get('post') || window.wp && window.wp.data && window.wp.data.select('core/editor')?.getCurrentPostId();
      const requestData = {
        command_id: command.id,
        context: {},
        post_id: postId || null,
        ...formData
      };
      if (command.params) {
        Object.assign(requestData, command.params);
      }
      const response = await fetch(commandifyData.apiUrl + '/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': commandifyData.nonce
        },
        body: JSON.stringify(requestData)
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      setIsExecuting(false);
      setExecutingCommandId(null);
      setFormModal(null);
      setMouseHoverEnabled(true);
      if (result.success) {
        // Store updated field values for this command so modal shows latest values when reopened
        setUpdatedFieldValues(prev => ({
          ...prev,
          [command.id]: formData
        }));
        success(result.message || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Command executed successfully', 'commandify'));
        setProgressComplete(true);
        setTimeout(() => setProgressComplete(false), 300);

        // Handle redirect response (e.g., after duplicate post)
        if (result.redirect) {
          // Decode HTML entities in redirect URL (WordPress REST API encodes them)
          const textarea = document.createElement('textarea');
          textarea.innerHTML = result.redirect;
          const decodedUrl = textarea.value;
          window.location.href = decodedUrl;
          return;
        }

        // Handle reload response
        if (result.reload) {
          setTimeout(() => {
            window.location.reload();
          }, 1000);
          return;
        }
      } else {
        error(result.message || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Command execution failed', 'commandify'));
      }
    } catch (err) {
      setIsExecuting(false);
      setExecutingCommandId(null);
      setFormModal(null);
      setMouseHoverEnabled(true);
      error(err.message || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('An error occurred', 'commandify'));
    } finally {
      if (progressTimerRef.current) {
        clearTimeout(progressTimerRef.current);
        progressTimerRef.current = null;
      }
      setShowProgressBar(false);
    }
  }, [formModal, isExecuting, success, error]);
  const handleFormClose = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
    if (!isExecuting) {
      setFormModal(null);
      setMouseHoverEnabled(true);
    }
  }, [isExecuting]);
  const executeAction = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(async command => {
    let instantComplete = false;
    let keepOpen = false; // Track if palette should stay open
    setProgressComplete(false);
    setShowProgressBar(false);
    const shouldDelayProgress = !command?.instant;
    if (progressTimerRef.current) {
      clearTimeout(progressTimerRef.current);
    }
    if (shouldDelayProgress) {
      progressTimerRef.current = setTimeout(() => {
        setShowProgressBar(true);
      }, 120);
    }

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
        error((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Settings handler not loaded', 'commandify'));
      }
      return;
    }
    setIsExecuting(true);
    setExecutingCommandId(command.id);
    try {
      // Get current post ID from URL or WordPress globals
      const urlParams = new URLSearchParams(window.location.search);
      const postId = urlParams.get('post') || window.wp && window.wp.data && window.wp.data.select('core/editor')?.getCurrentPostId();
      const requestData = {
        command_id: command.id,
        context: {},
        post_id: postId || null
      };
      if (command.params) {
        Object.assign(requestData, command.params);
      }
      const response = await fetch(commandifyData.apiUrl + '/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': commandifyData.nonce
        },
        body: JSON.stringify(requestData)
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      if (result.success) {
        // Handle batch processing continuation
        if (result.data && result.data.continue === true && typeof result.data.offset !== 'undefined') {
          // Helper function to process batches recursively
          const processBatch = async currentOffset => {
            const batchRequestData = {
              ...requestData,
              offset: currentOffset
            };
            const batchResponse = await fetch(commandifyData.apiUrl + '/execute', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-WP-Nonce': commandifyData.nonce
              },
              body: JSON.stringify(batchRequestData)
            });
            if (!batchResponse.ok) {
              throw new Error(`HTTP error! status: ${batchResponse.status}`);
            }
            const batchResult = await batchResponse.json();
            if (!batchResult.success) {
              error(batchResult.message || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Command execution failed', 'commandify'));
              setIsExecuting(false);
              setExecutingCommandId(null);
              return;
            }

            // Check if more batches need processing
            if (batchResult.data && batchResult.data.continue === true && typeof batchResult.data.offset !== 'undefined') {
              // Small delay to prevent overwhelming the server
              await new Promise(resolve => setTimeout(resolve, 100));
              // Continue with next batch
              await processBatch(batchResult.data.offset);
            } else {
              // All batches complete
              if (!batchResult.silent) {
                success(batchResult.message || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Command executed successfully', 'commandify'));
              }
              setIsExecuting(false);
              setExecutingCommandId(null);
              setTimeout(() => {
                onClose();
              }, 500);
            }
          };

          // Start processing next batch
          await processBatch(result.data.offset);
          return;
        }

        // Check if result wants to keep palette open
        if (result.keep_open) {
          keepOpen = true;
        }

        // Show toast message only if not silent
        if (!result.silent) {
          success(result.message || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Command executed successfully', 'commandify'));
        }

        // If the result contains a JavaScript action, execute it
        if (result.js_action) {
          instantComplete = true;
          setProgressComplete(true);
          const handleAction = async singleAction => {
            if (typeof singleAction !== 'string') {
              return;
            }
            const actionParts = singleAction.split(':');
            const action = actionParts[0];
            const target = actionParts.slice(1).join(':'); // Handle URLs with colons

            if (action === 'click') {
              const element = document.querySelector(target);
              if (element) {
                element.click();
                return true;
              }
            } else if (action === 'doubleclick' || action === 'dblclick') {
              const element = document.querySelector(target);
              if (element) {
                const dblClickEvent = new MouseEvent('dblclick', {
                  bubbles: true,
                  cancelable: true
                });
                element.dispatchEvent(dblClickEvent);
                return true;
              }
            } else if (action === 'focus') {
              const element = document.querySelector(target);
              if (element) {
                setTimeout(() => {
                  element.focus();
                  element.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                  });
                }, 100);
                return true;
              }
            } else if (action === 'open') {
              window.open(target, '_blank');
              return true;
            } else if (action === 'copy') {
              if (navigator.clipboard && navigator.clipboard.writeText) {
                try {
                  await navigator.clipboard.writeText(target);
                  return true;
                } catch (err) {
                  if (window.commandifyData?.debug) {
                    // eslint-disable-next-line no-console
                    console.error('[Commandify] Failed to copy:', err);
                  }
                  return false;
                }
              }
              return false;
            }
            return false;
          };

          // Implement support for array of actions (PHP can return array for js_action)
          const jsActions = Array.isArray(result.js_action) ? result.js_action.filter(Boolean) : typeof result.js_action === 'string' && result.js_action ? [result.js_action] : [];
          const runAllJsActions = async () => {
            let didAny = false;
            let jsKeepOpen = keepOpen; // Use outer keepOpen as base

            for (let i = 0; i < jsActions.length; i++) {
              const actionString = jsActions[i];
              if (!actionString || typeof actionString !== 'string') {
                continue;
              }
              if (actionString.startsWith('copy:')) {
                jsKeepOpen = true;
              }
              const success = await handleAction(actionString);
              if (success) {
                didAny = true;
                // Wait only between actions, not after the last one
                if (i < jsActions.length - 1) {
                  await new Promise(resolve => setTimeout(resolve, 350));
                }
              }
            }

            // Only close if any action registered as successful and not keeping open
            if (didAny && !jsKeepOpen) {
              setTimeout(() => {
                onClose();
              }, 100);
            }
          };
          if (jsActions.length > 0) {
            runAllJsActions();
          }
          return;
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
          // Decode HTML entities in redirect URL (WordPress REST API encodes them)
          const textarea = document.createElement('textarea');
          textarea.innerHTML = result.redirect;
          const decodedUrl = textarea.value;
          window.location.href = decodedUrl;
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
            if (!prefResponse.ok) {
              throw new Error(`HTTP error! status: ${prefResponse.status}`);
            }
            const prefResult = await prefResponse.json();
            if (prefResult.success) {
              setPreferences(prefResult.data);
            }
          } catch (error) {
            // Silent fail - preferences reload is optional
            if (window.commandifyData?.debug) {
              // eslint-disable-next-line no-console
              console.error('[Commandify] Failed to reload preferences:', error);
            }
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
          } else if (searchMode && !searchMode.isSubmenu && searchMode.id !== 'install-plugin' && searchMode.id !== 'install-theme') {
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
                if (!response.ok) {
                  throw new Error(`HTTP error! status: ${response.status}`);
                }
                const result = await response.json();
                if (result.success && result.results) {
                  setSearchResults(result.results);
                }
              } catch (err) {
                // Silent fail - search refresh is optional background task
                if (window.commandifyData?.debug) {
                  // eslint-disable-next-line no-console
                  console.error('[Commandify] Search refresh error:', err);
                }
              }
            }, 100);
          }
        } else {
          // For regular commands, close the palette unless keepOpen is set
          if (!keepOpen) {
            onClose();
          }
        }
      } else {
        error(result.message || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Command execution failed', 'commandify'));
      }
    } catch (err) {
      error((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('An error occurred while executing the command', 'commandify'));
    } finally {
      if (progressTimerRef.current) {
        clearTimeout(progressTimerRef.current);
        progressTimerRef.current = null;
      }
      if (instantComplete) {
        setIsExecuting(false);
        setExecutingCommandId(null);
        setProgressComplete(false);
        setShowProgressBar(false);
      } else {
        setProgressComplete(true);
        setTimeout(() => {
          setIsExecuting(false);
          setExecutingCommandId(null);
          setProgressComplete(false);
          setShowProgressBar(false);
        }, 400);
      }
    }
  }, [searchMode, query, success, error, onClose, handleBackFromSearch]);
  const handleExecute = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)((command, event) => {
    (0,_wordpress_hooks__WEBPACK_IMPORTED_MODULE_3__.doAction)('commandify.beforeExecute', command);
    if (command.form && command.form.fields) {
      setMouseHoverEnabled(false);
      setFormModal(command);
      return;
    }
    if (command.type === 'navigation') {
      // Check if Cmd (Mac) or Ctrl (Windows/Linux) key is pressed
      const modifierKeyPressed = event && (event.metaKey || event.ctrlKey);

      // Open in new tab if:
      // 1. Command explicitly has target="_blank", OR
      // 2. User is holding Cmd/Ctrl key
      if (command.target === '_blank' || modifierKeyPressed) {
        window.open(command.callback, '_blank');
      } else {
        window.location.href = command.callback;
      }
      return;
    }
    if (command.type === 'search') {
      setNavigationStack(prev => [...prev, {
        searchMode,
        searchResults,
        query,
        selectedIndex
      }]);
      setSearchMode(command);
      setQuery('');
      setSelectedIndex(0);
      return;
    }
    if (command.type === 'submenu' && command.actions) {
      setNavigationStack(prev => [...prev, {
        searchMode,
        searchResults,
        query,
        selectedIndex
      }]);
      setSearchMode({
        ...command,
        isSubmenu: true
      });
      setSubmenuItems(command.actions);
      setSearchResults(command.actions);
      setQuery('');
      setSelectedIndex(0);
      return;
    }
    if (command.type === 'setting') {
      // Check for form first (new FormModal approach)
      if (command.form && command.form.fields) {
        setMouseHoverEnabled(false);
        setFormModal(command);
        return;
      }
      // Fallback to old actions-based approach
      if (command.actions && command.actions.length > 0) {
        setNavigationStack(prev => [...prev, {
          searchMode,
          searchResults,
          query,
          selectedIndex
        }]);
        setSearchMode({
          ...command,
          isSubmenu: true
        });
        setSubmenuItems(command.actions);
        setSearchResults(command.actions);
        setQuery('');
        setSelectedIndex(0);
      } else if (window.commandifyExecuteSetting) {
        window.commandifyExecuteSetting(command, {
          setIsExecuting,
          setExecutingCommandId,
          success,
          error,
          onClose
        });
      } else {
        error((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Settings handler not loaded', 'commandify'));
      }
      return;
    }
    if (command.type === 'toggle') {
      if (window.commandifyExecuteToggle) {
        window.commandifyExecuteToggle(command, {
          setIsExecuting,
          setExecutingCommandId,
          success,
          error,
          onClose
        });
      } else {
        error((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Toggle handler not loaded', 'commandify'));
      }
      return;
    }
    if (command.type === 'action') {
      if (command.confirm) {
        const confirmConfig = typeof command.confirm === 'object' ? command.confirm : {};
        setConfirmDialog({
          title: confirmConfig.title || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Confirm Action', 'commandify'),
          message: confirmConfig.message || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Are you sure you want to proceed?', 'commandify'),
          confirmText: confirmConfig.confirm_text || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Confirm', 'commandify'),
          cancelText: confirmConfig.cancel_text || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Cancel', 'commandify'),
          destructive: confirmConfig.destructive || false,
          command: command
        });
      } else {
        executeAction(command);
      }
      return;
    }
    executeAction(command);
  }, [searchMode, searchResults, query, selectedIndex, navigationStack, submenuItems, success, error, onClose, executeAction]);

  // Memoize current results to avoid recalculating in useEffect
  const currentResults = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => {
    return searchMode ? searchResults : results;
  }, [searchMode, searchResults, results]);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (!isOpen || formModal) {
      return undefined;
    }
    const handleKeyDown = e => {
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
          return nextIndex >= totalCount ? 0 : nextIndex;
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMouseHoverEnabled(false);
        setSelectedIndex(prev => {
          const prevIndex = prev - 1;
          return prevIndex < 0 ? totalCount - 1 : prevIndex;
        });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (currentResults && currentResults[selectedIndex]) {
          handleExecute(currentResults[selectedIndex], e);
        }
      } else if (e.key === 'Backspace' && query === '' && searchMode) {
        e.preventDefault();
        handleBackFromSearch();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, formModal, searchMode, currentResults, selectedIndex, query, onClose, handleExecute, handleBackFromSearch]);

  // Track modifier key (Cmd on Mac, Ctrl on Windows/Linux) for new tab indicator
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (!isOpen) {
      return;
    }
    const handleModifierKeyDown = e => {
      if (e.metaKey || e.ctrlKey) {
        setModifierKeyPressed(true);
      }
    };
    const handleModifierKeyUp = e => {
      // Check if both metaKey and ctrlKey are released
      if (!e.metaKey && !e.ctrlKey) {
        setModifierKeyPressed(false);
      }
    };

    // Reset on window blur (user switches windows while holding key)
    const handleBlur = () => {
      setModifierKeyPressed(false);
    };
    document.addEventListener('keydown', handleModifierKeyDown);
    document.addEventListener('keyup', handleModifierKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      document.removeEventListener('keydown', handleModifierKeyDown);
      document.removeEventListener('keyup', handleModifierKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [isOpen]);
  const handleOverlayClick = e => {
    if (e.target === overlayRef.current) {
      onClose();
    }
  };

  // Memoize handleHover to prevent CommandList re-renders
  const handleHover = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(index => {
    if (mouseHoverEnabled) {
      setSelectedIndex(index);
    }
  }, [mouseHoverEnabled]);
  const handleMouseMove = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
    if (!mouseHoverEnabled) {
      setMouseHoverEnabled(true);
    }
  }, [mouseHoverEnabled]);

  // Memoize handleFavoriteToggle to prevent CommandList re-renders
  const handleFavoriteToggle = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(async commandId => {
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
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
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
      // Show user-friendly error via toast
      error((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Failed to update favorite. Please try again.', 'commandify'));
      if (window.commandifyData?.debug) {
        // eslint-disable-next-line no-console
        console.error('[Commandify] Failed to toggle favorite:', err);
      }
    }
  }, []); // No dependencies - uses functional state updates

  const showFavoriteButton = !!window.commandifyPro?.features?.favorites;
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, formModal && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_FormModal__WEBPACK_IMPORTED_MODULE_8__["default"], {
    form: formModal.form,
    command: formModal,
    onSubmit: handleFormSubmit,
    onClose: handleFormClose,
    isExecuting: isExecuting,
    updatedFieldValues: updatedFieldValues[formModal.id]
  }), isOpen && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-overlay",
    ref: overlayRef,
    onClick: handleOverlayClick
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-palette",
    onMouseMove: handleMouseMove
  }, isExecuting && showProgressBar && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-progress-bar"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: `commandify-progress-bar-fill ${isExecuting ? 'is-loading' : ''} ${progressComplete ? 'is-complete' : ''}`
  })), searchMode && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-breadcrumb"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    onClick: handleBackFromSearch,
    className: "commandify-back-button"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-arrow-left-alt2"
  })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-breadcrumb-text"
  }, searchMode.title)), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_SearchInput__WEBPACK_IMPORTED_MODULE_4__["default"], {
    value: query,
    onChange: setQuery,
    placeholder: searchMode ? searchMode.placeholder : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Type a command or search...', 'commandify'),
    disabled: isExecuting || !!formModal,
    searchTime: !searchMode ? searchTime : 0,
    searching: searchMode ? searchLoading : searching
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_CommandList__WEBPACK_IMPORTED_MODULE_5__["default"], {
    commands: searchMode ? searchResults : results,
    selectedIndex: selectedIndex,
    onSelect: handleExecute,
    onHover: handleHover,
    loading: isInitialProLoading || (searchMode ? searchLoading : loading || searching),
    isExecuting: isExecuting,
    executingCommandId: executingCommandId,
    onFavoriteToggle: handleFavoriteToggle,
    favoriteIds: favoriteIds,
    showFavoriteButton: showFavoriteButton,
    query: query,
    modifierKeyPressed: modifierKeyPressed
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-footer"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-footer-hints"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-footer-hint"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("kbd", null, "\u2191"), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("kbd", null, "\u2193"), " ", (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Navigate', 'commandify')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-footer-hint"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("kbd", null, "\u21B5"), " ", (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Select', 'commandify')), (searchMode || submenuItems.length > 0) && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-footer-hint"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("kbd", null, "\u2190"), " ", (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Back', 'commandify')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-footer-hint"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("kbd", null, "Esc"), " ", (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Close', 'commandify'))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-footer-actions"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    className: "commandify-footer-help",
    onClick: () => setShowHelp(true),
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Open help', 'commandify')
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-info"
  }), (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Help', 'commandify')), !loading && !searching && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-footer-count"
  }, (searchMode ? searchResults : results).length, " ", (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('commands', 'commandify')))))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_ConfirmDialog__WEBPACK_IMPORTED_MODULE_7__["default"], {
    isOpen: confirmDialog !== null,
    onConfirm: handleConfirm,
    onCancel: handleCancelConfirm,
    title: confirmDialog?.title,
    message: confirmDialog?.message,
    confirmText: confirmDialog?.confirmText,
    cancelText: confirmDialog?.cancelText,
    destructive: confirmDialog?.destructive
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_Toast__WEBPACK_IMPORTED_MODULE_6__["default"], {
    toasts: toasts,
    onClose: removeToast
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_HelpPanel__WEBPACK_IMPORTED_MODULE_9__["default"], {
    isOpen: showHelp,
    onClose: () => setShowHelp(false)
  }));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (CommandPalette);

/***/ }),

/***/ "./assets/src/components/ConfirmDialog.jsx":
/*!*************************************************!*\
  !*** ./assets/src/components/ConfirmDialog.jsx ***!
  \*************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);



function ConfirmDialog({
  isOpen,
  onConfirm,
  onCancel,
  title,
  message,
  confirmText,
  cancelText,
  destructive
}) {
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onConfirm();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onConfirm, onCancel]);
  if (!isOpen) {
    return null;
  }
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-confirm-overlay"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-confirm-dialog",
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "confirm-title"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-confirm-header"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h3", {
    id: "confirm-title"
  }, title || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Confirm Action', 'commandify'))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-confirm-body"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", null, message)), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-confirm-footer"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    type: "button",
    className: "commandify-confirm-cancel",
    onClick: onCancel
  }, cancelText || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Cancel', 'commandify')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    type: "button",
    className: `commandify-confirm-button ${destructive ? 'is-destructive' : ''}`,
    onClick: onConfirm,
    autoFocus: true
  }, confirmText || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Confirm', 'commandify')))));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ConfirmDialog);

/***/ }),

/***/ "./assets/src/components/ErrorBoundary.jsx":
/*!*************************************************!*\
  !*** ./assets/src/components/ErrorBoundary.jsx ***!
  \*************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);

/**
 * Error Boundary Component
 * Catches React errors and displays user-friendly messages
 * Prevents the entire app from crashing due to component errors
 */



class ErrorBoundary extends _wordpress_element__WEBPACK_IMPORTED_MODULE_1__.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }
  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return {
      hasError: true
    };
  }
  componentDidCatch(error, errorInfo) {
    // Log error only in debug mode
    if (window.commandifyData?.debug) {
      // eslint-disable-next-line no-console
      console.error('[Commandify Error]', error, errorInfo);
    }
    this.setState({
      error,
      errorInfo
    });
  }
  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });

    // Close the palette and reopen to reset state
    if (this.props.onReset) {
      this.props.onReset();
    }
  };
  render() {
    if (this.state.hasError) {
      return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
        className: "commandify-error-boundary"
      }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
        className: "commandify-error-icon"
      }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
        className: "dashicons dashicons-warning"
      })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h3", {
        className: "commandify-error-title"
      }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Something went wrong', 'commandify')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
        className: "commandify-error-message"
      }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('The command palette encountered an error. Please try again.', 'commandify')), window.commandifyData?.debug && this.state.error && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("details", {
        className: "commandify-error-details"
      }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("summary", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Error Details (Debug Mode)', 'commandify')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("pre", {
        className: "commandify-error-stack"
      }, this.state.error.toString(), '\n\n', this.state.errorInfo?.componentStack)), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
        className: "commandify-error-actions"
      }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
        className: "commandify-error-button commandify-error-button-primary",
        onClick: this.handleReset
      }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Try Again', 'commandify')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
        className: "commandify-error-button",
        onClick: () => window.location.reload()
      }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reload Page', 'commandify'))));
    }
    return this.props.children;
  }
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ErrorBoundary);

/***/ }),

/***/ "./assets/src/components/FormModal.jsx":
/*!*********************************************!*\
  !*** ./assets/src/components/FormModal.jsx ***!
  \*********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__);




function FormModal({
  form,
  command,
  onSubmit,
  onClose,
  isExecuting,
  updatedFieldValues
}) {
  const fields = form?.fields || [];
  const [formData, setFormData] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)({});
  const [errors, setErrors] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)({});
  const [dynamicOptions, setDynamicOptions] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)({}); // For country-dependent state options
  const [loadingStates, setLoadingStates] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)({}); // Loading state for dynamic fields
  const modalContentRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);

  // Keyboard scroll support for modal content
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const handleKeyDown = e => {
      // Only handle arrow keys when no input/select is focused
      const activeElement = document.activeElement;
      const isInputFocused = activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA' || activeElement.tagName === 'SELECT' || activeElement.closest('.components-combobox-control'));
      if (isInputFocused) {
        return;
      }

      // Find the scrollable modal content
      const modalContent = document.querySelector('.commandify-form-modal .components-modal__content');
      if (!modalContent) {
        return;
      }
      const scrollAmount = 60; // Pixels to scroll per key press

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        modalContent.scrollBy({
          top: scrollAmount,
          behavior: 'smooth'
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        modalContent.scrollBy({
          top: -scrollAmount,
          behavior: 'smooth'
        });
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const initialValues = {};
    const initialDynamicOptions = {};
    fields.forEach(field => {
      // Use updated field values if available (from previous successful submission)
      let initialValue = updatedFieldValues && updatedFieldValues[field.name] !== undefined ? updatedFieldValues[field.name] : field.value;
      if (initialValue === undefined && field.default !== undefined) {
        initialValue = field.default;
      }
      if (field.type === 'checkbox') {
        initialValue = Boolean(initialValue);
      } else {
        if (initialValue === null || initialValue === undefined) {
          initialValue = '';
        }
        if (field.type === 'number' && initialValue !== '') {
          initialValue = String(initialValue);
        }
      }
      initialValues[field.name] = initialValue;

      // Initialize dynamic options for fields that depend on other fields
      if (field.depends_on && field.options) {
        initialDynamicOptions[field.name] = field.options;
      }
    });
    setFormData(initialValues);
    setDynamicOptions(initialDynamicOptions);
    setErrors({});
  }, [command, fields, updatedFieldValues]);

  // Fetch states when country changes
  const fetchStates = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(async (countryCode, targetFieldName) => {
    if (!countryCode || !targetFieldName) {
      return;
    }
    setLoadingStates(prev => ({
      ...prev,
      [targetFieldName]: true
    }));
    try {
      const response = await fetch(`${window.commandifyData?.apiUrl || '/wp-json/commandify/v1'}/woocommerce/states/${countryCode}`, {
        headers: {
          'X-WP-Nonce': window.commandifyData?.nonce || ''
        }
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.success) {
        setDynamicOptions(prev => ({
          ...prev,
          [targetFieldName]: data.states || []
        }));

        // If no states for this country, clear the state field value
        if (!data.has_states) {
          setFormData(prev => ({
            ...prev,
            [targetFieldName]: ''
          }));
        }
      }
    } catch (error) {
      // Silent fail - state loading is optional
      if (window.commandifyData?.debug) {
        // eslint-disable-next-line no-console
        console.error('[Commandify] Failed to fetch states:', error);
      }
    } finally {
      setLoadingStates(prev => ({
        ...prev,
        [targetFieldName]: false
      }));
    }
  }, []);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const timer = setTimeout(() => {
      const firstInput = document.querySelector('.commandify-form-modal input, .commandify-form-modal textarea, .commandify-form-modal select');
      if (firstInput && typeof firstInput.focus === 'function') {
        firstInput.focus();
        if (typeof firstInput.select === 'function' && firstInput.tagName !== 'SELECT') {
          firstInput.select();
        }
      }
    }, 50);
    return () => clearTimeout(timer);
  }, [command?.id]);
  const handleFieldChange = (fieldName, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: value
    }));
    if (errors[fieldName]) {
      setErrors(prev => {
        const newErrors = {
          ...prev
        };
        delete newErrors[fieldName];
        return newErrors;
      });
    }

    // Check if this field updates another field (e.g., country updates state)
    const field = fields.find(f => f.name === fieldName);
    if (field?.updates) {
      // Find the target field to check if it uses WooCommerce states
      const targetField = fields.find(f => f.name === field.updates);
      if (targetField?.states_source === 'woocommerce') {
        fetchStates(value, field.updates);
      }
    }
  };
  const shouldShowField = field => {
    if (!field.show_if) {
      return true;
    }
    const {
      field: watchField,
      value: watchValue,
      operator = 'equals'
    } = field.show_if;
    const watchFieldValue = formData[watchField];
    if (operator === 'equals') {
      return watchFieldValue === watchValue || String(watchFieldValue) === String(watchValue);
    }
    if (operator === 'not_equals') {
      return watchFieldValue !== watchValue && String(watchFieldValue) !== String(watchValue);
    }
    return true;
  };
  const validateForm = () => {
    const newErrors = {};
    fields.forEach(field => {
      if (!shouldShowField(field)) {
        return;
      }
      const fieldValue = formData[field.name];
      if (field.required) {
        const isEmptyString = typeof fieldValue === 'string' && fieldValue.trim() === '';
        const isEmpty = fieldValue === undefined || fieldValue === null || isEmptyString;
        if (isEmpty) {
          newErrors[field.name] = (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('This field is required', 'commandify');
          return;
        }
      }
      if (field.type === 'email' && fieldValue) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(fieldValue)) {
          newErrors[field.name] = (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Invalid email address', 'commandify');
        }
      }
      if (field.type === 'number' && fieldValue !== undefined && fieldValue !== null && fieldValue !== '') {
        const numValue = parseFloat(fieldValue);
        if (isNaN(numValue)) {
          newErrors[field.name] = (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Must be a valid number', 'commandify');
          return;
        }
        if (field.min !== undefined && numValue < field.min) {
          /* translators: %s: Minimum value */
          newErrors[field.name] = (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.sprintf)((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Minimum value is %s', 'commandify'), field.min);
        }
        if (field.max !== undefined && numValue > field.max) {
          /* translators: %s: Maximum value */
          newErrors[field.name] = (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.sprintf)((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Maximum value is %s', 'commandify'), field.max);
        }
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = e => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    onSubmit(formData);
  };
  const renderField = field => {
    var _ref, _field$value, _formData$field$name;
    const fallbackValue = (_ref = (_field$value = field.value) !== null && _field$value !== void 0 ? _field$value : field.default) !== null && _ref !== void 0 ? _ref : '';
    const value = (_formData$field$name = formData[field.name]) !== null && _formData$field$name !== void 0 ? _formData$field$name : fallbackValue;
    const hasError = !!errors[field.name];
    switch (field.type) {
      case 'checkbox':
        return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.CheckboxControl, {
          checked: !!value,
          onChange: val => handleFieldChange(field.name, val),
          disabled: isExecuting
        });
      case 'textarea':
        return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.TextareaControl, {
          value: value,
          onChange: val => handleFieldChange(field.name, val),
          placeholder: field.placeholder || '',
          rows: field.rows || 4,
          disabled: isExecuting,
          className: hasError ? 'has-error' : ''
        });
      case 'number':
        return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.TextControl, {
          type: "number",
          value: value,
          onChange: val => handleFieldChange(field.name, val),
          placeholder: field.placeholder || '',
          min: field.min,
          max: field.max,
          step: field.step,
          disabled: isExecuting,
          className: hasError ? 'has-error' : ''
        });
      case 'email':
        return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.TextControl, {
          type: "email",
          value: value,
          onChange: val => handleFieldChange(field.name, val),
          placeholder: field.placeholder || '',
          disabled: isExecuting,
          className: hasError ? 'has-error' : ''
        });
      case 'select':
        {
          let options = [];
          if (Array.isArray(field.options)) {
            options = field.options.map(option => {
              if (typeof option === 'object' && option !== null) {
                var _ref2, _option$label, _ref3, _option$value;
                return {
                  label: (_ref2 = (_option$label = option.label) !== null && _option$label !== void 0 ? _option$label : option.value) !== null && _ref2 !== void 0 ? _ref2 : '',
                  value: (_ref3 = (_option$value = option.value) !== null && _option$value !== void 0 ? _option$value : option.label) !== null && _ref3 !== void 0 ? _ref3 : ''
                };
              }
              return {
                label: option,
                value: option
              };
            });
          } else if (field.options && typeof field.options === 'object') {
            options = Object.entries(field.options).map(([optionValue, optionLabel]) => ({
              label: optionLabel,
              value: optionValue
            }));
          }
          const placeholderOption = field.placeholder ? [{
            label: field.placeholder,
            value: ''
          }] : [];
          return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.SelectControl, {
            value: value,
            options: [...placeholderOption, ...options],
            onChange: val => handleFieldChange(field.name, val),
            disabled: isExecuting,
            className: hasError ? 'has-error' : ''
          });
        }
      case 'searchable_select':
        {
          // Use dynamic options if available (for dependent fields like state)
          const fieldOptions = field.depends_on && dynamicOptions[field.name] ? dynamicOptions[field.name] : field.options || [];

          // Format options for ComboboxControl
          let comboboxOptions = [];
          if (Array.isArray(fieldOptions)) {
            comboboxOptions = fieldOptions.map(option => {
              if (typeof option === 'object' && option !== null) {
                var _ref4, _option$label2, _ref5, _option$value2;
                return {
                  label: (_ref4 = (_option$label2 = option.label) !== null && _option$label2 !== void 0 ? _option$label2 : option.value) !== null && _ref4 !== void 0 ? _ref4 : '',
                  value: (_ref5 = (_option$value2 = option.value) !== null && _option$value2 !== void 0 ? _option$value2 : option.label) !== null && _ref5 !== void 0 ? _ref5 : ''
                };
              }
              return {
                label: option,
                value: option
              };
            });
          }
          const isLoading = loadingStates[field.name];
          const isEmpty = comboboxOptions.length === 0;

          // If dependent field has no options (e.g., country with no states), show text input
          if (field.depends_on && isEmpty && !isLoading) {
            return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.TextControl, {
              value: value,
              onChange: val => handleFieldChange(field.name, val),
              placeholder: field.placeholder || '',
              disabled: isExecuting,
              className: hasError ? 'has-error' : ''
            });
          }
          return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
            className: `commandify-searchable-select ${isLoading ? 'is-loading' : ''}`
          }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.ComboboxControl, {
            value: value,
            options: comboboxOptions,
            onChange: val => handleFieldChange(field.name, val || ''),
            disabled: isExecuting || isLoading,
            className: hasError ? 'has-error' : '',
            __nextHasNoMarginBottom: true
          }), isLoading && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
            className: "commandify-searchable-select-loading"
          }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
            className: "dashicons dashicons-update spin"
          })));
        }
      case 'url':
      case 'text':
      default:
        return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.TextControl, {
          type: field.type === 'url' ? 'url' : 'text',
          value: value,
          onChange: val => handleFieldChange(field.name, val),
          placeholder: field.placeholder || '',
          disabled: isExecuting,
          className: hasError ? 'has-error' : ''
        });
    }
  };

  // Get modal size class and style
  const sizeClass = form.size ? `commandify-form-modal--${form.size}` : '';

  // Map size to width for inline style fallback
  const sizeWidths = {
    small: 400,
    medium: 520,
    large: 680,
    xlarge: 800
  };
  const modalStyle = form.size && sizeWidths[form.size] ? {
    width: sizeWidths[form.size],
    maxWidth: '95vw'
  } : {};
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Modal, {
    title: form.title || command.title,
    onRequestClose: isExecuting ? undefined : onClose,
    isDismissible: !isExecuting,
    className: `commandify-form-modal ${sizeClass}`.trim(),
    style: modalStyle
  }, form.description && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "commandify-form-description"
  }, form.description), form.content_html && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-form-content-html",
    dangerouslySetInnerHTML: {
      __html: form.content_html
    }
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("form", {
    onSubmit: handleSubmit
  }, fields.map(field => {
    if (!shouldShowField(field)) {
      return null;
    }
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      key: field.name,
      className: "commandify-form-field-group"
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("label", {
      className: "commandify-form-field-label"
    }, field.label, field.required && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
      className: "commandify-form-required"
    }, " *")), renderField(field), errors[field.name] && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "commandify-form-field-error"
    }, errors[field.name]), field.help && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "commandify-form-field-help"
    }, field.help));
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-form-actions"
  }, form.content_html && fields.length === 0 ?
  // Content-only modal (has HTML content but no fields) - just show Close button
  (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
    variant: "primary",
    onClick: onClose
  }, form.close_text || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Close', 'commandify')) :
  // Form modal or confirmation modal - show Cancel/Submit buttons
  (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
    variant: "secondary",
    onClick: onClose,
    disabled: isExecuting
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Cancel', 'commandify')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
    variant: "primary",
    type: "submit",
    disabled: isExecuting,
    isBusy: isExecuting
  }, form.submit_text || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Submit', 'commandify'))))));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (FormModal);

/***/ }),

/***/ "./assets/src/components/HelpPanel.jsx":
/*!*********************************************!*\
  !*** ./assets/src/components/HelpPanel.jsx ***!
  \*********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);

/**
 * Help Panel Component
 *
 * Shows contextual help for all Commandify features
 * Extensible via window.commandifyHelp.sections for Pro features
 *
 * @package Commandify
 */



function HelpPanel({
  isOpen,
  onClose
}) {
  const [searchQuery, setSearchQuery] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [expandedSections, setExpandedSections] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(['getting-started']);

  // Get keyboard shortcut from settings and format for display
  const getKeyboardShortcut = () => {
    const shortcut = window.commandifyData?.preferences?.keyboard_shortcut || 'mod+k';
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;

    // Check if this is a double-tap shortcut (e.g., "shift+shift", "mod+mod", "alt+alt")
    const keys = shortcut.toLowerCase().split('+');
    if (keys.length === 2 && keys[0] === keys[1]) {
      // Double-tap shortcut - format as "Key Key (Double Key)"
      let keyName = keys[0];
      keyName = keyName === 'mod' ? isMac ? 'Cmd' : 'Ctrl' : keyName;
      keyName = keyName === 'alt' ? isMac ? 'Option' : 'Alt' : keyName;
      keyName = keyName.charAt(0).toUpperCase() + keyName.slice(1);
      return `${keyName} ${keyName}`;
    }

    // Convert mod+k format to user-friendly display
    return shortcut.replace(/mod/gi, isMac ? 'Cmd' : 'Ctrl').replace(/\+/g, '+').split('+').map(key => key.charAt(0).toUpperCase() + key.slice(1)).join('+');
  };

  // Get settings URL
  const settingsUrl = window.commandifyData?.apiUrl?.replace('/wp-json/commandify/v1', '/wp-admin/options-general.php?page=commandify-settings') || 'options-general.php?page=commandify-settings';

  // Get help sections (free + pro via hook)
  const helpSections = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => {
    const keyboardShortcut = getKeyboardShortcut();
    const baseSections = [{
      id: 'getting-started',
      title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Getting Started', 'commandify'),
      icon: '🚀',
      items: [{
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Open Command Palette', 'commandify'),
        content: `${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Press', 'commandify')} ${keyboardShortcut} ${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('anywhere in WordPress admin.', 'commandify')} ${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('You can customize this shortcut in', 'commandify')} Settings > Commandify.`
      }, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Search & Navigate', 'commandify'),
        content: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Type to search for pages, posts, or actions. Use ↑↓ arrow keys to navigate results.', 'commandify')
      }, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Execute Commands', 'commandify'),
        content: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Press Enter to execute the selected command or Esc to close the palette.', 'commandify')
      }]
    }, {
      id: 'command-types',
      title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Command Types', 'commandify'),
      icon: '📁',
      items: [{
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Navigation Commands', 'commandify'),
        content: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Go to any WordPress admin page. Examples: "Dashboard", "Plugins", "Settings".', 'commandify')
      }, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Action Commands', 'commandify'),
        content: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Run WordPress actions instantly. Examples: "Clear Cache", "Check for Updates".', 'commandify')
      }, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Search Commands', 'commandify'),
        content: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Search your content. Type "post", "page", "user", or "media" to find and open items.', 'commandify')
      }, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Install Commands', 'commandify'),
        content: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Install plugins and themes. Type "install plugin" or "install theme" to search WordPress.org.', 'commandify')
      }]
    }, {
      id: 'keyboard-shortcuts',
      title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Keyboard Shortcuts', 'commandify'),
      icon: '⌨️',
      items: [{
        title: keyboardShortcut,
        content: `${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Open/close command palette', 'commandify')} (${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('customize in', 'commandify')} Settings > Commandify)`
      }, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Enter', 'commandify'),
        content: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Execute selected command', 'commandify')
      }, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Cmd/Ctrl + Enter', 'commandify'),
        content: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Open navigation links in new tab (also works with Cmd/Ctrl + Click)', 'commandify')
      }, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Esc', 'commandify'),
        content: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Close palette or go back', 'commandify')
      }, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('↑ / ↓', 'commandify'),
        content: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Navigate through results', 'commandify')
      }, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Backspace (empty input)', 'commandify'),
        content: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Go back to previous view', 'commandify')
      }]
    }, {
      id: 'tips-tricks',
      title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Tips & Tricks', 'commandify'),
      icon: '💡',
      items: [{
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Quick Actions on Hover', 'commandify'),
        content: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Hover over posts/pages/users to see quick actions like Edit, View, and Trash.', 'commandify')
      }, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Create New Content', 'commandify'),
        content: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Type "new post", "new page", or "new user" to quickly create content.', 'commandify')
      }, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Install & Activate', 'commandify'),
        content: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('When installing plugins/themes, you can activate them immediately after installation.', 'commandify')
      }, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Customize Preferences', 'commandify'),
        content: `${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Visit', 'commandify')} Settings > Commandify ${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('to customize keyboard shortcuts, results per page, debounce delay, and cache settings.', 'commandify')}`
      }]
    }];

    // Allow Pro features to add sections via window.commandifyHelp
    if (window.commandifyHelp?.sections) {
      return [...baseSections, ...window.commandifyHelp.sections];
    }
    return baseSections;
  }, [isOpen]);

  // Filter sections based on search
  const filteredSections = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => {
    if (!searchQuery) {
      return helpSections;
    }
    const query = searchQuery.toLowerCase();
    return helpSections.map(section => ({
      ...section,
      items: section.items.filter(item => item.title.toLowerCase().includes(query) || item.content.toLowerCase().includes(query))
    })).filter(section => section.items.length > 0);
  }, [helpSections, searchQuery]);

  // Auto-expand sections when search finds results
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (searchQuery && filteredSections.length > 0) {
      // Expand all sections that have search results
      setExpandedSections(filteredSections.map(section => section.id));
    } else if (!searchQuery) {
      // Reset to default when search is cleared
      setExpandedSections(['getting-started']);
    }
  }, [searchQuery, filteredSections]);

  // Handle Escape key to close
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const handleEscape = e => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Reset search when panel closes
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (!isOpen) {
      setSearchQuery('');
    }
  }, [isOpen]);
  const toggleSection = sectionId => {
    setExpandedSections(prev => prev.includes(sectionId) ? prev.filter(id => id !== sectionId) : [...prev, sectionId]);
  };
  if (!isOpen) {
    return null;
  }
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-help-overlay",
    onClick: onClose
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-help-panel",
    onClick: e => e.stopPropagation()
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-help-header"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h2", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-info"
  }), (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Commandify Help', 'commandify')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    className: "commandify-help-close",
    onClick: onClose,
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Close help', 'commandify')
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-no-alt"
  }))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-help-search"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-search"
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    type: "text",
    placeholder: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Search help...', 'commandify'),
    value: searchQuery,
    onChange: e => setSearchQuery(e.target.value),
    autoFocus: true
  }), searchQuery && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    className: "commandify-help-search-clear",
    onClick: () => setSearchQuery(''),
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Clear search', 'commandify')
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-no-alt"
  }))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-help-content"
  }, filteredSections.length === 0 ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-help-empty"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-search"
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('No help articles found.', 'commandify')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    className: "commandify-help-clear-search",
    onClick: () => setSearchQuery('')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Clear search', 'commandify'))) : filteredSections.map(section => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    key: section.id,
    className: `commandify-help-section ${expandedSections.includes(section.id) ? 'is-expanded' : ''}`
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    className: "commandify-help-section-header",
    onClick: () => toggleSection(section.id)
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-help-section-icon"
  }, section.icon), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-help-section-title"
  }, section.title), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-help-section-count"
  }, section.items.length), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-help-section-toggle"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-arrow-down-alt2"
  }))), expandedSections.includes(section.id) && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-help-section-content"
  }, section.items.map((item, index) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    key: index,
    className: "commandify-help-item"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h4", null, item.title), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", null, item.content))))))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-help-footer"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Need more help?', 'commandify'), ' ', (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("a", {
    href: "https://wprigel.com/commandify/docs",
    target: "_blank",
    rel: "noopener noreferrer"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Visit Documentation', 'commandify'))))));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (HelpPanel);

/***/ }),

/***/ "./assets/src/components/SearchInput.jsx":
/*!***********************************************!*\
  !*** ./assets/src/components/SearchInput.jsx ***!
  \***********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);


function formatTime(ms) {
  if (typeof ms !== 'number' || !isFinite(ms) || ms < 0) {
    return '';
  }

  // Always show milliseconds
  const decimals = ms < 10 ? 2 : ms < 100 ? 1 : 0;
  return `${ms.toFixed(decimals)}ms`;
}
function SearchInput({
  value,
  onChange,
  placeholder,
  disabled,
  searchTime,
  searching
}) {
  const inputRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (!inputRef.current) {
      return;
    }
    if (disabled) {
      inputRef.current.blur();
      return;
    }
    inputRef.current.focus();
  }, [disabled]);
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-search"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-search"
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    ref: inputRef,
    type: "text",
    value: value,
    onChange: e => onChange(e.target.value),
    placeholder: placeholder,
    className: "commandify-search-input",
    role: "combobox",
    "aria-autocomplete": "list",
    "aria-expanded": true,
    disabled: disabled,
    name: "commandify-input-name"
  }), searching ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-search-loading",
    "aria-live": "polite"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-update spin"
  })) : (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-search-time",
    "aria-live": "polite"
  }, formatTime(searchTime)));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (SearchInput);

/***/ }),

/***/ "./assets/src/components/SkeletonLoader.jsx":
/*!**************************************************!*\
  !*** ./assets/src/components/SkeletonLoader.jsx ***!
  \**************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);

/**
 * Skeleton Loader Component
 * Shows placeholder content while commands are loading
 * Provides better UX than a simple spinner
 */

function SkeletonCommandItem() {
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-command commandify-skeleton"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-command-icon"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-skeleton-icon"
  })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-command-content"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-skeleton-title"
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-skeleton-description"
  })));
}
function SkeletonLoader({
  count = 5
}) {
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-results commandify-skeleton-container"
  }, Array.from({
    length: count
  }).map((_, index) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(SkeletonCommandItem, {
    key: index
  })));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (SkeletonLoader);

/***/ }),

/***/ "./assets/src/components/Toast.jsx":
/*!*****************************************!*\
  !*** ./assets/src/components/Toast.jsx ***!
  \*****************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Toast: () => (/* binding */ Toast),
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);


function Toast({
  toast,
  onClose
}) {
  const {
    id,
    message,
    type
  } = toast;
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, 4000);
    return () => clearTimeout(timer);
  }, [id, onClose]);
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: `commandify-toast commandify-toast-${type}`
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-toast-icon"
  }, type === 'success' && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-yes-alt"
  }), type === 'error' && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-dismiss"
  }), type === 'info' && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-info"
  })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-toast-message"
  }, message), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    className: "commandify-toast-close",
    onClick: () => onClose(id),
    "aria-label": "Close notification"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-no-alt"
  })));
}
function ToastContainer({
  toasts,
  onClose
}) {
  if (toasts.length === 0) {
    return null;
  }
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-toast-container"
  }, toasts.map(toast => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Toast, {
    key: toast.id,
    toast: toast,
    onClose: onClose
  })));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ToastContainer);


/***/ }),

/***/ "./assets/src/hooks/useCommands.js":
/*!*****************************************!*\
  !*** ./assets/src/hooks/useCommands.js ***!
  \*****************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__);

function useCommands() {
  const [commands, setCommands] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [loading, setLoading] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(true); // Start as loading
  const [error, setError] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(null);

  // Get commands from global object (passed via wp_localize_script)
  const loadCommands = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    if (window.commandifyData && window.commandifyData.commands && Array.isArray(window.commandifyData.commands)) {
      setCommands([...window.commandifyData.commands]); // Create new array reference to trigger re-render
      setLoading(false);
      setError(null);
    } else {
      // Commands not ready yet - keep loading
      setLoading(true);
      setError(null);
    }
  }, []);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    // Load commands initially
    loadCommands();

    // Retry if commands are not immediately available (race condition with script loading)
    let retryTimeout;
    if (!window.commandifyData?.commands || !Array.isArray(window.commandifyData.commands)) {
      retryTimeout = setTimeout(() => {
        loadCommands();
      }, 200);
    }

    // Listen for toggle updates to refresh commands
    const handleToggleUpdate = event => {
      // Update the specific command in window.commandifyData.commands if event detail is provided
      if (event.detail && event.detail.command_id && window.commandifyData?.commands) {
        const cmdIndex = window.commandifyData.commands.findIndex(c => c.id === event.detail.command_id);
        if (cmdIndex !== -1) {
          // Update the command state
          window.commandifyData.commands[cmdIndex].toggle_state = event.detail.new_state;
          window.commandifyData.commands[cmdIndex].state_label = event.detail.new_state ? 'ON' : 'OFF';
        }
      }
      // Reload commands to trigger re-render
      loadCommands();
    };
    window.addEventListener('commandify-toggle-updated', handleToggleUpdate);

    // Also listen for setting updates
    const handleSettingUpdate = event => {
      if (event.detail && event.detail.setting_id && window.commandifyData?.commands) {
        const cmdIndex = window.commandifyData.commands.findIndex(c => c.id === event.detail.setting_id);
        if (cmdIndex !== -1 && window.commandifyData.commands[cmdIndex].setting) {
          window.commandifyData.commands[cmdIndex].setting.current_value = event.detail.new_value;
          if (window.commandifyData.commands[cmdIndex].setting.field_type === 'toggle') {
            window.commandifyData.commands[cmdIndex].toggle_state = event.detail.new_value;
            window.commandifyData.commands[cmdIndex].state_label = event.detail.new_value ? 'ON' : 'OFF';
          }
        }
      }
      loadCommands();
    };
    window.addEventListener('commandify-setting-updated', handleSettingUpdate);
    return () => {
      if (retryTimeout) {
        clearTimeout(retryTimeout);
      }
      window.removeEventListener('commandify-toggle-updated', handleToggleUpdate);
      window.removeEventListener('commandify-setting-updated', handleSettingUpdate);
    };
  }, [loadCommands]);

  // Check if commands are ready (loaded and not empty)
  const isReady = !loading && commands.length > 0 && Array.isArray(window.commandifyData?.commands);
  return {
    commands,
    loading,
    error,
    isReady
  };
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (useCommands);

/***/ }),

/***/ "./assets/src/hooks/useDebounce.js":
/*!*****************************************!*\
  !*** ./assets/src/hooks/useDebounce.js ***!
  \*****************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__);

function useDebounce(value, delay = 150) {
  const [debouncedValue, setDebouncedValue] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(value);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (useDebounce);

/***/ }),

/***/ "./assets/src/hooks/useKeyboard.js":
/*!*****************************************!*\
  !*** ./assets/src/hooks/useKeyboard.js ***!
  \*****************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__);

function useKeyboard(bindings, enabled = true) {
  const lastKeyPressRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useRef)({}); // Track last key press time for double-tap detection

  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!enabled) {
      return;
    }
    const handleKeyDown = event => {
      // Don't intercept if user is typing in an input field, textarea, or contenteditable element
      // UNLESS it's a modifier combo (like Cmd+K) - those should work even when typing
      const target = event.target;
      const isEditable = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable || target.closest && target.closest('[contenteditable="true"]'));

      // Check if this is a modifier combo (Cmd/Ctrl/Alt + key)
      const hasModifier = event.metaKey || event.ctrlKey || event.altKey;

      // If user is typing in an editable field and it's NOT a modifier combo, don't intercept
      if (isEditable && !hasModifier) {
        return;
      }
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;

      // Handle double-tap shortcuts (e.g., "shift+shift", "cmd+cmd", "ctrl+ctrl", "alt+alt")
      for (const [combo, handler] of Object.entries(bindings)) {
        const keys = combo.toLowerCase().split('+').map(k => k.trim());

        // Check if this is a double-tap shortcut (same key twice)
        if (keys.length === 2 && keys[0] === keys[1]) {
          const doubleTapKey = keys[0];
          let isDoubleTap = false;
          let keyPressed = false;

          // Determine which key was pressed
          if (doubleTapKey === 'shift' && event.shiftKey && event.key === 'Shift') {
            keyPressed = true;
          } else if (doubleTapKey === 'cmd' && event.metaKey && (event.key === 'Meta' || event.key === 'OS')) {
            keyPressed = true;
          } else if (doubleTapKey === 'ctrl' && event.ctrlKey && event.key === 'Control') {
            keyPressed = true;
          } else if (doubleTapKey === 'alt' && event.altKey && (event.key === 'Alt' || event.key === 'Option')) {
            keyPressed = true;
          } else if (doubleTapKey === 'mod') {
            // mod = Cmd on Mac, Ctrl on Windows/Linux
            if (isMac && event.metaKey && (event.key === 'Meta' || event.key === 'OS')) {
              keyPressed = true;
            } else if (!isMac && event.ctrlKey && event.key === 'Control') {
              keyPressed = true;
            }
          }
          if (keyPressed) {
            const now = Date.now();
            const lastPress = lastKeyPressRef.current[doubleTapKey];
            const doubleTapDelay = 400; // 400ms window for double-tap

            if (lastPress && now - lastPress < doubleTapDelay) {
              // Double-tap detected!
              isDoubleTap = true;
              lastKeyPressRef.current[doubleTapKey] = 0; // Reset to prevent triple-tap
            } else {
              // First tap - record timestamp
              lastKeyPressRef.current[doubleTapKey] = now;
            }
            if (isDoubleTap) {
              event.preventDefault();
              event.stopPropagation();
              event.stopImmediatePropagation();
              handler(event);
              return; // Exit early, double-tap handled
            } else {
              continue; // Wait for second tap
            }
          }
        }
      }

      // Handle regular shortcuts
      for (const [combo, handler] of Object.entries(bindings)) {
        const keys = combo.toLowerCase().split('+').map(k => k.trim());

        // Skip double-tap shortcuts (already handled above)
        if (keys.length === 2 && keys[0] === keys[1]) {
          continue;
        }

        // Separate modifiers from the main key
        const modifiers = keys.filter(key => key === 'mod' || key === 'ctrl' || key === 'alt' || key === 'shift');
        const mainKey = keys.find(key => key !== 'mod' && key !== 'ctrl' && key !== 'alt' && key !== 'shift');

        // Check required modifiers are pressed
        let modifiersMatch = true;

        // Check mod (Cmd on Mac, Ctrl on Windows/Linux)
        if (modifiers.includes('mod')) {
          modifiersMatch = modifiersMatch && (isMac ? event.metaKey : event.ctrlKey);
        }

        // Check ctrl (explicit Ctrl key)
        if (modifiers.includes('ctrl')) {
          modifiersMatch = modifiersMatch && event.ctrlKey;
        }

        // Check alt (Option on Mac, Alt on Windows/Linux)
        // On Mac, Option key should trigger event.altKey, but use getModifierState as fallback
        if (modifiers.includes('alt')) {
          // Use getModifierState which is more reliable, especially on Mac
          const altPressed = event.getModifierState && event.getModifierState('Alt') || event.altKey;
          modifiersMatch = modifiersMatch && altPressed;
        }

        // Check shift
        if (modifiers.includes('shift')) {
          modifiersMatch = modifiersMatch && event.shiftKey;
        }

        // Check main key - use event.code for reliable matching, especially on Mac with Option
        let mainKeyMatches = true;
        if (mainKey) {
          // Convert event.code to match our key format
          // event.code is like "KeyP", "KeyK", "Space", "Digit1", etc.
          let codeKey = '';
          if (event.code) {
            codeKey = event.code.toLowerCase().replace(/^key/, '').replace(/^digit/, '').replace(/^numpad/, '');
          }

          // Also check event.key as fallback (but be careful on Mac with Option)
          const keyValue = event.key ? event.key.toLowerCase() : '';

          // Handle special keys
          if (mainKey === 'space') {
            mainKeyMatches = codeKey === 'space' || keyValue === ' ' || keyValue === 'space';
          } else {
            // On Mac with Option, event.key might be a special character
            // So prioritize event.code which is more reliable
            if (isMac && event.altKey) {
              // Use code primarily, but also check key as fallback
              mainKeyMatches = codeKey === mainKey;
            } else {
              // Match either by code or by key value
              mainKeyMatches = codeKey === mainKey || keyValue === mainKey;
            }
          }
        }

        // All conditions must match
        if (modifiersMatch && mainKeyMatches) {
          // Prevent default and stop propagation to prevent other handlers (like Elementor) from intercepting
          event.preventDefault();
          event.stopPropagation();
          event.stopImmediatePropagation();
          handler(event);
          break;
        }
      }
    };

    // Use capture phase (true) to catch events before Elementor and other handlers
    // This ensures our handler runs first, especially in Elementor editor
    document.addEventListener('keydown', handleKeyDown, true);

    // Also listen to events inside Elementor's preview iframe
    // Elementor uses an iframe for the preview, and keyboard events inside it won't bubble to main document
    let iframeCleanup = null;
    const setupIframeListener = () => {
      // Check if Elementor preview iframe exists
      const previewIframe = document.getElementById('elementor-preview-iframe');
      if (previewIframe && previewIframe.contentWindow && previewIframe.contentWindow.document) {
        try {
          const iframeDoc = previewIframe.contentWindow.document;
          iframeDoc.addEventListener('keydown', handleKeyDown, true);
          iframeCleanup = () => {
            iframeDoc.removeEventListener('keydown', handleKeyDown, true);
          };
        } catch (e) {
          // Cross-origin iframe or not ready yet - ignore
        }
      }
    };

    // Try to setup iframe listener immediately
    setupIframeListener();

    // Also try after a short delay in case iframe loads later
    const iframeTimeout = setTimeout(setupIframeListener, 500);

    // Watch for iframe being added dynamically
    const observer = new MutationObserver(() => {
      if (!iframeCleanup) {
        setupIframeListener();
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      clearTimeout(iframeTimeout);
      observer.disconnect();
      if (iframeCleanup) {
        iframeCleanup();
      }
    };
  }, [bindings, enabled]);
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (useKeyboard);

/***/ }),

/***/ "./assets/src/hooks/useSearch.js":
/*!***************************************!*\
  !*** ./assets/src/hooks/useSearch.js ***!
  \***************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _useDebounce__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./useDebounce */ "./assets/src/hooks/useDebounce.js");
/* harmony import */ var _utils_searchIndexBuilder__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../utils/searchIndexBuilder */ "./assets/src/utils/searchIndexBuilder.js");
/* harmony import */ var _utils_fuzzySearch__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../utils/fuzzySearch */ "./assets/src/utils/fuzzySearch.js");





/**
 * Generate stable key for commands based on search-relevant properties only
 * This prevents unnecessary search index rebuilds when non-search properties change
 * (e.g., toggle_state, setting.current_value, state_label)
 *
 * @param {Array} commands - Commands array
 * @returns {string} Stable key that only changes when search-relevant properties change
 */
function getCommandsIndexKey(commands) {
  if (!Array.isArray(commands) || commands.length === 0) {
    return '0';
  }

  // Create hash from search-relevant properties only:
  // - id, title, description, category (indexed in searchData)
  // - aliases, synonyms, keywords (indexed in searchData)
  // Excludes: toggle_state, state_label, setting.current_value, icon, callback, priority
  return commands.map(cmd => {
    const parts = [cmd.id || '', cmd.title || '', cmd.description || '', cmd.category || '', Array.isArray(cmd.aliases) ? cmd.aliases.join(',') : '', Array.isArray(cmd.synonyms) ? cmd.synonyms.join(',') : '', Array.isArray(cmd.keywords) ? cmd.keywords.join(',') : ''];
    return parts.join('|');
  }).join('::');
}
function useSearch(query, commands, debounceDelay = 150) {
  const [results, setResults] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(commands);
  const [searchTime, setSearchTime] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(0);
  const debouncedQuery = (0,_useDebounce__WEBPACK_IMPORTED_MODULE_1__["default"])(query, debounceDelay);
  const sortedCommands = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    if (!Array.isArray(commands)) {
      return [];
    }
    return [...commands].sort((a, b) => {
      const priorityA = typeof a.priority === 'number' ? a.priority : 0;
      const priorityB = typeof b.priority === 'number' ? b.priority : 0;
      if (priorityA === priorityB) {
        return (a.title || '').localeCompare(b.title || '');
      }
      return priorityB - priorityA;
    });
  }, [commands]);

  // Build search index for fuzzy search (only when enabled)
  // Memoized: only rebuilds when search-relevant properties change
  // Uses stable index key to prevent rebuilds on toggle/setting updates
  const commandsIndexKey = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => getCommandsIndexKey(sortedCommands), [sortedCommands]);

  // Use ref-based cache for explicit control and to avoid stale data
  // Cache stores searchData separately to avoid stale command properties (toggle_state, etc.)
  const searchDataCacheRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useRef)({
    key: null,
    searchDataMap: null // Map of command.id -> searchData
  });
  const indexedCommands = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    if (!Array.isArray(sortedCommands) || sortedCommands.length === 0) {
      return [];
    }
    const start = performance.now();
    let searchDataMap;

    // Check if we can reuse cached searchData
    if (searchDataCacheRef.current.key === commandsIndexKey && searchDataCacheRef.current.searchDataMap !== null) {
      // Cache hit - reuse searchData but attach to fresh commands
      searchDataMap = searchDataCacheRef.current.searchDataMap;
      if (window.commandifyData?.debug) {
        // eslint-disable-next-line no-console
        console.log(`[Commandify] Search index cache hit (key: ${commandsIndexKey.substring(0, 20)}...)`);
      }
    } else {
      // Cache miss - build new searchData
      const indexed = (0,_utils_searchIndexBuilder__WEBPACK_IMPORTED_MODULE_2__.buildSearchIndex)(sortedCommands);
      searchDataMap = new Map();
      indexed.forEach(cmd => {
        if (cmd.id && cmd.searchData) {
          searchDataMap.set(cmd.id, cmd.searchData);
        }
      });

      // Update cache
      searchDataCacheRef.current = {
        key: commandsIndexKey,
        searchDataMap
      };
      const duration = performance.now() - start;
      if (window.commandifyData?.debug) {
        // eslint-disable-next-line no-console
        console.log(`[Commandify] Search index built in ${duration.toFixed(2)}ms for ${sortedCommands.length} commands`);
      }
    }

    // Always attach searchData to the LATEST command objects to avoid stale toggle_state
    return sortedCommands.map(command => {
      const searchData = searchDataMap.get(command.id);
      if (searchData) {
        return {
          ...command,
          searchData
        };
      }
      return command;
    });
    // Note: We intentionally spread command here to create a new reference
    // This ensures React detects changes when toggle_state is mutated
    // Depend on both commandsIndexKey and sortedCommands
    // commandsIndexKey: stable key based on search-relevant properties only
    // sortedCommands: ensures useMemo triggers to run cache check
    // Cache check prevents rebuilds when commandsIndexKey is unchanged (toggle/setting updates)
  }, [commandsIndexKey, sortedCommands]);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!debouncedQuery) {
      // For empty queries, still use fuzzy search to apply context boost
      const commandsToUse = (0,_utils_fuzzySearch__WEBPACK_IMPORTED_MODULE_3__.searchCommands)('', indexedCommands); // Empty query applies context boost
      setResults(commandsToUse);
      setSearchTime(0);
      return;
    }

    // Special queries that should bypass search and let filters handle them
    const specialQueries = [debouncedQuery.trim().startsWith('>'),
    // Namespace mode
    debouncedQuery.trim().toLowerCase().startsWith('toggle') // Toggle prefix
    ];
    if (specialQueries.some(Boolean)) {
      // Don't filter - return all commands so filters can process them
      setResults(indexedCommands);
      setSearchTime(0);
      return;
    }
    const start = performance.now();

    // Use fuzzy search algorithm
    const filtered = (0,_utils_fuzzySearch__WEBPACK_IMPORTED_MODULE_3__.searchCommands)(debouncedQuery, indexedCommands);
    const duration = performance.now() - start;
    setResults(filtered);
    setSearchTime(duration);
  }, [debouncedQuery, sortedCommands, indexedCommands]);
  return {
    results,
    searching: false,
    searchTime
  };
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (useSearch);

/***/ }),

/***/ "./assets/src/hooks/useToast.js":
/*!**************************************!*\
  !*** ./assets/src/hooks/useToast.js ***!
  \**************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__);

let toastId = 0;
function useToast() {
  const [toasts, setToasts] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const addToast = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useCallback)((message, type = 'success', duration = 4000) => {
    const id = ++toastId;
    const toast = {
      id,
      message,
      type
    };
    setToasts(prev => [...prev, toast]);
    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
    return id;
  }, []);
  const removeToast = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useCallback)(id => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);
  const success = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useCallback)((message, duration) => {
    return addToast(message, 'success', duration);
  }, [addToast]);
  const error = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useCallback)((message, duration) => {
    return addToast(message, 'error', duration);
  }, [addToast]);
  const info = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useCallback)((message, duration) => {
    return addToast(message, 'info', duration);
  }, [addToast]);
  return {
    toasts,
    addToast,
    removeToast,
    success,
    error,
    info
  };
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (useToast);

/***/ }),

/***/ "./assets/src/styles/main.scss":
/*!*************************************!*\
  !*** ./assets/src/styles/main.scss ***!
  \*************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
// extracted by mini-css-extract-plugin


/***/ }),

/***/ "./assets/src/utils/fuzzySearch.js":
/*!*****************************************!*\
  !*** ./assets/src/utils/fuzzySearch.js ***!
  \*****************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   calculateContextBoost: () => (/* binding */ calculateContextBoost),
/* harmony export */   searchCommands: () => (/* binding */ searchCommands)
/* harmony export */ });
/* harmony import */ var _searchAliases__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./searchAliases */ "./assets/src/utils/searchAliases.js");
/**
 * Fuzzy Search Algorithm
 *
 * Core search algorithm with scoring and matching
 * Phase 1: Basic scoring (exact, alias, acronym, word start, contains)
 * Phase 5: Synonym matching for natural language search
 * Uses command.aliases and command.synonyms from command objects
 *
 * @package Commandify
 */



/**
 * Calculate context relevance boost for a command
 * Phase 8: Context-aware scoring based on current screen/page
 * @param {Object} command - Command object
 * @param {Object} context - Current context from window.commandifyData
 * @returns {number} Context boost (0-15 points)
 */
function calculateContextBoost(command, context) {
  if (!context || !command) {
    return 0;
  }
  let boost = 0;
  const {
    currentScreen,
    postType,
    adminPage,
    isBlockEditor
  } = context;

  // 1. Post type context matching
  if (postType) {
    // Boost commands related to current post type
    const titleLower = (command.title || '').toLowerCase();
    const categoryLower = (command.category || '').toLowerCase();
    if ('post' === postType) {
      if (titleLower.includes('post') || categoryLower.includes('post')) {
        boost += 10;
      }
    } else if ('page' === postType) {
      if (titleLower.includes('page') || categoryLower.includes('page')) {
        boost += 10;
      }
    } else {
      // Custom post type
      if (titleLower.includes(postType) || categoryLower.includes(postType)) {
        boost += 10;
      }
    }

    // Boost general post-related actions when editing any post
    if (currentScreen && currentScreen.includes('-edit')) {
      if (titleLower.includes('publish') || titleLower.includes('save') || titleLower.includes('preview') || titleLower.includes('trash')) {
        boost += 8;
      }
    }
  }

  // 2. Admin page context matching (high boost to override priority)
  if (adminPage) {
    const titleLower = (command.title || '').toLowerCase();
    if (adminPage.includes('plugins') && titleLower.includes('plugin')) {
      boost += 150;
    } else if (adminPage.includes('themes') && titleLower.includes('theme')) {
      boost += 150;
    } else if (adminPage.includes('users') && titleLower.includes('user')) {
      boost += 150;
    } else if (adminPage.includes('options') && titleLower.includes('settings')) {
      boost += 150;
    } else if (adminPage.includes('upload') && titleLower.includes('media')) {
      boost += 150;
    } else if (adminPage.includes('edit-comments') && titleLower.includes('comment')) {
      boost += 150;
    }
  }

  // 3. Screen context matching
  if (currentScreen) {
    const titleLower = (command.title || '').toLowerCase();
    const categoryLower = (command.category || '').toLowerCase();

    // Dashboard screen
    if (currentScreen.includes('dashboard')) {
      if (titleLower.includes('dashboard') || categoryLower.includes('dashboard')) {
        boost += 10;
      }
    }

    // Tools screen
    if (currentScreen.includes('tools')) {
      if (titleLower.includes('tools') || categoryLower.includes('tools')) {
        boost += 10;
      }
    }

    // Settings screens
    if (currentScreen.includes('settings') || currentScreen.includes('options')) {
      if (titleLower.includes('settings') || categoryLower.includes('settings')) {
        boost += 10;
      }
    }
  }

  // 4. Block editor context
  if (isBlockEditor) {
    const titleLower = (command.title || '').toLowerCase();
    if (titleLower.includes('editor') || titleLower.includes('block')) {
      boost += 8;
    }
  }

  // Cap maximum context boost at 200 points
  const finalBoost = Math.min(200, boost);
  return finalBoost;
}

/**
 * Search commands with fuzzy matching
 * @param {string} query - Search query
 * @param {Array} commands - Indexed commands with searchData
 * @returns {Array} Filtered and sorted commands
 */
function searchCommands(query, commands) {
  // Phase 8: Get context for context-aware scoring
  const context = window.commandifyData || {};

  // Handle empty query: return commands sorted by priority + context
  if (!query || query.trim() === '') {
    return commands.filter(cmd => !cmd.hide?.()).map(cmd => {
      // Phase 8: Apply context boost even for empty queries
      const contextBoost = calculateContextBoost(cmd, context);
      return {
        ...cmd,
        contextBoost,
        effectivePriority: (typeof cmd.priority === 'number' ? cmd.priority : 0) + contextBoost
      };
    }).sort((a, b) => {
      // Sort by effective priority (priority + context boost)
      if (a.effectivePriority !== b.effectivePriority) {
        return b.effectivePriority - a.effectivePriority;
      }
      // Alphabetically if same priority
      return (a.title || '').localeCompare(b.title || '');
    });
  }

  // Handle special queries that bypass fuzzy search
  const trimmedQuery = query.trim();
  const specialQueries = [trimmedQuery.startsWith('>'),
  // Namespace mode
  trimmedQuery.toLowerCase().startsWith('toggle') // Toggle prefix
  ];
  if (specialQueries.some(Boolean)) {
    // Return all commands (filters will handle them)
    return commands.filter(cmd => !cmd.hide?.());
  }
  const queryLower = trimmedQuery.toLowerCase();
  const results = [];
  const MAX_RESULTS = 50; // Limit results for performance

  // Early termination: If query is very short, use simpler matching
  if (queryLower.length <= 1) {
    // For single character, only match word starts
    commands.forEach(command => {
      if (command.hide?.()) {
        return;
      }
      if (!command.searchData) {
        return;
      }
      const wordStartMatch = command.searchData.wordStarts.some(w => w.startsWith(queryLower));
      if (wordStartMatch) {
        // Phase 8: Apply context boost even for single character queries
        const contextBoost = calculateContextBoost(command, context);
        const finalScore = 80 + contextBoost;
        results.push({
          ...command,
          matchScore: finalScore,
          matchType: 'word-start',
          contextBoost // Store for debugging
        });
      }
    });
    return results.sort((a, b) => b.matchScore - a.matchScore).slice(0, MAX_RESULTS);
  }

  // Full fuzzy search for longer queries
  commands.forEach(command => {
    if (command.hide?.()) {
      return;
    }
    if (!command.searchData) {
      // Fallback to basic matching if searchData missing
      const titleLower = (command.title || '').toLowerCase();
      if (titleLower.includes(queryLower)) {
        results.push({
          ...command,
          matchScore: 50,
          matchType: 'contains'
        });
      }
      return;
    }
    const matchResult = calculateMatchScore(queryLower, command);
    if (matchResult.score > 0) {
      // Phase 8: Apply context boost to matched commands
      const contextBoost = calculateContextBoost(command, context);
      const finalScore = matchResult.score + contextBoost;
      results.push({
        ...command,
        matchScore: finalScore,
        matchType: matchResult.type,
        contextBoost // Store for debugging
      });
    }
  });

  // Sort by score (highest first), then by priority, then alphabetically
  const sorted = results.sort((a, b) => {
    if (b.matchScore !== a.matchScore) {
      return b.matchScore - a.matchScore;
    }
    // Secondary sort by priority
    const priorityA = typeof a.priority === 'number' ? a.priority : 0;
    const priorityB = typeof b.priority === 'number' ? b.priority : 0;
    if (priorityA !== priorityB) {
      return priorityB - priorityA;
    }
    // Tertiary sort alphabetically
    return (a.title || '').localeCompare(b.title || '');
  }).slice(0, MAX_RESULTS);
  return sorted;
}

/**
 * Calculate match score for a command against a query
 * Phase 1: Exact, alias, acronym, word start, contains
 * Phase 9: Multi-word query support - all words must match
 * @param {string} query - Search query (lowercase, trimmed)
 * @param {Object} command - Command object with searchData
 * @returns {{score: number, type: string}} Match result with score and type
 */
function calculateMatchScore(query, command) {
  // Validate inputs
  if (!command || !command.searchData) {
    return {
      score: 0,
      type: 'none'
    };
  }
  const {
    searchData
  } = command;

  // Phase 9: Split query into words for multi-word search
  const queryWords = query.split(/\s+/).filter(w => w.length > 0);
  const isSingleWord = queryWords.length === 1;

  // For single-word queries, use existing logic
  if (isSingleWord) {
    return calculateSingleWordMatch(query, command, searchData);
  }

  // For multi-word queries, all words must match
  return calculateMultiWordMatch(queryWords, command, searchData, query);
}

/**
 * Calculate match score for single-word queries
 * @param {string} query - Search query (lowercase, trimmed)
 * @param {Object} command - Command object
 * @param {Object} searchData - Pre-built search data
 * @returns {{score: number, type: string}} Match result
 */
function calculateSingleWordMatch(query, command, searchData) {
  let bestScore = 0;
  let matchType = 'none';

  // 1. Exact title match (100 points) - Highest priority
  if (searchData.titleLower === query) {
    return {
      score: 100,
      type: 'exact'
    };
  }

  // 2. Command alias match (95 points) - Very high priority
  // Check if query matches any of the command's defined aliases
  if (searchData.aliases && searchData.aliases.includes(query)) {
    return {
      score: 95,
      type: 'alias'
    };
  }

  // 3. Exact acronym match (90 points)
  if (searchData.acronyms && searchData.acronyms.includes(query)) {
    bestScore = 90;
    matchType = 'acronym-exact';
  }

  // 4. Acronym starts with query (85 points)
  if (searchData.acronyms) {
    const acronymPartial = searchData.acronyms.find(a => a.startsWith(query));
    if (acronymPartial && 85 > bestScore) {
      bestScore = 85;
      matchType = 'acronym-partial';
    }
  }

  // 5. Word start match (80 points)
  if (searchData.wordStarts) {
    const wordStartMatch = searchData.wordStarts.some(w => w.startsWith(query));
    if (wordStartMatch && 80 > bestScore) {
      bestScore = 80;
      matchType = 'word-start';
    }
  }

  // Phase 5: Synonym matching (75 points)
  // Check if query is a synonym for any word in the command title
  if (searchData.wordStarts && 75 > bestScore) {
    const synonymMatch = searchData.wordStarts.some(titleWord => {
      // Check if this title word has synonyms defined
      if (_searchAliases__WEBPACK_IMPORTED_MODULE_0__.SYNONYM_PATTERNS[titleWord]) {
        // Check if the query matches any of the synonyms
        return _searchAliases__WEBPACK_IMPORTED_MODULE_0__.SYNONYM_PATTERNS[titleWord].includes(query);
      }
      return false;
    });
    if (synonymMatch) {
      bestScore = 75;
      matchType = 'synonym';
    }
  }

  // 6. Title contains query (70 points)
  if (searchData.titleLower && searchData.titleLower.includes(query) && 70 > bestScore) {
    bestScore = 70;
    matchType = 'contains';
  }

  // Phase 9: Keywords matching (65 points)
  // Check if query matches any keywords
  if (searchData.keywords && searchData.keywords.length > 0 && 65 > bestScore) {
    const keywordExactMatch = searchData.keywords.some(k => k === query);
    const keywordStartsWith = searchData.keywords.some(k => k.startsWith(query));
    const keywordContains = searchData.keywords.some(k => k.includes(query));
    if (keywordExactMatch) {
      bestScore = 65;
      matchType = 'keyword-exact';
    } else if (keywordStartsWith && 64 > bestScore) {
      bestScore = 64;
      matchType = 'keyword-starts';
    } else if (keywordContains && 63 > bestScore) {
      bestScore = 63;
      matchType = 'keyword-contains';
    }
  }

  // Phase 7: Fuzzy character matching (40-65 points)
  // Only activate if no good match found yet (score < 70)
  // This handles typos and partial matches
  if (bestScore < 70 && query.length >= 3) {
    // Check against title
    const titleSimilarity = calculateSimilarity(query, searchData.titleLower);
    if (titleSimilarity > 0.6) {
      // Require at least 60% similarity
      const fuzzyScore = Math.round(40 + titleSimilarity * 25); // 40-65 points
      if (fuzzyScore > bestScore) {
        bestScore = fuzzyScore;
        matchType = 'fuzzy';
      }
    }

    // Also check against individual words for better partial matching
    if (bestScore < 70 && searchData.wordStarts) {
      for (const word of searchData.wordStarts) {
        const wordSimilarity = calculateSimilarity(query, word);
        if (wordSimilarity > 0.7) {
          // Higher threshold for single words
          const fuzzyScore = Math.round(40 + wordSimilarity * 25);
          if (fuzzyScore > bestScore) {
            bestScore = fuzzyScore;
            matchType = 'fuzzy';
          }
        }
      }
    }
  }

  // Phase 9: Description matching (35 points) - Lowest priority
  // Only match if nothing better found
  if (searchData.descriptionWords && searchData.descriptionWords.length > 0 && 35 > bestScore) {
    const descriptionMatch = searchData.descriptionWords.some(w => w.includes(query) || query.includes(w));
    if (descriptionMatch) {
      bestScore = 35;
      matchType = 'description';
    }
  }

  // Phase 9: Category matching (30 points) - Lowest priority
  // Only match if nothing better found
  if (searchData.category && 30 > bestScore) {
    if (searchData.category === query) {
      bestScore = 32;
      matchType = 'category-exact';
    } else if (searchData.category.includes(query)) {
      bestScore = 30;
      matchType = 'category-contains';
    }
  }

  // 8. Boost by command priority (if set) - Only boost non-perfect matches
  if (bestScore > 0 && bestScore < 95 && typeof command.priority === 'number') {
    const priorityBoost = Math.min(5, command.priority * 0.1); // Cap boost at 5 points
    bestScore = Math.min(94, bestScore + priorityBoost); // Ensure doesn't exceed priority-alias threshold
  }
  return {
    score: bestScore,
    type: matchType
  };
}

/**
 * Calculate match score for multi-word queries
 * Phase 9: All query words must match somewhere in the command
 * @param {Array<string>} queryWords - Array of query words
 * @param {Object} command - Command object
 * @param {Object} searchData - Pre-built search data
 * @param {string} fullQuery - Full query string for phrase matching
 * @returns {{score: number, type: string}} Match result
 */
function calculateMultiWordMatch(queryWords, command, searchData, fullQuery) {
  // Check if full phrase matches first (highest priority)
  if (searchData.titleLower === fullQuery) {
    return {
      score: 100,
      type: 'exact'
    };
  }
  if (searchData.aliases && searchData.aliases.includes(fullQuery)) {
    return {
      score: 95,
      type: 'alias'
    };
  }

  // For each word, find where it matches
  const wordMatches = queryWords.map(word => {
    return findWordMatch(word, searchData, command);
  });

  // If ANY word doesn't match, exclude this command
  if (wordMatches.some(m => m.score === 0)) {
    return {
      score: 0,
      type: 'none'
    };
  }

  // Calculate combined score based on where words matched
  let totalScore = 0;
  let matchType = 'multi-word';

  // Count matches by location
  const titleMatches = wordMatches.filter(m => m.location === 'title').length;
  const keywordMatches = wordMatches.filter(m => m.location === 'keyword').length;
  const descriptionMatches = wordMatches.filter(m => m.location === 'description').length;

  // Scoring strategy:
  // - All words in title: 85 points (high priority)
  // - Mix of title + keywords: 75 points
  // - Any word in description: Lower score significantly
  if (titleMatches === queryWords.length) {
    // All words found in title
    totalScore = 85;
    matchType = 'multi-word-title';

    // Bonus if title contains the full phrase
    if (searchData.titleLower.includes(fullQuery)) {
      totalScore = 90;
      matchType = 'multi-word-phrase';
    }

    // Phase 9: Boost default WordPress post types over custom post types
    // When searching "new post", prioritize "Posts → Add post" over "Musing → Add new"
    const titleLower = searchData.titleLower;
    const isDefaultPostType = titleLower.includes('posts →') || titleLower.includes('pages →') || titleLower.includes('→ post') || titleLower.includes('→ page');
    if (isDefaultPostType) {
      // Check if query contains default post type keywords
      const queryHasPostType = queryWords.includes('post') || queryWords.includes('page');
      if (queryHasPostType) {
        totalScore += 10; // Boost default post types
      }
    }
  } else if (titleMatches > 0 && keywordMatches > 0) {
    // Words split between title and keywords
    totalScore = 75;
    matchType = 'multi-word-mixed';
  } else if (keywordMatches === queryWords.length) {
    // All words in keywords
    totalScore = 70;
    matchType = 'multi-word-keywords';
  } else if (descriptionMatches > 0) {
    // Some words only in description - very low priority
    totalScore = 38;
    matchType = 'multi-word-description';
  } else {
    // Fallback - at least all words matched somewhere
    totalScore = 60;
    matchType = 'multi-word-mixed';
  }

  // Apply priority boost (small)
  if (totalScore > 0 && totalScore < 95 && typeof command.priority === 'number') {
    const priorityBoost = Math.min(5, command.priority * 0.1);
    totalScore = Math.min(94, totalScore + priorityBoost);
  }
  return {
    score: totalScore,
    type: matchType
  };
}

/**
 * Find best match location for a single word
 * @param {string} word - Single query word
 * @param {Object} searchData - Pre-built search data
 * @param {Object} command - Command object
 * @returns {{score: number, location: string}} Match info
 */
function findWordMatch(word, searchData, command) {
  // Check title (highest priority)
  if (searchData.titleLower && searchData.titleLower.includes(word)) {
    return {
      score: 80,
      location: 'title'
    };
  }

  // Check word starts
  if (searchData.wordStarts && searchData.wordStarts.some(w => w.startsWith(word))) {
    return {
      score: 80,
      location: 'title'
    };
  }

  // Phase 9: Check synonyms - if query word is a synonym for any title word
  // Example: searching "new" should match "Add Post" because "new" is synonym for "add"
  if (searchData.wordStarts) {
    const synonymMatch = searchData.wordStarts.some(titleWord => {
      // Check if this title word has synonyms defined
      if (_searchAliases__WEBPACK_IMPORTED_MODULE_0__.SYNONYM_PATTERNS[titleWord]) {
        // Check if the query word matches any of the synonyms
        return _searchAliases__WEBPACK_IMPORTED_MODULE_0__.SYNONYM_PATTERNS[titleWord].includes(word);
      }
      return false;
    });
    if (synonymMatch) {
      return {
        score: 75,
        location: 'title'
      }; // Slightly lower than exact match
    }
  }

  // Check keywords
  if (searchData.keywords && searchData.keywords.length > 0) {
    if (searchData.keywords.some(k => k === word || k.includes(word))) {
      return {
        score: 65,
        location: 'keyword'
      };
    }
  }

  // Check description (lowest priority)
  if (searchData.descriptionWords && searchData.descriptionWords.length > 0) {
    if (searchData.descriptionWords.some(w => w.includes(word) || word.includes(w))) {
      return {
        score: 35,
        location: 'description'
      };
    }
  }

  // Check category
  if (searchData.category && searchData.category.includes(word)) {
    return {
      score: 30,
      location: 'category'
    };
  }

  // No match found
  return {
    score: 0,
    location: 'none'
  };
}

/**
 * Calculate similarity between two strings using a character-based approach
 * Phase 7: Fuzzy character matching for typos and partial matches
 *
 * @param {string} str1 - First string (query)
 * @param {string} str2 - Second string (target)
 * @returns {number} Similarity score between 0 and 1
 */
function calculateSimilarity(str1, str2) {
  // Quick checks for performance
  if (str1 === str2) {
    return 1.0;
  }
  if (!str1 || !str2) {
    return 0;
  }
  if (str1.length < 2 || str2.length < 2) {
    return 0;
  }

  // Convert to lowercase for case-insensitive comparison
  const s1 = str1.toLowerCase();
  const s2 = str2.toLowerCase();

  // Calculate character overlap using bigrams (character pairs)
  // This is similar to Dice's coefficient but simplified for performance
  const bigrams1 = getBigrams(s1);
  const bigrams2 = getBigrams(s2);
  if (bigrams1.size === 0 || bigrams2.size === 0) {
    return 0;
  }

  // Count matching bigrams
  let matches = 0;
  for (const bigram of bigrams1) {
    if (bigrams2.has(bigram)) {
      matches++;
    }
  }

  // Dice's coefficient: (2 * matches) / (total bigrams)
  const similarity = 2.0 * matches / (bigrams1.size + bigrams2.size);

  // Bonus for matching prefix (helps with partial typing)
  const prefixBonus = s2.startsWith(s1) ? 0.15 : 0;

  // Bonus for length similarity (penalize very different lengths)
  const lengthRatio = Math.min(s1.length, s2.length) / Math.max(s1.length, s2.length);
  const lengthBonus = lengthRatio > 0.5 ? (lengthRatio - 0.5) * 0.2 : 0;
  return Math.min(1.0, similarity + prefixBonus + lengthBonus);
}

/**
 * Extract bigrams (character pairs) from a string
 * @param {string} str - Input string
 * @returns {Set} Set of bigrams
 */
function getBigrams(str) {
  const bigrams = new Set();
  for (let i = 0; i < str.length - 1; i++) {
    bigrams.add(str.slice(i, i + 2));
  }
  return bigrams;
}

/***/ }),

/***/ "./assets/src/utils/htmlSanitizer.js":
/*!*******************************************!*\
  !*** ./assets/src/utils/htmlSanitizer.js ***!
  \*******************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   sanitizeHtml: () => (/* binding */ sanitizeHtml)
/* harmony export */ });
/**
 * HTML Sanitization Utility
 *
 * Provides safe HTML sanitization to prevent XSS attacks
 *
 * @package Commandify
 */

/**
 * Sanitize HTML to prevent XSS attacks
 * Allows safe HTML tags and attributes
 * Removes script tags and event handlers
 *
 * @param {string} html - HTML string to sanitize
 * @returns {string} Sanitized HTML string
 */
function sanitizeHtml(html) {
  if (!html) {
    return '';
  }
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

/***/ }),

/***/ "./assets/src/utils/searchAliases.js":
/*!*******************************************!*\
  !*** ./assets/src/utils/searchAliases.js ***!
  \*******************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   STOP_WORDS: () => (/* binding */ STOP_WORDS),
/* harmony export */   SYNONYM_PATTERNS: () => (/* binding */ SYNONYM_PATTERNS)
/* harmony export */ });
/**
 * Search Configuration
 *
 * Global search configuration and helper functions
 * Phase 1: Command-level aliases and synonyms
 *
 * @package Commandify
 */

/**
 * Stop words to filter from acronym generation
 */
const STOP_WORDS = ['the', 'a', 'an', 'in', 'on', 'at', 'for', 'to', 'of'];

/**
 * Global synonym patterns for title-based synonym generation
 * Phase 5: Automatic synonym matching for better search UX
 *
 * Format: Each key is a word that might appear in command titles
 * Values are arrays of synonyms that should also match that command
 */
const SYNONYM_PATTERNS = {
  // CRUD operations
  add: ['create', 'new', 'make', 'insert'],
  create: ['add', 'new', 'make', 'insert'],
  edit: ['modify', 'change', 'update', 'alter'],
  modify: ['edit', 'change', 'update', 'alter'],
  delete: ['remove', 'trash', 'erase', 'destroy'],
  remove: ['delete', 'trash', 'erase', 'destroy'],
  trash: ['delete', 'remove', 'erase'],
  view: ['see', 'show', 'display', 'preview', 'open'],
  show: ['view', 'see', 'display', 'preview'],
  preview: ['view', 'see', 'show', 'display'],
  save: ['update', 'publish', 'submit'],
  update: ['save', 'publish', 'edit'],
  publish: ['update', 'save', 'post'],
  // Search operations
  search: ['find', 'locate', 'look', 'seek'],
  find: ['search', 'locate', 'look', 'seek'],
  // Plugin/Theme operations
  activate: ['enable', 'turn on', 'start', 'on'],
  enable: ['activate', 'turn on', 'start', 'on'],
  deactivate: ['disable', 'turn off', 'stop', 'off'],
  disable: ['deactivate', 'turn off', 'stop', 'off'],
  install: ['add', 'download', 'setup'],
  uninstall: ['remove', 'delete', 'erase'],
  // Settings/Discussion operations
  toggle: ['switch', 'change', 'flip'],
  approve: ['moderate', 'review', 'accept'],
  moderate: ['approve', 'review', 'manage'],
  allow: ['enable', 'permit', 'accept'],
  disallow: ['disable', 'prevent', 'block'],
  hide: ['conceal', 'invisible', 'private'],
  visible: ['public', 'show', 'display'],
  // System operations
  update: ['upgrade', 'refresh', 'renew'],
  upgrade: ['update', 'refresh', 'renew'],
  clear: ['clean', 'flush', 'empty', 'purge'],
  clean: ['clear', 'flush', 'empty', 'purge'],
  flush: ['clear', 'clean', 'empty', 'purge'],
  empty: ['clear', 'clean', 'flush', 'purge'],
  check: ['verify', 'test', 'validate'],
  // Navigation
  switch: ['change', 'swap', 'toggle'],
  change: ['switch', 'swap', 'modify'],
  go: ['navigate', 'visit', 'open'],
  open: ['go', 'navigate', 'visit'],
  // Content types
  post: ['article', 'blog', 'entry'],
  page: ['document', 'content'],
  plugin: ['extension', 'addon', 'module'],
  theme: ['template', 'design', 'skin'],
  user: ['member', 'account', 'profile'],
  // WooCommerce specific
  product: ['item', 'goods', 'merchandise'],
  order: ['purchase', 'transaction', 'sale'],
  customer: ['buyer', 'shopper', 'client'],
  stock: ['inventory', 'quantity'],
  pending: ['awaiting', 'processing', 'unpaid'],
  failed: ['declined', 'unsuccessful', 'error'],
  shop: ['store', 'catalog', 'products'],
  // Contact Form 7 specific
  submission: ['entry', 'message', 'response', 'inquiry', 'lead'],
  form: ['contact', 'questionnaire', 'survey'],
  flamingo: ['inbox', 'messages'],
  // Bricks specific
  builder: ['editor', 'visual', 'constructor'],
  template: ['layout', 'design', 'pattern'],
  regenerate: ['rebuild', 'refresh', 'recreate'],
  // Elementor specific
  widget: ['element', 'block', 'component'],
  library: ['collection', 'repository', 'storage'],
  experiment: ['beta', 'lab', 'test', 'experimental'],
  // User Switching specific
  impersonate: ['become', 'login as', 'act as'],
  original: ['default', 'primary', 'main']
};


/***/ }),

/***/ "./assets/src/utils/searchIndexBuilder.js":
/*!************************************************!*\
  !*** ./assets/src/utils/searchIndexBuilder.js ***!
  \************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   buildSearchIndex: () => (/* binding */ buildSearchIndex)
/* harmony export */ });
/* harmony import */ var _searchAliases__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./searchAliases */ "./assets/src/utils/searchAliases.js");
/**
 * Search Index Builder
 *
 * Builds searchable index for commands with acronyms and metadata
 * Phase 1: Uses command.aliases and command.synonyms
 *
 * @package Commandify
 */



/**
 * Build search index for all commands
 * @param {Array} commands - Array of command objects
 * @returns {Array} Commands with searchData attached
 */
function buildSearchIndex(commands) {
  // Error handling: Return original commands if indexing fails
  if (!Array.isArray(commands) || commands.length === 0) {
    return [];
  }
  try {
    return commands.map(command => {
      // Skip indexing if command is invalid
      if (!command || !command.title) {
        return command;
      }
      try {
        const searchData = generateSearchData(command);
        return {
          ...command,
          searchData
        };
      } catch (error) {
        // Log warning in debug mode only
        if (window.commandifyData?.debug) {
          // eslint-disable-next-line no-console
          console.warn('[Commandify] Failed to generate search data for command:', command.id, error);
        }
        return command; // Return original command if indexing fails
      }
    });
  } catch (error) {
    // Log error in debug mode only
    if (window.commandifyData?.debug) {
      // eslint-disable-next-line no-console
      console.error('[Commandify] Failed to build search index:', error);
    }
    return commands; // Fallback to original commands
  }
}

/**
 * Generate search data for a command
 * Phase 1: Extracts aliases and synonyms from command object
 * Phase 9: Added description, keywords, and category for multi-field search
 * @param {Object} command - Command object with title, aliases, synonyms, description, keywords, category
 * @returns {Object} Search data object
 */
function generateSearchData(command) {
  const title = command.title || '';
  const titleLower = title.toLowerCase();
  const words = title.split(/[\s\-_/]+/).filter(w => w.length > 0);

  // Extract aliases from command (array of strings)
  const aliases = Array.isArray(command.aliases) ? command.aliases.map(a => a.toLowerCase()) : [];

  // Extract synonyms from command (array of strings)
  const synonyms = Array.isArray(command.synonyms) ? command.synonyms.map(s => s.toLowerCase()) : [];

  // Phase 9: Extract description, keywords, and category for multi-field search
  const description = (command.description || '').toLowerCase();
  const descriptionWords = description.split(/[\s\-_/,;.!?]+/).filter(w => w.length > 2); // Filter short words

  const keywords = Array.isArray(command.keywords) ? command.keywords.map(k => k.toLowerCase()) : [];
  const category = (command.category || '').toLowerCase();
  return {
    titleLower,
    acronyms: generateAcronyms(words),
    aliases,
    // Command-defined aliases
    synonyms,
    // Command-defined synonyms
    synonymsLower: synonyms,
    // Keep for backward compatibility
    wordStarts: words.map(w => w.toLowerCase()),
    // Phase 9: Multi-field search data
    description,
    descriptionWords,
    keywords,
    category
  };
}

/**
 * Generate acronyms from words
 * @param {Array} words - Array of words
 * @returns {Array} Array of acronym variations
 */
function generateAcronyms(words) {
  const acronyms = [];

  // Full acronym (all first letters)
  const fullAcronym = words.map(w => w[0].toLowerCase()).join('');
  acronyms.push(fullAcronym);

  // Without stop words
  const meaningfulWords = words.filter(w => !_searchAliases__WEBPACK_IMPORTED_MODULE_0__.STOP_WORDS.includes(w.toLowerCase()));
  if (meaningfulWords.length < words.length) {
    const shortAcronym = meaningfulWords.map(w => w[0].toLowerCase()).join('');
    acronyms.push(shortAcronym);
  }

  // Progressive acronyms (for longer matches)
  if (words.length > 2) {
    for (let i = 2; i <= words.length; i++) {
      const partial = words.slice(0, i).map(w => w[0].toLowerCase()).join('');
      if (!acronyms.includes(partial)) {
        acronyms.push(partial);
      }
    }
  }
  return [...new Set(acronyms)]; // Remove duplicates
}

/***/ }),

/***/ "@wordpress/components":
/*!************************************!*\
  !*** external ["wp","components"] ***!
  \************************************/
/***/ ((module) => {

module.exports = window["wp"]["components"];

/***/ }),

/***/ "@wordpress/element":
/*!*********************************!*\
  !*** external ["wp","element"] ***!
  \*********************************/
/***/ ((module) => {

module.exports = window["wp"]["element"];

/***/ }),

/***/ "@wordpress/hooks":
/*!*******************************!*\
  !*** external ["wp","hooks"] ***!
  \*******************************/
/***/ ((module) => {

module.exports = window["wp"]["hooks"];

/***/ }),

/***/ "@wordpress/i18n":
/*!******************************!*\
  !*** external ["wp","i18n"] ***!
  \******************************/
/***/ ((module) => {

module.exports = window["wp"]["i18n"];

/***/ }),

/***/ "react":
/*!************************!*\
  !*** external "React" ***!
  \************************/
/***/ ((module) => {

module.exports = window["React"];

/***/ }),

/***/ "react-dom":
/*!***************************!*\
  !*** external "ReactDOM" ***!
  \***************************/
/***/ ((module) => {

module.exports = window["ReactDOM"];

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
/*!*****************************!*\
  !*** ./assets/src/index.js ***!
  \*****************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _App__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./App */ "./assets/src/App.jsx");
/* harmony import */ var _styles_main_scss__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./styles/main.scss */ "./assets/src/styles/main.scss");




const rootElement = document.getElementById('commandify-root');
if (rootElement) {
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.render)((0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_App__WEBPACK_IMPORTED_MODULE_2__["default"], null), rootElement);
}
})();

/******/ })()
;
//# sourceMappingURL=index.js.map