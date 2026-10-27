import { useEffect, useState } from '@wordpress/element';

function useContentSearch( query, enabled ) {
	const [ state, setState ] = useState( { query: '', results: [], loading: false, failed: false } );
	const term = query.trim();
	const active = enabled && term.length >= 3 && term.length <= 200;

	useEffect( () => {
		if ( ! active ) {
			return;
		}
		const controller = new AbortController();
		setState( { query: term, results: [], loading: true, failed: false } );
		const timer = setTimeout( async () => {
			try {
				const response = await fetch( `${ window.commandifyData.apiUrl }/content-search?query=${ encodeURIComponent( term ) }`, {
					headers: { 'X-WP-Nonce': window.commandifyData.nonce },
					signal: controller.signal,
				} );
				if ( ! response.ok ) {
					throw new Error( 'Content search failed' );
				}
				const results = await response.json();
				if ( ! controller.signal.aborted ) {
					setState( { query: term, results, loading: false, failed: false } );
				}
			} catch ( error ) {
				if ( ! controller.signal.aborted ) {
					setState( { query: term, results: [], loading: false, failed: true } );
				}
			}
		}, 300 );
		return () => {
			clearTimeout( timer );
			controller.abort();
		};
	}, [ active, term ] );

	return {
		results: active && state.query === term ? state.results : [],
		loading: active && ( state.query !== term || state.loading ),
		failed: active && state.query === term && state.failed,
	};
}

export default useContentSearch;
