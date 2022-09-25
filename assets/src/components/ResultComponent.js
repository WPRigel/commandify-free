import { useEffect, Suspense, lazy, useMemo } from "@wordpress/element";
import { useSelect, withSelect } from "@wordpress/data";
import { addAction, removeAction } from '@wordpress/hooks';
import Loader from './Loader';

const ResultComponent = () => {
	// const SelectedComponent = lazy( () => import( './SearchContext/' + selectedSearch.component ) );

	const selectedSearch = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getSelectedSearch()
	);
	const searchTerm = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getSearchTerm()
	);

	const isSearchBoxFocused = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).isSearchBoxFocused()
	);

	const SelectedComponent = useMemo(() => lazy( () => import( './SearchContext/' + selectedSearch.component ) ), [
		isSearchBoxFocused
	]);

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
