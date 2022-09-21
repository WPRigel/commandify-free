import { useDispatch, useSelect } from '@wordpress/data';
import { groupBy, map } from 'lodash';
import Fuse from 'fuse.js';
import ListPreview from './ListPreview.js';
import ResultComponent from './ResultComponent';

const SearchResult = () => {
	let searchItemGroups = [];

	let searchItems = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getSearchItems()
	);

	const step = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getStep()
	);

	const selectedSearch = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getSelectedSearch()
	);

	const searchTerm = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getSearchTerm()
	);

	const actions = useDispatch( 'wp-spot-search/data' );
	const setSelectedSearch = actions && actions.setSelectedSearch;
	const resetSearch = actions && actions.resetSearch;
	const setSearchTerm = actions && actions.setSearchTerm;
	const setStep = actions && actions.setStep;

	const handleItemSelect = ( value ) => {
		if ( 'menu' === value.type ) {
			setSelectedSearch( value );
			resetSearch();
			window.location.replace( value.url );
		}

		if ( 'action-get' === value.type ) {
			value.data = [];
			setSearchTerm( '' );
			setSelectedSearch( value );
			setStep(2);
		}
	};

	if ( searchTerm ) {
		const options = {
			threshold: 0.2,
			includeMatches: true,
			keys: [ 'terms' ],
		};

		const fuse = new Fuse( searchItems, options );
		const result = fuse.search( searchTerm );
		searchItems = map( result, 'item' );
		searchItemGroups = groupBy( searchItems, 'group' );
	}

	if ( searchTerm && 1 === step ) {
		return (
			<div className="search-results">
				<ListPreview
					items={ searchItems }
					filteredItem={ searchItemGroups }
					handleItemSelect={ handleItemSelect }
					group={ true }
				/>
			</div>
		)
	}

	if ( 2 === step ) {
		return (
			<div className="search-results">
				<ResultComponent
					selectedSearch={ selectedSearch }
					searchTerm={ searchTerm }
				/>
			</div>
		);
	}

	return false;
};

export default SearchResult;
