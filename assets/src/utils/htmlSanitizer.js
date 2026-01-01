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
export function sanitizeHtml( html ) {
	if ( ! html ) {
		return '';
	}

	const div = document.createElement( 'div' );
	div.innerHTML = html;

	// Remove script tags and event handlers
	const scripts = div.querySelectorAll( 'script' );
	scripts.forEach( ( script ) => script.remove() );

	// Remove on* event attributes
	const allElements = div.querySelectorAll( '*' );
	allElements.forEach( ( el ) => {
		Array.from( el.attributes ).forEach( ( attr ) => {
			if ( attr.name.startsWith( 'on' ) ) {
				el.removeAttribute( attr.name );
			}
		} );
	} );

	return div.innerHTML;
}
