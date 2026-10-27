import DOMPurify from 'dompurify';

/**
 * Sanitize rich previews and modal content with an HTML-only allowlist.
 *
 * @param {string} html Untrusted HTML.
 * @return {string} Safe HTML.
 */
export function sanitizeHtml( html ) {
	return DOMPurify.sanitize( html || '', {
		USE_PROFILES: { html: true },
		FORBID_TAGS: [ 'iframe', 'object', 'embed', 'form', 'input', 'button', 'style' ],
		FORBID_ATTR: [ 'style', 'srcdoc' ],
	} );
}
