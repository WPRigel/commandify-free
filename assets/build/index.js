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
/* harmony import */ var _hooks_useKeyboard__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./hooks/useKeyboard */ "./assets/src/hooks/useKeyboard.js");





function App() {
  const [isOpen, setIsOpen] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [preferences, setPreferences] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(window.commandifyData?.preferences || {});

  // Get keyboard shortcut from preferences
  const keyboardShortcut = preferences.keyboard_shortcut || 'mod+k';
  (0,_hooks_useKeyboard__WEBPACK_IMPORTED_MODULE_4__["default"])({
    [keyboardShortcut]: e => {
      e.preventDefault();
      setIsOpen(prev => !prev);
    }
  }, true);
  return (0,react_dom__WEBPACK_IMPORTED_MODULE_2__.createPortal)((0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_components_CommandPalette__WEBPACK_IMPORTED_MODULE_3__["default"], {
    isOpen: isOpen,
    onClose: () => setIsOpen(false),
    preferences: preferences,
    setPreferences: setPreferences
  }), document.body);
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

// CommandItem component - no hooks needed.

/**
 * Sanitize HTML to prevent XSS attacks
 * Allows safe HTML tags and attributes
 * @param html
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
function CommandItem({
  command,
  isSelected,
  onClick,
  onMouseEnter,
  isExecuting,
  disabled,
  onFavoriteToggle,
  isFavorite,
  showFavoriteButton
}) {
  const isCommandDisabled = command.disabled || disabled;
  const className = `commandify-command ${isSelected ? 'is-selected' : ''} ${isCommandDisabled ? 'is-disabled' : ''} ${isExecuting ? 'is-executing' : ''}`;

  // Check if icon is a URL, data URI, or dashicon class
  const isImageIcon = command.icon && (command.icon.startsWith('http://') || command.icon.startsWith('https://') || command.icon.startsWith('//') || command.icon.startsWith('data:'));

  // Check if this is a rich preview command with metadata
  const hasMetadata = command.metadata && typeof command.metadata === 'object';
  const isUserPreview = hasMetadata && command.metadata.type === 'user';
  const isPostPreview = hasMetadata && command.metadata.type === 'post';
  const hasCustomHtml = hasMetadata && command.metadata.html;

  // Check if this is a toggle command
  const isToggle = command.type === 'toggle';
  const toggleState = command.toggle_state;
  const stateLabel = command.state_label || (toggleState ? 'ON' : 'OFF');
  const handleFavoriteClick = e => {
    e.stopPropagation(); // Prevent command execution
    if (onFavoriteToggle) {
      onFavoriteToggle(command.id);
    }
  };
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: `${className} ${hasMetadata ? 'has-preview' : ''}`,
    onClick: isCommandDisabled ? undefined : onClick,
    onMouseEnter: isCommandDisabled ? undefined : onMouseEnter,
    role: "option",
    "aria-selected": isSelected
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-command-icon"
  }, isUserPreview && command.metadata.avatar ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("img", {
    src: command.metadata.avatar,
    alt: "",
    className: "commandify-command-avatar"
  }) : isImageIcon ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("img", {
    src: command.icon,
    alt: "",
    className: "commandify-command-icon-img"
  }) : (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: `dashicons ${command.icon}`
  })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-command-content"
  }, hasCustomHtml ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: `commandify-preview-custom ${command.metadata.css_class || ''}`,
    dangerouslySetInnerHTML: {
      __html: sanitizeHtml(command.metadata.html)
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
  }, toggleState ? '🟢' : '🔘', " ", stateLabel)), command.description && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-command-description"
  }, command.description))), command.category && !isToggle && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-command-badge"
  }, command.category), showFavoriteButton && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    className: `commandify-favorite-btn ${isFavorite ? 'is-favorite' : ''}`,
    onClick: handleFavoriteClick,
    "aria-label": isFavorite ? 'Remove from favorites' : 'Add to favorites',
    title: isFavorite ? 'Remove from favorites' : 'Add to favorites'
  }, isFavorite ? '★' : '☆'));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (CommandItem);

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
  query
}) {
  const containerRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_2__.useRef)(null);
  const isGrouped = commands.length > 0 && commands[0].hasOwnProperty('group');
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
  if (loading) {
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "commandify-loading"
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
      className: "dashicons dashicons-update spin"
    }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Loading commands...', 'commandify')));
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
  if (isGrouped) {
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
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "commandify-results",
      role: "listbox",
      ref: containerRef
    }, Object.entries(groups).map(([groupName, groupCommands]) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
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
      onClick: () => !isExecuting && onSelect(command),
      onMouseEnter: () => !isExecuting && onHover(command.flatIndex),
      isExecuting: isExecuting && executingCommandId === command.id,
      disabled: isExecuting,
      onFavoriteToggle: onFavoriteToggle,
      isFavorite: favoriteIds && favoriteIds.includes(command.id),
      showFavoriteButton: showFavoriteButton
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
    onClick: () => !isExecuting && onSelect(command),
    onMouseEnter: () => !isExecuting && onHover(index),
    isExecuting: isExecuting && executingCommandId === command.id,
    disabled: isExecuting,
    onFavoriteToggle: onFavoriteToggle,
    isFavorite: favoriteIds && favoriteIds.includes(command.id),
    showFavoriteButton: showFavoriteButton
  })));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (CommandList);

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
/* harmony import */ var _hooks_useCommands__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../hooks/useCommands */ "./assets/src/hooks/useCommands.js");
/* harmony import */ var _hooks_useSearch__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../hooks/useSearch */ "./assets/src/hooks/useSearch.js");
/* harmony import */ var _hooks_useToast__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ../hooks/useToast */ "./assets/src/hooks/useToast.js");












