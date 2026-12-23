# Development and verification

Commandify Free and Commandify Pro are independently installed plugins in separate repositories. Free requires no billing SDK. Pro requires Free 1.1.0+ and a site-activated EDD license; it registers its own licensing screen even while its features are locked.

## Required checks

Install dependencies with `composer install` and `npm ci`, then run:

```sh
composer validate --strict
composer lint:php
composer test
composer lint
npm run lint:js
npm run lint:css
npm test
npm run build
npm run package
```

CI runs PHP 8.0–8.4 tests/syntax, WPCS/PHP compatibility, JS/SCSS lint, tests, reproducible bundle checks and package creation. None of these jobs publish releases. `artifacts/commandify.zip` contains only Free runtime files and production Composer dependencies. Packaging uses a temporary staging folder and preserves local development dependencies.

## Add-on compatibility

The `commandify_pro_is_active` filter lets add-ons report current entitlement without embedding a licensing implementation in Free. `window.commandifyAPI.version = 1` exposes `calculateContextBoost` for separately built add-ons. Pro assets depend on the Free `commandify` script handle. Commands, hooks, REST paths, settings and user meta retain their existing identifiers.

Install this Free update before installing the separate Pro add-on. The previous embedded `pro/` directory and Freemius initialization are removed. A leftover embedded Pro directory from a manual overwrite is never loaded by Free 1.1.0. Pro checks the minimum Free version and runtime classes before initializing features, regardless of activation order.

## Verification and rollback

Free regressions live here; Pro feature regressions, license tests and the local WordPress/WooCommerce integration suite live in `WPRigel/commandify-pro`. Its local integration suite intercepts EDD HTTP for a disposable test activation and restores license options afterwards. There is no production development-mode license bypass.

Before upgrading an existing paid installation, retain a plugin/database backup and obtain the customer's EDD key. Existing Freemius license keys/subscriptions do not automatically become EDD entitlements; no Freemius/customer data is deleted. For a code rollback, deactivate the new Pro add-on before restoring the previous combined plugin package. Preserve subsequent database changes; a full SQL rollback is separate and destructive to newer data.

The command executor still requires manage_options plus object capabilities and a valid nonce. The source split preserves the existing Free behavior and Pro integrations. Full Elementor, Bricks, CF7/Flamingo and User Switching runtime checks require those host plugins. Existing WordPress Scripts/Sass deprecation notices remain a separate toolchain upgrade.

## Unified settings

Settings > Commandify uses General, Performance and User Preferences tabs. Pro contributes the final License tab through `commandify_settings_tabs` / `commandify_settings_tab_license`, even while unlicensed. The existing Settings API field/section registrations remain available to add-ons. Saves include an internal `_tab` marker and update only fields registered in that tab's section; unrelated global settings and inactive Pro values are preserved. Personal preferences use the existing profile validation and current user ID.

Run `wp --user=<administrator> eval-file tests/local-settings.php` on the named local development host to verify rendered tabs and real options API persistence. It tests Free alone or the active Free+Pro pair, restores the exact original option in finally, and never modifies license keys.

`wp eval-file tests/local-preferences.php` additionally exercises the real local HTTP form with disposable administrator/subscriber accounts: missing/invalid nonces, authorized saves, role rejection and protection against a posted target user ID. It deletes the fixture accounts/sessions in finally. Neither settings suite activates a test license.

## Automatic WordPress.org releases (Free only)

This repository publishes the Free plugin to the existing WordPress.org slug `commandify` using the 10up deploy action. The GitHub repository name can differ from the WordPress.org slug.

1. On a new GitHub repository, import the cleaned branches and historical tags before configuring publishing. Keep the default branch on `main`.
2. Merge the tested release changes into `main`. Keep the plugin header, runtime constant, npm package and lock versions, readme Stable tag and translation template in sync. Add a readme changelog heading for the release.
3. In GitHub Actions, select **Deploy to WordPress.org** and run it manually on `main`. This previews the release by building and verifying `commandify-release-package`, which is available in the run's artifacts.
4. To enable publishing, set the GitHub Actions repository variable `WORDPRESS_ORG_DEPLOY_REPOSITORY` to the exact `owner/repository` name. Add `SVN_USERNAME` and `SVN_PASSWORD` as Actions secrets in that same repository. Use the SVN password for a WordPress.org account with commit access to `commandify`.
5. Once the preview succeeds, tag the reviewed `main` commit and push just the new release tag. Published tags are immutable.

```sh
# From the verified main commit, after the preview and repository setup above:
git tag -a v1.1.1 -m "Release 1.1.1"
git push origin v1.1.1
```

The release workflow waits for the PHP 8.0–8.4, WPCS and JS/CSS checks, then unpacks the exact ZIP those checks built. It verifies mandatory runtime files and rejects Pro code, licensing SDKs, development dependencies and symlinks. On a tag push it also checks that the commit is on `main`, that the tag matches the package metadata, and that the version is unused on WordPress.org. The deploy action receives the verified directory, updates SVN trunk and creates the version tag. The deployed ZIP is kept as an artifact for 30 days. WordPress.org banners and icons belong in `.wordpress-org`, outside the runtime ZIP.

PRs, branch pushes and the manual preview run without publishing or needing SVN credentials. When WordPress.org Release Confirmation is enabled, a committer must also confirm the release in WordPress.org after the SVN upload.

```sh
npm run release:validate
npm test
npm run package
unzip -q artifacts/commandify.zip -d /tmp/commandify-package-review
node scripts/verify-release-package.cjs /tmp/commandify-package-review/commandify
```

## Update only the WordPress.org readme

To change `readme.txt` on WordPress.org without a new version, merge the change into `main` and run **Update WordPress.org readme** in GitHub Actions on `main`. It updates `readme.txt` in SVN trunk and in the live version's tag, and nothing else. It stops if the readme's Stable tag is not the live version.

## Fallback content search

When no visible command matches, a query of 3–200 characters searches post titles, excerpts and content after 300 ms. Results are limited to 10 across public UI post types and attachments, excluding unreadable content and types set through `commandify_content_search_excluded_post_types`. The separate `commandify_excluded_post_types` filter only controls command registration, so Pro integrations can replace duplicate search commands without hiding their content. Post results reuse existing action hooks; attachments offer Edit Media and View File. Requests require an administrator REST nonce and are cancelled on query/view changes.

Run `wp eval-file tests/local-content-search.php` on localhost for disposable REST/query/action fixtures. Repeat with `--skip-plugins=commandify-pro` for Free alone; fixtures are removed in finally. `npm test` covers debounce, stale requests, disabled views and request errors.
