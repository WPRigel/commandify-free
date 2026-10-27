/**
 * Shared request execution for actions and forms, including bounded batch jobs.
 *
 * @param {Object} data Command request data.
 * @return {Promise<Object>} Final command response.
 */
export async function executeCommand( data ) {
	let requestData = { ...data };
	for ( let batch = 0; batch < 10000; batch++ ) {
		const response = await fetch( window.commandifyData.apiUrl + '/execute', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'X-WP-Nonce': window.commandifyData.nonce,
			},
			body: JSON.stringify( requestData ),
		} );
		const result = await response.json();
		if ( ! response.ok ) {
			throw new Error( result.message || `HTTP ${ response.status }` );
		}
		if ( ! result.success || result.data?.continue !== true ) {
			return result;
		}
		const nextOffset = result.data.offset;
		if ( ! Number.isInteger( nextOffset ) || nextOffset <= ( requestData.offset || 0 ) ) {
			throw new Error( 'Batch processing made no progress. Please try again.' );
		}
		requestData = { ...requestData, offset: nextOffset };
	}
	throw new Error( 'Batch processing exceeded its request limit.' );
}

/**
 * Get the object being viewed in either WordPress editor or frontend context.
 *
 * @return {number|null} Post ID.
 */
export function getCurrentPostId() {
	const editor = window.wp?.data?.select( 'core/editor' );
	const value = new URLSearchParams( window.location.search ).get( 'post' ) ||
		editor?.getCurrentPostId?.() || window.commandifyData?.postId;
	return Number( value ) || null;
}
