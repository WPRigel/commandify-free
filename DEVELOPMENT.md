# Development and verification

Install dependencies with `composer install` and `npm ci`. Both lockfiles are committed. Composer's autoloader only registers classes; plugin functions are loaded explicitly by the WordPress entry point so CLI tooling can run outside WordPress.

## Required checks

```sh
composer validate --strict
composer lint:php
composer test
composer lint
npm run lint:js
npm run lint:css
npm test
npm run build:all
```

GitHub Actions runs syntax and regression tests on PHP 8.0, 8.1, 8.2, 8.3 and 8.4. WPCS/PHPCS and PHPCompatibilityWP run on PHP 8.2. Node 22 runs JavaScript/SCSS lint, browser-logic regression tests and production builds, then verifies that committed bundles match the source. These checks do not publish releases.

The coding-standard profile covers all production PHP. A few query-specific PHPCS annotations document SQL built from fixed fragments with prepared values, or trusted prefix-derived table names. Fluent Forms public hook names are preserved. SCSS specificity ordering and selector naming are intentionally configurable because the palette and dark theme override WordPress and third-party styles; syntax, invalid properties, duplicate selectors and other standard checks remain enabled.

## Local WordPress integration checks

On the provided Local site, use its PHP binary/configuration and WP-CLI:

```sh
php /path/to/wp-cli.phar --path=/path/to/wordpress \
  --require=tests/local-bootstrap.php eval-file tests/local-integration.php
```

The CLI-only bootstrap enables Pro code within that process and blocks outbound HTTP. The suite only accepts the named local development hosts. It creates disposable accounts, private/draft posts, a WooCommerce product/order and a separate private post type for bulk deletion; it removes them in `finally`. Mail is intercepted within the process. Never point this suite at production.

For browser smoke checks, verify both free and Pro states: shortcut opening/closing, command search, server-backed post search, the Pro default groups, `toggle comments`, `>` settings, and a pattern preview such as `#1`. Use disposable records for mutations and restore temporary development configuration afterwards. Elementor, Bricks, Contact Form 7/Flamingo and User Switching require their respective host plugins for full integration testing.

## Command execution contract

- The palette and its action executor require `manage_options` in addition to the command capability; a nonce alone is not authorization.
- Dynamic integrations authorize the target object before reading or changing it. Command IDs must not be used to bypass object checks.
- Registered commands share capability/disabled-state checks between discovery and execution. Errors and REST responses propagate without being converted to success.
- Action/form requests use the same JavaScript executor. Delete batches query the remaining set rather than applying an increasing SQL offset; thumbnail batches advance by the objects actually visited.
- Search effects cancel superseded requests; pattern responses also verify the current query before updating the UI. Rich HTML uses DOMPurify.

## Review limitations

Full host-plugin testing requires installed Elementor, Bricks, Contact Form 7/Flamingo and User Switching. Freemius entitlement transitions must also be checked with real free/premium packages before a release. The development-mode tests exercise Pro behavior without modifying licensing records. The existing WordPress Scripts/Sass toolchain emits deprecation notices during successful builds; a major toolchain migration is a separate change.