function CommandPalette({
  isOpen,
  onClose,
  preferences,
  setPreferences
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
  const {
    commands,
    loading
  } = (0,_hooks_useCommands__WEBPACK_IMPORTED_MODULE_9__["default"])();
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
      const data = await response.json();
      if (data.favorites) {
        const ids = data.favorites.map(cmd => cmd.id);
        setFavoriteIds(ids);
      }
    } catch (err) {
      console.error('Failed to load favorites:', err);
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
  } = (0,_hooks_useSearch__WEBPACK_IMPORTED_MODULE_10__["default"])(query, commands, 0);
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

    // Limit results
    filtered = filtered.slice(0, resultsPerPage);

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
    return Array.isArray(filteredCommands) ? filteredCommands : filtered;
  }, [filteredResults, hiddenCommands, currentScreen, resultsPerPage, query, searchMode, isOpen, proReady, patternUpdate]);

  // When Pro is available but not yet ready, and we're on the initial default view,
  // keep showing a loading state instead of flashing the ungrouped free list.
  const isInitialProLoading = typeof window !== 'undefined' && !!window.commandifyPro && !proReady && isOpen && !searchMode && !query;
  const {
    toasts,
    success,
    error,
    removeToast
  } = (0,_hooks_useToast__WEBPACK_IMPORTED_MODULE_11__["default"])();
  const overlayRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (isOpen) {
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
        const result = await response.json();
        if (result.success && result.results) {
          setSearchResults(result.results);
        }
      } catch (err) {
        console.error('Search error:', err);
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
  }, [formModal, success, error]);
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
                  console.error('Failed to copy:', err);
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
  const handleExecute = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(command => {
    (0,_wordpress_hooks__WEBPACK_IMPORTED_MODULE_3__.doAction)('commandify.beforeExecute', command);
    if (command.form && command.form.fields) {
      setMouseHoverEnabled(false);
      setFormModal(command);
      return;
    }
    if (command.type === 'navigation') {
      if (command.target === '_blank') {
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
          handleExecute(currentResults[selectedIndex]);
        }
      } else if (e.key === 'Backspace' && query === '' && searchMode) {
        e.preventDefault();
        handleBackFromSearch();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, formModal, searchMode, currentResults, selectedIndex, query, onClose, handleExecute, handleBackFromSearch]);
  const handleOverlayClick = e => {
    if (e.target === overlayRef.current) {
      onClose();
    }
  };
  const handleHover = index => {
    if (mouseHoverEnabled) {
      setSelectedIndex(index);
    }
  };
  const handleMouseMove = () => {
    if (!mouseHoverEnabled) {
      setMouseHoverEnabled(true);
    }
  };
  const handleFavoriteToggle = async commandId => {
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
    searchTime: !searchMode ? searchTime : 0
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
    query: query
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
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("kbd", null, "Esc"), " ", (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Close', 'commandify'))), !loading && !searching && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "commandify-footer-count"
  }, (searchMode ? searchResults : results).length, " ", (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('commands', 'commandify'))))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_ConfirmDialog__WEBPACK_IMPORTED_MODULE_7__["default"], {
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
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const initialValues = {};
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
    });
    setFormData(initialValues);
    setErrors({});
  }, [command, fields, updatedFieldValues]);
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
      case 'textarea':
      case 'checkbox':
        return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.CheckboxControl, {
          checked: !!value,
          onChange: val => handleFieldChange(field.name, val),
          disabled: isExecuting
        });
        // removed by dead control flow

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
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Modal, {
    title: form.title || command.title,
    onRequestClose: isExecuting ? undefined : onClose,
    isDismissible: !isExecuting,
    className: "commandify-form-modal"
  }, form.description && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "commandify-form-description"
  }, form.description), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("form", {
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
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
    variant: "secondary",
    onClick: onClose,
    disabled: isExecuting
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Cancel', 'commandify')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
    variant: "primary",
    type: "submit",
    disabled: isExecuting,
    isBusy: isExecuting
  }, form.submit_text || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Submit', 'commandify')))));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (FormModal);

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
  searchTime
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
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "commandify-search-time",
    "aria-live": "polite"
  }, formatTime(searchTime)));
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (SearchInput);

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
  const [loading, setLoading] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [error, setError] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(null);

  // Get commands from global object (passed via wp_localize_script)
  const loadCommands = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    if (window.commandifyData && window.commandifyData.commands) {
      setCommands([...window.commandifyData.commands]); // Create new array reference to trigger re-render
      setLoading(false);
    } else {
      setError('Commands not available');
      setLoading(false);
    }
  }, []);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    // Load commands initially
    loadCommands();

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
      window.removeEventListener('commandify-toggle-updated', handleToggleUpdate);
      window.removeEventListener('commandify-setting-updated', handleSettingUpdate);
    };
  }, [loadCommands]);
  return {
    commands,
    loading,
    error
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
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!enabled) {
      return;
    }
    const handleKeyDown = event => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      for (const [combo, handler] of Object.entries(bindings)) {
        const keys = combo.toLowerCase().split('+').map(k => k.trim());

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
          handler(event);
          break;
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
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



/**
 * Custom lightweight search algorithm
 * Only matches in title and keywords for accurate results
 * @param commands
 * @param query
 */
function searchCommands(commands, query) {
  const searchQuery = query.toLowerCase().trim();
  const searchWords = searchQuery.split(/\s+/).filter(w => w.length > 0);

  // Special handling: if query is exactly "go to" or "navigate", only show navigation commands
  const isNavigateQuery = searchQuery === 'go to' || searchQuery === 'navigate';
  const scored = commands.map(cmd => {
    let score = 0;
    const title = (cmd.title || '').toLowerCase();
    const keywords = Array.isArray(cmd.keywords) ? cmd.keywords.map(k => k.toLowerCase()) : [];
    const category = (cmd.category || '').toLowerCase();

    // Filter for navigate-only queries
    if (isNavigateQuery) {
      if (category !== 'navigation') {
        return {
          cmd,
          score: 0
        };
      }
      score += 2000; // Very high priority for navigation category
    }

    // Split title into words (by space, dash, arrow)
    const titleWords = title.split(/[\s\-→]+/).filter(w => w.length > 0);

    // 1. Exact match in title (highest priority)
    if (title === searchQuery) {
      score += 1000;
    }

    // 2. Title starts with query (very high priority)
    if (title.startsWith(searchQuery)) {
      score += 800;
    }

    // 3. All search words must match in title or keywords
    // This is the key change - check if ALL words in the query exist
    const allWordsMatch = searchWords.every(searchWord => {
      // Check if word exists in title words (starts with or exact match)
      const inTitle = titleWords.some(tw => tw === searchWord || tw.startsWith(searchWord) || title.includes(searchWord));

      // Check if word exists in keywords
      const inKeywords = keywords.some(k => k === searchWord || k.startsWith(searchWord) || k.includes(searchWord));
      return inTitle || inKeywords;
    });

    // If not all words match, return 0 score (exclude this result)
    if (!allWordsMatch && !isNavigateQuery) {
      return {
        cmd,
        score: 0
      };
    }

    // 4. Word boundary matches in title (high priority)
    // Count how many search words are found at word boundaries
    let wordBoundaryMatches = 0;
    searchWords.forEach(searchWord => {
      if (titleWords.some(tw => tw.startsWith(searchWord))) {
        wordBoundaryMatches++;
        score += 300;
      }
    });

    // 5. Exact word match in title (high priority)
    searchWords.forEach(searchWord => {
      if (titleWords.some(tw => tw === searchWord)) {
        score += 250;
      }
    });

    // 6. Title contains full query phrase (medium-high priority)
    if (title.includes(searchQuery)) {
      score += 150;
    }

    // 7. Keyword exact match (medium priority)
    if (keywords.some(k => k === searchQuery)) {
      score += 120;
    }

    // 8. Keyword starts with query (medium priority)
    if (keywords.some(k => k.startsWith(searchQuery))) {
      score += 80;
    }

    // 9. Keyword contains query words (lower medium priority)
    searchWords.forEach(searchWord => {
      if (keywords.some(k => k.includes(searchWord))) {
        score += 30;
      }
    });

    // 10. Category match (medium priority)
    if (category === searchQuery) {
      score += 60;
    }

    // 11. Bonus for matching more words
    if (wordBoundaryMatches === searchWords.length) {
      score += 100; // All words matched at boundaries
    }

    // Boost score by priority if set
    const priorityBoost = typeof cmd.priority === 'number' ? cmd.priority * 5 : 0;
    score += priorityBoost;
    return {
      cmd,
      score
    };
  });

  // Filter out zero scores and sort by score descending
  return scored.filter(item => item.score > 0).sort((a, b) => b.score - a.score).map(item => item.cmd);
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
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!debouncedQuery) {
      setResults(sortedCommands);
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
      setResults(sortedCommands);
      setSearchTime(0);
      return;
    }
    const start = performance.now();
    const filtered = searchCommands(sortedCommands, debouncedQuery);
    const duration = performance.now() - start;
    setResults(filtered);
    setSearchTime(duration);
  }, [debouncedQuery, sortedCommands]);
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