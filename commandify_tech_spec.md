# COMMANDIFY - Technical Specification Document

**Version:** 1.0.0  
**Last Updated:** 2025-01-19  
**Plugin Type:** WordPress Admin Enhancement  
**License:** GPL v2 or later

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technical Requirements](#2-technical-requirements)
3. [Architecture Overview](#3-architecture-overview)
4. [Security Requirements](#4-security-requirements)
5. [Data Structures & Schemas](#5-data-structures--schemas)
6. [PHP Backend Architecture](#6-php-backend-architecture)
7. [REST API Endpoints](#7-rest-api-endpoints)
8. [React Frontend Architecture](#8-react-frontend-architecture)
9. [Command Types Specifications](#9-command-types-specifications)
10. [Built-in Commands List](#10-built-in-commands-list)
11. [Plugin/Theme Installation Flow](#11-plugintheme-installation-flow)
12. [Dynamic Content & Pattern Detection](#12-dynamic-content--pattern-detection)
13. [Search Algorithm Specifications](#13-search-algorithm-specifications)
14. [UI/UX Specifications](#14-uiux-specifications)
15. [Performance Requirements](#15-performance-requirements)
16. [Error Handling Strategy](#16-error-handling-strategy)
17. [Accessibility Requirements](#17-accessibility-requirements)
18. [Internationalization](#18-internationalization)
19. [WordPress Compatibility](#19-wordpress-compatibility)
20. [Free vs Pro Feature Matrix](#20-free-vs-pro-feature-matrix)
21. [Development Guidelines](#21-development-guidelines)

---

## 1. Project Overview

### 1.1 Plugin Purpose

Commandify is a command palette plugin for WordPress admin that enables keyboard-first navigation and action execution. Similar to Cmd+K interfaces in modern applications (Notion, Slack, VS Code), it provides instant access to all WordPress functionality without mouse clicks.

### 1.2 Core Features (Free Version)

* **Keyboard-first navigation** - Access any admin page with Cmd/Ctrl+K
* **Instant search** - Find posts, pages, users, media in real-time
* **Plugin installation** - Search and install plugins from WordPress.org
* **Theme installation** - Search and install themes from WordPress.org
* **Dynamic previews** - Type email/post ID to see instant previews
* **Action execution** - Clear cache, check updates, empty trash
* **Developer API** - Register custom commands via simple PHP API

### 1.3 Target Users

* WordPress administrators
* Content creators
* Developers
* Power users who prefer keyboard workflows

### 1.4 Success Metrics

* User can navigate to any admin page in < 3 seconds
* Command execution success rate > 99%
* Search results appear in < 100ms
* Zero security vulnerabilities
* Plugin load time < 50ms

---

## 2. Technical Requirements

### 2.1 Environment Requirements

* **Minimum WordPress Version:** 6.2
* **Tested up to:** 6.4+
* **Minimum PHP Version:** 7.4
* **Recommended PHP Version:** 8.0+
* **Required PHP Extensions:**
  * json
  * curl (for WordPress.org API)
* **Database:** No custom tables (uses wp_options and transients)

### 2.2 Technology Stack

#### Backend

* PHP 7.4+
* WordPress Core APIs
* WordPress REST API

#### Frontend

* React 18+ (via @wordpress/element)
* SCSS for styling
* @wordpress/scripts for build

#### Build Tools

* @wordpress/scripts (webpack)
* Babel for transpilation
* PostCSS for CSS processing

#### State Management

* React useState/useEffect hooks
* No Redux/MobX (keep it simple)

#### Storage

* WordPress Transients API (for caching)
* WordPress User Meta (for personalization)
* WordPress Options API (for settings)

### 2.3 Browser Support

* **Chrome:** Latest 2 versions
* **Firefox:** Latest 2 versions
* **Safari:** Latest 2 versions
* **Edge:** Latest 2 versions
* **Mobile:** Not required for admin (desktop-first)

---

## 3. Architecture Overview

### 3.1 High-Level Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                       USER INTERFACE LAYER                    │
│   React Components: Palette, SearchInput, CommandList        │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     │ REST API Communication
                     │ (JSON requests/responses)
                     ↓
┌──────────────────────────────────────────────────────────────┐
│                    REST API LAYER                             │
│   Endpoints: /commands, /execute, /search, /user-data        │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     │ Data Access
                     ↓
┌──────────────────────────────────────────────────────────────┐
│                   REGISTRY LAYER                              │
│   In-Memory Storage + Transient Cache                         │
│   Command Validation & Management                             │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     │ Command Registration
                     ↓
┌──────────────────────────────────────────────────────────────┐
│                   COMMAND SOURCES                             │
│   • Core Commands (Built-in)                                  │
│   • Plugin Commands (Third-party)                             │
│   • Dynamic Generators (Pattern-based)                        │
└──────────────────────────────────────────────────────────────┘
```

### 3.2 Data Flow Diagrams

#### Command Registration Flow

```
Plugin Init
    ↓
Hook: commandify_register_commands (fires)
    ↓
Plugins/Themes call: commandify_register_command($config)
    ↓
Validation (required fields, types, capabilities)
    ↓
Store in Commandify_Registry::$commands array
    ↓
Cache to transient: commandify_commands_cache (1 hour TTL)
    ↓
Ready for REST API consumption
```

#### Command Search Flow

```
User types in search box (React)
    ↓
Debounce 150ms (prevent spam)
    ↓
GET /wp-json/commandify/v1/search?query=<text>
    ↓
PHP: Load commands from cache/registry
    ↓
PHP: Apply matching algorithm (exact, prefix, fuzzy)
    ↓
PHP: Run dynamic generators (email, post ID detection)
    ↓
PHP: Merge results, score, and sort
    ↓
Return JSON array of commands
    ↓
React: Update state and display results
```

#### Command Execution Flow

```
User selects command + presses Enter
    ↓
React: Check command type
    ↓
IF type = 'navigation':
    → Set window.location.href = url

IF type = 'action' OR 'search':
    ↓
    POST /wp-json/commandify/v1/execute
    Body: { command_id, context, form_data }
    Headers: { X-WP-Nonce: <nonce> }
    ↓
    PHP: Verify nonce
    ↓
    PHP: Check user capability
    ↓
    PHP: Execute callback function
    ↓
    PHP: Return { success, message, data }
    ↓
    React: Show toast notification
    ↓
    React: Close palette OR transform UI
```

### 3.3 File Organization

```
commandify/
├── commandify.php              # Main plugin file (bootstrap)
├── includes/                   # PHP backend
│   ├── class-*.php            # Core classes
│   ├── core-commands/         # Built-in WordPress commands
│   ├── dynamic-generators/    # Pattern detection generators
│   └── functions.php          # Helper functions
├── assets/                    # Frontend assets
│   ├── src/                   # React source files
│   │   ├── components/        # React components
│   │   ├── hooks/             # Custom React hooks
│   │   ├── utils/             # JavaScript utilities
│   │   ├── styles/            # SCSS files
│   │   └── index.js           # Entry point
│   └── build/                 # Compiled assets (generated)
├── admin/                     # Admin pages (settings)
├── languages/                 # Translation files
└── README.md                  # Plugin documentation
```

---

## 4. Security Requirements

### 4.1 Authentication & Authorization

#### Nonce Verification

All REST API POST requests MUST verify WordPress nonce:

* Generate nonce on page load: `wp_create_nonce('wp_rest')`
* Pass in REST request header: `X-WP-Nonce`
* Verify in PHP: `wp_verify_nonce($request->get_header('X-WP-Nonce'), 'wp_rest')`
* Return 403 error if verification fails

#### Capability Checks (3-Layer)

**Layer 1 - Registration:**

* Command must specify required capability: `'capability' => 'manage_options'`

**Layer 2 - Display (REST API):**

* Filter out commands user cannot access using `current_user_can($capability)`

**Layer 3 - Execution:**

* Re-verify user capability before executing callback

### 4.2 Input Sanitization

All user inputs MUST be sanitized before processing:

| Input Type | Sanitization Function |
|---|---|
| Command ID | `sanitize_key()` |
| Search query | `sanitize_text_field()` |
| Command title | `sanitize_text_field()` |
| URLs | `esc_url()` |
| HTML content | `wp_kses_post()` |
| Email | `sanitize_email()` |
| Numbers | `absint()` or `floatval()` |

### 4.3 Output Escaping

All dynamic output MUST be escaped:

| Output Context | Escaping Function |
|---|---|
| HTML text | `esc_html()` |
| HTML attributes | `esc_attr()` |
| URLs | `esc_url()` |
| JavaScript | `esc_js()` |
| JSON | `wp_json_encode()` |

### 4.4 SQL Injection Prevention

Use WordPress database methods only - NO raw SQL:

```php
// Good:
$users = get_users(['search' => '*' . esc_attr($query) . '*']);
$posts = get_posts(['s' => sanitize_text_field($query)]);

// Bad (Never do this):
$results = $wpdb->get_results("SELECT * FROM $wpdb->users WHERE name LIKE '%$query%'");
```

### 4.5 CSRF Protection

* GET requests: Read-only operations (safe)
* POST requests: Require nonce verification
* WordPress REST API includes CSRF protection via nonces

### 4.6 XSS Prevention

* Sanitize all command registration data
* Escape all output in React components
* Validate callback is callable, not user-supplied code
* No `eval()` or `innerHTML` with user data

### 4.7 Rate Limiting

* **Limit:** 100 requests per minute per user
* **Storage:** Transient keyed by user ID
* **Response:** HTTP 429 when exceeded
* **Message:** "Too many requests. Please wait."

### 4.8 Audit Logging

Log sensitive command executions:

* User deletion
* Plugin installation/activation
* Theme activation
* Bulk delete operations
* Permission changes

---

## 5. Data Structures & Schemas

### 5.1 Command Object Schema

```typescript
interface Command {
    // ===== REQUIRED FIELDS =====
    id: string;                    // Unique identifier (kebab-case)
    title: string;                 // Display name shown to user
    type: CommandType;             // One of: 'navigation', 'action', 'search'

    // ===== OPTIONAL COMMON FIELDS =====
    description?: string;          // Helper text below title
    callback?: Callback;           // URL string OR callable function
    callback_args?: any[];         // Arguments passed to callback
    category?: string | string[];  // Grouping category
    icon?: string;                 // Dashicon, SVG, or URL
    keywords?: string[];           // Additional search terms
    capability?: string | string[]; // Required WordPress capability
    priority?: number;             // Sort order (higher = more important)
    source?: string;               // Plugin/theme name
    context?: string | string[];   // Screen IDs where command appears
    disabled?: boolean | Function; // Disable command conditionally
    hidden?: boolean | Function;   // Hide command conditionally
    meta?: Record<string, any>;    // Additional custom data

    // ===== TYPE-SPECIFIC FIELDS =====
    // For 'navigation' type:
    new_tab?: boolean;             // Open URL in new tab

    // For 'action' type:
    confirm?: boolean | ConfirmConfig;  // Show confirmation dialog
    loading_message?: string;      // Shown during execution
    success_message?: string;      // Shown on success
    error_message?: string;        // Shown on error

    // For 'search' type:
    placeholder?: string;          // Search input placeholder
    min_chars?: number;            // Minimum characters to search
    debounce?: number;             // Debounce delay in milliseconds
}

type CommandType = 'navigation' | 'action' | 'search';

type Callback = string | ((...args: any[]) => any);

interface ConfirmConfig {
    title?: string;                // Dialog title
    message: string;               // Confirmation message
    confirm_text?: string;         // Confirm button text
    cancel_text?: string;          // Cancel button text
    destructive?: boolean;         // Show as dangerous action (red)
}
```

### 5.2 REST API Response Schemas

#### Standard Success Response

```json
{
    "success": true,
    "message": "Action completed successfully",
    "data": {
        "custom_field": "value"
    }
}
```

#### Standard Error Response

```json
{
    "success": false,
    "message": "Action failed",
    "error": "error_code",
    "data": null
}
```

#### Command List Response (GET /commands)

```json
[
    {
        "id": "create-post",
        "title": "Create New Post",
        "description": "Create a new blog post",
        "type": "navigation",
        "category": "content",
        "icon": "dashicons-edit",
        "keywords": ["new", "post", "create"],
        "priority": 10,
        "source": "wordpress-core",
        "disabled": false
    }
]
```

#### Search Results Response (GET /search)

```json
[
    {
        "id": "search-users",
        "title": "Search Users",
        "description": "Find users by name or email",
        "type": "search",
        "category": "users",
        "score": 95,
        "matched_field": "title"
    }
]
```

### 5.3 Preview Command Schema

```typescript
interface PreviewCommand extends Command {
    type: 'preview';
    preview_data: {
        title: string;
        subtitle?: string;
        avatar?: string;
        fields: PreviewField[];
    };
    actions: PreviewAction[];
}

interface PreviewField {
    label: string;
    value: string;
    icon?: string;
}

interface PreviewAction {
    label: string;
    type: 'navigation' | 'action';
    callback: string | Function;
    icon?: string;
    confirm?: boolean;
    destructive?: boolean;
}
```

### 5.4 User Data Schema

```typescript
interface UserData {
    history: HistoryEntry[];
    preferences: UserPreferences;
}

interface HistoryEntry {
    command_id: string;
    timestamp: number;
}

interface UserPreferences {
    keyboard_shortcut: string;      // Default: 'mod+k'
    results_per_page: number;       // Default: 10
    debounce_delay: number;         // Default: 150 (ms)
    hidden_commands: string[];
    custom_shortcuts: {
        [command_id: string]: string;
    };
}
```

### 5.5 Dynamic Generator Schema

```typescript
interface DynamicGenerator {
    id: string;
    priority: number;
    pattern: RegExp | string;
    callback: GeneratorCallback;
    min_chars?: number;
    max_results?: number;
}

type GeneratorCallback = (
    matches: RegExpMatchArray,
    query: string,
    context: Context
) => Command[];

interface Context {
    current_screen?: string;
    current_user?: number;
    [key: string]: any;
}
```

---

## 6. PHP Backend Architecture

### 6.1 Core Classes Overview

#### Class: Commandify_Registry

**Purpose:** Manages command registration, storage, and retrieval

**Key Methods:**

```php
public function register_command(array $command): bool|WP_Error
public function register_commands(array $commands): array
public function unregister_command(string $command_id): bool
public function get_commands(): array
public function get_command(string $command_id): ?array
public function register_dynamic_generator(array $generator): bool|WP_Error
public function get_dynamic_generators(): array
private function validate_command(array $command): true|WP_Error
private function detect_source(): string
```

**Singleton Pattern:** Use `Commandify_Registry::get_instance()`

#### Class: Commandify_REST_API

**Purpose:** Handle all REST API endpoints

**Key Methods:**

```php
public static function init(): void
public static function register_routes(): void
public static function get_commands(WP_REST_Request $request): WP_REST_Response
public static function execute_command(WP_REST_Request $request): WP_REST_Response
public static function search_commands(WP_REST_Request $request): WP_REST_Response
public static function get_user_data(WP_REST_Request $request): WP_REST_Response
public static function update_user_data(WP_REST_Request $request): WP_REST_Response
```

#### Class: Commandify_User_Data

**Purpose:** Manage user-specific data (history, preferences)

**Key Methods:**

```php
public function __construct(int $user_id = null)
public function get_history(): array
public function add_to_history(string $command_id): void
public function get_frequent_commands(int $limit = 5): array
public function get_recent_commands(int $limit = 5): array
public function get_preferences(): array
public function update_preferences(array $new_prefs): void
```

#### Class: Commandify_Cache

**Purpose:** Manage transient caching and invalidation

**Key Methods:**

```php
public static function clear(): void
public static function init_hooks(): void
```

### 6.2 Helper Functions

```php
// Main registration function
function commandify_register_command(array $command): bool|WP_Error

// Bulk registration
function commandify_register_commands(array $commands): array

// Unregister
function commandify_unregister_command(string $command_id): bool

// Dynamic generator registration
function commandify_register_dynamic_generator(array $generator): bool|WP_Error

// Get registry instance
function commandify(): Commandify_Registry

// Check if palette is enabled for current user
function commandify_is_enabled(): bool

// Check current screen
function commandify_get_current_screen(): string
```

### 6.3 Hook System

#### Action Hooks

**`commandify_register_commands`**

* When: Fires after WordPress init (priority 1)
* Purpose: Plugins/themes register commands

**`commandify_before_execute`**

* When: Before command callback is executed
* Parameters: `$command_id`, `$context`

**`commandify_after_execute`**

* When: After command callback is executed
* Parameters: `$command_id`, `$result`, `$context`

#### Filter Hooks

**`commandify_registered_commands`**

* When: After all commands are registered
* Parameters: `$commands` (array)

**`commandify_search_results`**

* When: After search matching is complete
* Parameters: `$results` (array), `$query` (string)

**`commandify_command_for_user`**

* When: Before displaying command to user
* Parameters: `$command` (array), `$user_id` (int)

### 6.4 Caching Strategy

**Cache keys:**

```
'commandify_commands_cache'           // Main command registry (1 hour TTL)
'commandify_popular_plugins'          // WordPress.org popular plugins (24 hours TTL)
'commandify_popular_themes'           // WordPress.org popular themes (24 hours TTL)
'commandify_rate_limit_{user_id}'     // Rate limit counter (1 minute TTL)
```

**Cache invalidation triggers:**

* Plugin activated/deactivated
* Theme switched
* Admin manually clicks "Clear Cache"
* Debug mode enabled

---

## 7. REST API Endpoints

### 7.1 GET /wp-json/commandify/v1/commands

**Purpose:** Retrieve all commands available to current user

**Authentication:** Required (logged-in user)

**Response:**

```json
{
    "data": [
        {
            "id": "create-post",
            "title": "Create New Post",
            "description": "Create a new blog post",
            "type": "navigation",
            "category": "content",
            "icon": "dashicons-edit",
            "keywords": ["new", "post", "create"],
            "priority": 10,
            "source": "wordpress-core",
            "disabled": false
        }
    ],
    "total": 25,
    "user_id": 1
}
```

### 7.2 GET /wp-json/commandify/v1/search

**Purpose:** Search commands by query string

**Query Parameters:**

| Parameter | Type | Required | Description |
|---|---|---|---|
| query | string | Yes | Search query text |
| context | object | No | Additional context |

**Response:**

```json
{
    "results": [
        {
            "id": "create-post",
            "title": "Create New Post",
            "description": "Create a new blog post",
            "type": "navigation",
            "category": "content",
            "score": 100,
            "matched_field": "title"
        }
    ],
    "query": "create post",
    "total_results": 2,
    "dynamic_results": 0
}
```

### 7.3 POST /wp-json/commandify/v1/execute

**Purpose:** Execute a command

**Request Body:**

```json
{
    "command_id": "empty-trash",
    "context": {
        "current_screen": "edit-post"
    },
    "form_data": {},
    "new_state": null
}
```

**Response (Success):**

```json
{
    "success": true,
    "message": "Trash emptied successfully!",
    "data": {
        "items_deleted": 45
    }
}
```

**Error Codes:**

| Code | HTTP Status | Description |
|---|---|---|
| invalid_nonce | 403 | Nonce verification failed |
| rate_limit_exceeded | 429 | Too many requests |
| command_not_found | 404 | Command ID doesn't exist |
| insufficient_permissions | 403 | User lacks capability |
| callback_failed | 500 | Callback execution error |

### 7.4 GET /wp-json/commandify/v1/user-data

**Purpose:** Get current user's data (history, preferences)

**Response:**

```json
{
    "history": [
        {
            "command_id": "create-post",
            "timestamp": 1705680000
        }
    ],
    "frequent_commands": [
        "create-post",
        "view-all-posts",
        "media-library"
    ],
    "recent_commands": [
        "search-users",
        "create-post"
    ],
    "preferences": {
        "keyboard_shortcut": "mod+k",
        "results_per_page": 10,
        "debounce_delay": 150,
        "hidden_commands": [],
        "custom_shortcuts": {}
    }
}
```

### 7.5 POST /wp-json/commandify/v1/user-data

**Purpose:** Update user data

**Request Body:**

```json
{
    "add_to_history": "create-post",
    "preferences": {
        "debounce_delay": 200
    }
}
```

---

## 8. React Frontend Architecture

### 8.1 Component Structure

```
src/
├── index.js                    # Entry point
├── App.jsx                     # Main app component
├── components/
│   ├── CommandPalette.jsx      # Main palette container
│   ├── SearchInput.jsx         # Search input field
│   ├── CommandList.jsx         # Results list container
│   ├── CommandItem.jsx         # Individual command item
│   ├── CommandPreview.jsx      # Preview card
│   ├── LoadingSpinner.jsx      # Loading indicator
│   ├── EmptyState.jsx          # No results message
│   ├── Toast.jsx               # Notification toast
│   └── ConfirmDialog.jsx       # Confirmation modal
├── hooks/
│   ├── useCommands.js          # Fetch and manage commands
│   ├── useSearch.js            # Handle search logic
│   ├── useKeyboard.js          # Keyboard event handling
│   └── useDebounce.js          # Debounce helper
├── utils/
│   ├── api.js                  # API call wrappers
│   ├── keyboard.js             # Keyboard utilities
│   └── helpers.js              # General helpers
└── styles/
    ├── main.scss               # Main styles
    ├── palette.scss            # Palette-specific styles
    ├── command.scss            # Command item styles
    └── variables.scss          # SCSS variables
```

### 8.2 Key Component Specifications

#### Component: CommandPalette

**State Management:**

```javascript
const [isOpen, setIsOpen] = useState(false);
const [query, setQuery] = useState('');
const [selectedIndex, setSelectedIndex] = useState(0);
const [currentView, setCurrentView] = useState('main');
const [activeCommand, setActiveCommand] = useState(null);
const [showConfirm, setShowConfirm] = useState(false);
const [notification, setNotification] = useState(null);
```

**Keyboard Bindings:**

| Key | Action |
|---|---|
| Cmd/Ctrl+K | Toggle palette |
| Escape | Close palette |
| ArrowDown | Select next |
| ArrowUp | Select previous |
| Enter | Execute selected |
| Backspace (empty query) | Go back |

### 8.3 Custom Hooks

#### useCommands

```javascript
function useCommands() {
    const [commands, setCommands] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch commands on mount
    // Return commands, loading, error, refetch
}
```

#### useSearch

```javascript
function useSearch(query, commands, debounceMs = 150) {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const debouncedQuery = useDebounce(query, debounceMs);

    // Search when debounced query changes
    // Return results, loading
}
```

#### useKeyboard

```javascript
function useKeyboard(bindings, enabled = true) {
    // Add event listener on mount
    // Parse key combinations
    // Call appropriate handler
    // Clean up on unmount
}
```

#### useDebounce

```javascript
function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => clearTimeout(handler);
    }, [value, delay]);

    return debouncedValue;
}
```

### 8.4 State Management Strategy

**No Redux/MobX - Use React Built-ins:**

* **Local Component State:** Use `useState` for UI state
* **Shared State:** Lift state up to parent components
* **Server State:** Use custom hooks (useCommands, useSearch)
* **Global Config:** Use `commandifyData` from localized script

### 8.5 API Communication

Use @wordpress/api-fetch:

```javascript
import apiFetch from '@wordpress/api-fetch';

// GET request
const commands = await apiFetch({ 
    path: '/commandify/v1/commands' 
});

// POST request
const result = await apiFetch({
    path: '/commandify/v1/execute',
    method: 'POST',
    data: {
        command_id: 'example',
        context: {}
    }
});
```

---

## 9. Command Types Specifications

### 9.1 Navigation Command

**Purpose:** Redirect user to a URL

**Required Fields:**

* `type: 'navigation'`
* `callback`: URL string or function returning URL

**Registration Example:**

```php
commandify_register_command([
    'id' => 'view-posts',
    'title' => 'View All Posts',
    'description' => 'See all blog posts',
    'type' => 'navigation',
    'callback' => admin_url('edit.php'),
    'category' => 'content',
    'icon' => 'dashicons-admin-post',
    'keywords' => ['posts', 'blog', 'articles'],
    'capability' => 'edit_posts',
]);
```

### 9.2 Action Command

**Purpose:** Execute a server-side function

**Required Fields:**

* `type: 'action'`
* `callback`: Callable PHP function

**Registration Example:**

```php
commandify_register_command([
    'id' => 'clear-cache',
    'title' => 'Clear Cache',
    'description' => 'Clear all WordPress caches',
    'type' => 'action',
    'callback' => function($context) {
        wp_cache_flush();
        return [
            'success' => true,
            'message' => 'Cache cleared successfully!',
        ];
    },
    'category' => 'tools',
    'icon' => 'dashicons-update',
    'capability' => 'manage_options',
    'loading_message' => 'Clearing cache...',
]);
```

### 9.3 Search Command

**Purpose:** Transform palette into search interface

**Required Fields:**

* `type: 'search'`
* `callback`: Function that returns search results

**Registration Example:**

```php
commandify_register_command([
    'id' => 'search-posts',
    'title' => 'Search Posts',
    'description' => 'Find posts by title or content',
    'type' => 'search',
    'callback' => 'commandify_search_posts_callback',
    'category' => 'content',
    'icon' => 'dashicons-search',
    'placeholder' => 'Type to search posts...',
    'min_chars' => 2,
    'capability' => 'edit_posts',
]);
```

---

## 10. Built-in Commands List

### 10.1 Navigation Commands (Core WordPress)

**Total: ~15 commands**

* Dashboard
* All Posts / Create New Post
* All Pages / Create New Page
* Categories / Tags
* Media Library / Add New Media
* All Users / Add New User / Your Profile
* Installed Plugins / Themes
* General Settings / Reading / Writing / Permalinks

### 10.2 Action Commands

**Total: ~3 commands**

* Clear Cache
* Check for Updates
* Empty Trash

### 10.3 Search Commands

**Total: ~6 commands**

* Search Posts
* Search Pages
* Search Users
* Search Media
* Install Plugin

---

## 11. Plugin/Theme Installation Flow

### 11.1 Overview

**User Journey:**

```
User types: "install plugin"
    ↓
Palette transforms to search mode
    ↓
Shows popular plugins + search input
    ↓
User types: "contact"
    ↓
Searches WordPress.org API
    ↓
Shows results with ratings/installs
    ↓
User selects: "Contact Form 7"
    ↓
Shows installing progress
    ↓
Success: "Installed! Activate?"
    ↓
User confirms activation
    ↓
Activating...
    ↓
Success: "Activated!"
```

### 11.2 WordPress.org API Integration

**Plugin Search Endpoint:**

```
POST https://api.wordpress.org/plugins/info/1.2/
{
    "action": "query_plugins",
    "request": {
        "search": "contact form",
        "per_page": 10,
        "fields": {
            "short_description": true,
            "icons": true,
            "rating": true,
            "active_installs": true,
            "downloaded": true
        }
    }
}
```

**Theme Search Endpoint:**

```
POST https://api.wordpress.org/themes/info/1.2/
{
    "action": "query_themes",
    "request": {
        "search": "blog",
        "per_page": 10,
        "fields": {
            "description": true,
            "screenshot_url": true,
            "rating": true,
            "downloaded": true
        }
    }
}
```

### 11.3 Installation Functions

Key functions to implement:

* `commandify_search_wordpress_plugins($query, $context)`
* `commandify_get_popular_plugins()`
* `commandify_install_plugin($slug)`
* `commandify_activate_plugin($slug, $plugin_file)`
* `commandify_is_plugin_installed($slug)`

Similar functions for themes:

* `commandify_search_wordpress_themes($query, $context)`
* `commandify_get_popular_themes()`
* `commandify_install_theme($slug)`
* `commandify_activate_theme($slug)`
* `commandify_is_theme_installed($slug)`

---

## 12. Dynamic Content & Pattern Detection

### 12.1 Overview

**Purpose:** Detect patterns in search query and generate contextual commands

**Examples:**

* User types: `admin@example.com` → Show user preview
* User types: `post #123` → Show post preview
* User types: `user #45` → Show user preview

### 12.2 Email Detection Generator

**Registration:**

```php
commandify_register_dynamic_generator([
    'id' => 'email-detector',
    'priority' => 10,
    'pattern' => '/^[a-zA-Z0-9._%-+]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/',
    'callback' => 'commandify_generate_user_by_email',
    'min_chars' => 5,
]);
```

### 12.3 Post ID Detection Generator

**Registration:**

```php
commandify_register_dynamic_generator([
    'id' => 'post-id-detector',
    'priority' => 10,
    'pattern' => '/^(?:post|#)\s*#?(\d+)$/i',
    'callback' => 'commandify_generate_post_by_id',
    'min_chars' => 3,
]);
```

### 12.4 User ID Detection Generator

**Registration:**

```php
commandify_register_dynamic_generator([
    'id' => 'user-id-detector',
    'priority' => 10,
    'pattern' => '/^(?:user|id)\s*#?(\d+)$/i',
    'callback' => 'commandify_generate_user_by_id',
    'min_chars' => 4,
]);
```

### 12.5 Preview Component Structure

```javascript
function CommandPreview({ command, onClose, onActionSelect }) {
    const { preview_data, actions } = command;
    
    return (
        <div className="commandify-preview">
            <div className="preview-header">
                <button onClick={onClose} className="back-button">
                    ← Back
                </button>
            </div>
            
            <div className="preview-content">
                {/* Avatar, title, subtitle, fields */}
            </div>
            
            <div className="preview-actions">
                {/* Action buttons */}
            </div>
        </div>
    );
}
```

---

## 13. Search Algorithm Specifications

### 13.1 Matching Strategies

**Priority Order:**

1. Exact match (score: 100)
2. Prefix match (score: 80)
3. Word boundary match (score: 70)
4. Contains in title (score: 60)
5. Keyword match (score: 40)
6. Description match (score: 30)
7. Fuzzy match (score: 20-50)

### 13.2 Scoring Algorithm

```php
function commandify_score_command($command, $query) {
    $query_lower = strtolower(trim($query));
    $title_lower = strtolower($command['title']);
    $score = 0;
    $matched_field = null;
    
    // 1. Exact match
    if ($title_lower === $query_lower) {
        $score = 100;
        $matched_field = 'title';
    }
    // 2. Prefix match
    elseif (strpos($title_lower, $query_lower) === 0) {
        $score = 80;
        $matched_field = 'title';
    }
    // ... additional matching logic
    
    // Boost by priority
    $score += ($command['priority'] ?? 10);
    
    return [
        'score' => $score,
        'matched_field' => $matched_field,
    ];
}
```

### 13.3 Result Sorting

**Sort order:**

1. Score (descending)
2. Priority (descending)
3. Title (alphabetical)

### 13.4 Result Limiting

* Static command matches: Up to 50 results
* Dynamic generator results: Up to 10 per generator
* Total results returned: Maximum 50

### 13.5 Debouncing Strategy

* **Client-side debounce:** 150ms
* **Purpose:** Prevent API spam while user is typing

---

## 14. UI/UX Specifications

### 14.1 Visual Design Principles

**Design Goals:**

* Clean and minimal
* Fast and responsive
* Keyboard-first
* Accessible
* Professional (matches WordPress admin)

**Color Palette:**

```scss
$primary-color: #2271b1;      // WordPress blue
$success-color: #00a32a;      // Green
$error-color: #d63638;        // Red
$warning-color: #dba617;      // Yellow
$text-primary: #1d2327;       // Dark gray
$text-secondary: #50575e;     // Medium gray
$border-color: #dcdcde;       // Light gray
$background: #ffffff;         // White
$overlay: rgba(0, 0, 0, 0.5); // Semi-transparent black
```

### 14.2 Palette Modal Design

**Dimensions:**

* Width: 600px (max-width on desktop)
* Max-height: 60vh
* Padding: 0
* Border-radius: 12px
* Box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15)

**Position:**

* Centered horizontally and vertically
* Top offset: 20vh from top

### 14.3 Search Input Design

**Specifications:**

* Height: 60px
* Font-size: 16px
* Padding: 0 20px
* Border-bottom: 1px solid #dcdcde
* Icon: Search icon (left side)
* Placeholder: "Type a command or search..."

### 14.4 Command Item Design

**Layout:**

```
[Icon] [Title + Description] [Badge] [Type Icon]
```

**States:**

* Default: background transparent
* Hover: background #f6f7f7
* Selected: background #2271b1, color white
* Disabled: opacity 0.5, cursor not-allowed

### 14.5 Toast Notifications

**Position:** Bottom-right corner (20px from edges)

**Design:**

* Width: 320px
* Padding: 16px
* Border-radius: 8px
* Box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15)
* Animation: Slide in from right

**Types:**

* Success: Green background, white text
* Error: Red background, white text
* Info: Blue background, white text

### 14.6 Responsive Design

```scss
@media (max-width: 768px) {
    .commandify-palette {
        max-width: calc(100% - 40px);
        margin: 0 20px;
    }
}

@media (max-width: 480px) {
    .commandify-overlay {
        padding-top: 10vh;
    }
    
    .commandify-palette {
        max-height: 80vh;
    }
}
```

---

## 15. Performance Requirements

### 15.1 Load Time Targets

* **Plugin initialization:** < 50ms
* **React bundle size:** < 100KB (gzipped)
* **First paint:** < 100ms after Cmd+K
* **Command search:** < 100ms
* **API response time:** < 200ms

### 15.2 Optimization Strategies

**PHP Backend:**

* Use transient caching (1 hour TTL)
* Lazy load dynamic generators
* Minimize database queries
* Use WordPress object cache when available

**React Frontend:**

* Debounce search input (150ms)
* Memoize expensive computations
* Use React.memo for command items

**API:**

* Limit results to 50 commands
* Compress responses (gzip)
* Implement rate limiting

### 15.3 Memory Management

**Prevent Memory Leaks:**

```javascript
useEffect(() => {
    const handleKeyDown = (e) => { /* ... */ };
    document.addEventListener('keydown', handleKeyDown);
    
    // Cleanup
    return () => {
        document.removeEventListener('keydown', handleKeyDown);
    };
}, []);
```

---

## 16. Error Handling Strategy

### 16.1 Error Types

**PHP Errors:**

* Invalid command registration
* Missing required fields
* Callback execution failure
* Permission denied
* Rate limit exceeded
* Network errors

**React Errors:**

* API fetch failures
* Invalid response format
* Render errors

### 16.2 Error Codes

| Code | HTTP Status | Description |
|---|---|---|
| invalid_nonce | 403 | Nonce verification failed |
| rate_limit_exceeded | 429 | Too many requests |
| command_not_found | 404 | Command doesn't exist |
| insufficient_permissions | 403 | User lacks capability |
| callback_failed | 500 | Callback execution error |

### 16.3 User-Friendly Error Messages

**Good Examples:**

* "Failed to save changes. Please try again."
* "Could not load commands. Please refresh the page."
* "This action requires admin permissions."

**Error Message Guidelines:**

* Be specific but not technical
* Suggest next steps
* Use friendly language
* Show retry options when applicable

---

## 17. Accessibility Requirements

### 17.1 WCAG 2.1 Level AA Compliance

* Keyboard navigable (100%)
* Screen reader compatible
* Sufficient color contrast (4.5:1 for text)
* Focus indicators visible
* Semantic HTML

### 17.2 Keyboard Navigation

| Key | Action |
|---|---|
| Cmd/Ctrl+K | Open/close palette |
| Escape | Close palette / Go back |
| ArrowDown | Select next command |
| ArrowUp | Select previous command |
| Enter | Execute selected command |
| Tab | Navigate between sections |
| Shift+Tab | Navigate backwards |

### 17.3 ARIA Labels

```jsx
<div 
    role="dialog"
    aria-modal="true"
    aria-label="Command palette"
>
    <input
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={results.length > 0}
        aria-controls="command-results"
        aria-activedescendant={`command-${selectedIndex}`}
    />
    
    <div
        id="command-results"
        role="listbox"
        aria-label="Commands"
    >
        {/* Command items */}
    </div>
</div>
```

### 17.4 Color Contrast

**Minimum Ratios:**

* Normal text: 4.5:1
* Large text (18pt+): 3:1
* Interactive elements: 3:1

### 17.5 Reduced Motion

```scss
@media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
    }
}
```

---

## 18. Internationalization

### 18.1 Text Domain

**Domain:** `commandify`

**Load text domain:**

```php
add_action('plugins_loaded', function() {
    load_plugin_textdomain(
        'commandify',
        false,
        dirname(plugin_basename(__FILE__)) . '/languages'
    );
});
```

### 18.2 Translatable Strings (PHP)

```php
// Simple translation
__('Search commands', 'commandify');

// With placeholder
sprintf(
    __('Found %d commands', 'commandify'),
    $count
);

// Plural
sprintf(
    _n('%d command found', '%d commands found', $count, 'commandify'),
    $count
);
```

### 18.3 Translatable Strings (React)

```javascript
import { __, _n, sprintf } from '@wordpress/i18n';

// Simple translation
__('Type a command or search...', 'commandify');

// With placeholder
sprintf(
    __('Executing %s...', 'commandify'),
    command.title
);
```

### 18.4 RTL Support

```scss
// Use logical properties
padding-inline-start: 20px;
margin-inline-end: 10px;

// Or use RTL-specific rules
[dir="rtl"] & {
    .command-icon {
        margin-left: 12px;
        margin-right: 0;
    }
}
```

---

## 19. WordPress Compatibility

### 19.1 Version Requirements

* **Minimum WordPress Version:** 6.2
* **Tested up to:** 6.4
* **Minimum PHP Version:** 7.4
* **Recommended PHP:** 8.0+

### 19.2 Multisite Support

```php
// Check if multisite
if (is_multisite()) {
    // Network-wide cache key
    $cache_key = 'commandify_commands_network_' . get_current_network_id();
} else {
    $cache_key = 'commandify_commands_cache';
}
```

### 19.3 Plugin Compatibility

Test with:

* Other command palette plugins
* Keyboard shortcut plugins
* Admin UI customization plugins

### 19.4 Gutenberg Compatibility

Ensure palette works in:

* Block editor
* Classic editor
* Site editor (FSE)
* Widget editor

---

## 20. Free vs Pro Feature Matrix

### 20.1 Free Version Features

**✅ Included in Free:**

* Basic command palette (Cmd+K)
* 3 command types (Navigation, Action, Search)
* ~24 built-in WordPress commands
* Plugin installation & activation
* Theme installation & activation
* Dynamic previews (email, post ID, user ID)
* Search with fuzzy matching
* Recent commands (last 20)
* Basic keyboard shortcuts
* Developer API (limited)
* Light mode only
* Basic settings page

### 20.2 Pro Version Features

**💎 Pro Only:**

* Form command type
* Toggle command type
* Unlimited command history
* Frequently used commands (AI learning)
* Dark mode
* Custom themes/appearance
* Customizable keyboard shortcuts
* Command favorites/bookmarks
* Custom command aliases
* Usage analytics dashboard
* WooCommerce integration
* ACF integration
* Elementor integration
* Bulk operations
* Plugin management (update, deactivate, delete)
* Custom post type auto-generation
* Advanced dynamic generators API
* Custom preview templates
* Command chaining
* Scheduled commands
* Multisite per-user settings
* White labeling
* Priority support

### 20.3 Upgrade Prompts

Show upgrade prompts when:

* User tries to use Form/Toggle commands
* User reaches history limit (20 items)
* User tries to customize shortcuts
* User tries to enable dark mode
* User views analytics (show "Pro feature" badge)

---

## 21. Development Guidelines

### 21.1 Code Standards

**PHP:**

* Follow WordPress Coding Standards
* Use WordPress functions over PHP equivalents
* Document all functions with PHPDoc
* Type hint where possible (PHP 7.4+)
* Use meaningful variable names

**JavaScript/React:**

* Use ES6+ syntax
* Functional components with hooks
* JSDoc comments for complex functions
* Consistent formatting (Prettier)

**SCSS:**

* BEM naming convention
* Nested selectors (max 3 levels)
* Use variables for colors/spacing
* Mobile-first approach

### 21.2 File Naming Conventions

* **PHP files:** `class-registry.php`, `class-rest-api.php`
* **React components:** `CommandPalette.jsx`, `SearchInput.jsx`
* **SCSS files:** `palette.scss`, `command.scss`
* **Constants:** `SCREAMING_SNAKE_CASE`
* **Functions:** `snake_case`
* **Classes:** `PascalCase`
* **React components:** `PascalCase`

### 21.3 Git Workflow

**Branches:**

* `main` - Production-ready code
* `develop` - Development branch
* `feature/` - New features
* `fix/` - Bug fixes
* `release/` - Release preparation

**Commit Messages:**

```
feat: Add plugin installation flow
fix: Resolve search debounce issue
docs: Update README with API examples
style: Format code with Prettier
refactor: Simplify command matching logic
test: Add tests for REST API endpoints
```

### 21.4 Testing Checklist

**Before Each Commit:**

* [ ] Code follows standards
* [ ] No console errors
* [ ] No PHP warnings/notices
* [ ] Translations work
* [ ] Keyboard navigation works
* [ ] Screen reader friendly
* [ ] Works in Chrome, Firefox, Safari
* [ ] Responsive on mobile

**Before Release:**

* [ ] All features work
* [ ] No security vulnerabilities
* [ ] Performance benchmarks met
* [ ] Documentation updated
* [ ] Changelog updated
* [ ] Version numbers bumped
* [ ] Tested on multiple WP versions
* [ ] Tested with popular plugins

---

## Summary

This technical specification provides a complete blueprint for building the Commandify WordPress plugin:

**✅ Key Features:**

* Complete architecture overview
* Detailed security requirements
* All data structures and schemas
* PHP backend specifications
* REST API endpoint definitions
* React frontend architecture
* All command type implementations
* Built-in commands list
* Plugin/theme installation flows
* Dynamic content generators
* Search algorithm details
* Complete UI/UX specifications
* Performance requirements
* Error handling strategy
* Accessibility guidelines
* Internationalization setup
* Free vs Pro feature matrix

**📊 Project Scope:**

* **Estimated Development Time:** 6-8 weeks
* **Lines of Code (Estimated):** ~5,000-7,000
* **Total Commands:** ~24 built-in + unlimited custom
* **Browser Support:** Latest 2 versions of major browsers
* **WordPress Support:** 6.2+
* **PHP Support:** 7.4+

This document serves as the single source of truth for all development decisions and can be used directly with AI coding assistants like Cursor AI to build the complete plugin.