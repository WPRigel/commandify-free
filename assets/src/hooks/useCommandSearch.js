import { useEffect, useMemo, useRef, useState } from '@wordpress/element';

const NO_RESULTS = [];

function filterByText( items, query ) {
	const term = query.trim().toLowerCase();
	if ( ! term ) {
		return items;
	}
	return items.filter( ( item ) => `${ item.title || '' } ${ item.description || '' }`.toLowerCase().includes( term ) );
}

/**
 * Results for the open search command or submenu.
 *
 * Fetched results are stored with the command and query they answer, and are only
 * returned while both are still current. Everything else is reported as loading.
 *
 * @param {Object|null} searchMode    Open search command or submenu. A new object forces a new request.
 * @param {string}      query         Current query.
 * @param {number}      debounceDelay Default delay before a request, in milliseconds.
 * @param {Function}    onError       Called when the current request fails.
 * @return {{results: Array, loading: boolean}} Results for the current query only.
 */
function useCommandSearch( searchMode, query, debounceDelay, onError ) {
	const [ response, setResponse ] = useState( { searchMode: null, query: '', results: NO_RESULTS } );
	const onErrorRef = useRef( onError );
	onErrorRef.current = onError;

	const tooShort = !! searchMode && ! searchMode.isSubmenu && query.length < ( searchMode.min_chars || 0 );

	// Submenus and preloaded commands are filtered in the browser.
	let localItems = null;
	if ( searchMode?.isSubmenu ) {
		localItems = searchMode.actions || NO_RESULTS;
	} else if ( searchMode?.instant_results && searchMode.static_results ) {
		localItems = searchMode.static_results;
	}
	const localResults = useMemo( () => localItems && filterByText( localItems, query ), [ localItems, query ] );

	const needsRequest = !! searchMode && ! localItems && ! tooShort;

	useEffect( () => {
		if ( ! needsRequest ) {
			return;
		}

		const customDebounce = typeof searchMode.debounce === 'number' ? searchMode.debounce : debounceDelay;
		const controller = new AbortController();
		const timer = setTimeout( async () => {
			let results = NO_RESULTS;
			try {
				const reply = await fetch( window.commandifyData.apiUrl + '/execute', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						'X-WP-Nonce': window.commandifyData.nonce,
					},
					body: JSON.stringify( {
						command_id: searchMode.id,
						search_query: query,
						context: searchMode.params || {},
					} ),
					signal: controller.signal,
				} );
				if ( ! reply.ok ) {
					throw new Error( `HTTP error! status: ${ reply.status }` );
				}
				const data = await reply.json();
				if ( ! data?.success || ! Array.isArray( data.results ) ) {
					throw new Error( 'Invalid search response' );
				}
				results = data.results;
			} catch ( err ) {
				if ( ! controller.signal.aborted ) {
					onErrorRef.current( err );
				}
			}
			if ( ! controller.signal.aborted ) {
				setResponse( { searchMode, query, results } );
			}
		}, query.length === 0 ? 0 : customDebounce );

		return () => {
			clearTimeout( timer );
			controller.abort();
		};
	}, [ needsRequest, searchMode, query, debounceDelay ] );

	if ( ! searchMode || tooShort ) {
		return { results: NO_RESULTS, loading: false };
	}
	if ( localItems ) {
		return { results: localResults, loading: false };
	}
	const isCurrent = response.searchMode === searchMode && response.query === query;
	return { results: isCurrent ? response.results : NO_RESULTS, loading: ! isCurrent };
}

export default useCommandSearch;
