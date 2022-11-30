import { useEffect, useState, Suspense, lazy, useMemo } from "@wordpress/element";
import { useSelect, useDispatch } from "@wordpress/data";
import { addAction, applyFilters, doAction, removeAction } from '@wordpress/hooks';
import Loader from './Loader';

const ResultComponent = () => {
	const [ enterPress, setEnterPress ] = useState( false );

	const selectedSearch = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getSelectedSearch()
	);

	const searchTerm = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getSearchTerm()
	);

	const isSearchBoxFocused = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).isSearchBoxFocused()
	);

	const actions = useDispatch( 'wp-spot-search/data' );

	const componentObject = applyFilters( 'wpspot_search_component_object', {
		'Posts': lazy( () => import( './SearchContext/Posts' ) ),
		'Users': lazy( () => import( './SearchContext/Users' ) ),
	} );

	const SelectedComponent = useMemo(() => componentObject[selectedSearch.component], [] );

	const handleSearch = ( e ) => {
		if ( 'Enter' === e.key ) {
			setEnterPress(true);
		}
	}

	useEffect(() => {
		let isMounted = true;

		if ( isMounted ) {
			window.addEventListener( 'keydown', handleSearch );

			addAction( 'wpspotsearch_select_item', 'wpSpotSearch', () => {
				setEnterPress(false);
				actions.setSearchBoxFocused( false );
			} );
		}

		// cleanup this component.
		return () => {
			isMounted = false;
			window.removeEventListener( 'keydown', handleSearch );
			removeAction( 'wpspotsearch_select_item', 'wpSpotSearch' );
		};
	}, [] );

	useEffect(() => {
		if ( enterPress && isSearchBoxFocused && '' !== searchTerm ) {
			doAction( 'wpspotsearch_do_search', searchTerm, selectedSearch );
			setEnterPress(false);
			actions.setSearchBoxFocused( false );
		}
	}, [ enterPress, isSearchBoxFocused ] )

	useEffect( () => {
		setEnterPress( false );
		actions.setSearchBoxFocused( true );
	}, [ searchTerm ] );


	return (
		<Suspense fallback={<Loader />}>
			<SelectedComponent />
		</Suspense>
	);

};

export default ResultComponent;

// export default withSelect( ( select ) => {
// 	return {
// 		step: select( 'wp-spot-search/data' ).getStep(),
// 		selectedSearch: select( 'wp-spot-search/data' ).getSelectedSearch(),
// 		searchTerm: select( 'wp-spot-search/data' ).getSearchTerm(),
// 		isSearchBoxFocused: select( 'wp-spot-search/data' ).isSearchBoxFocused(),
// 	}
// } )( ResultComponent );
