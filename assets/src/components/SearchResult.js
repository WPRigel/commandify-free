import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect, useState } from '@wordpress/element';
import { groupBy, map } from 'lodash';
import Fuse from 'fuse.js';
import ListPreview from './ListPreview.js';
import NoDataFound from './NoDataFound.js';
import ResultComponent from './ResultComponent';

const SearchResult = () => {
	const [ items, setItems ] = useState( [] );
	let searchItemGroups = [];

	let searchItems = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getSearchItems()
	);

	console.log( searchItems );

	const step = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getStep()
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
			return;
		}

		setSearchTerm( '' );
		setSelectedSearch( value );
		setStep(2);
	};

	const renderLabel = ( item ) => {
		return item.title;
	}

	useEffect( () => {
		if ( searchTerm ) {
			const options = {
				threshold: 0.2,
				includeMatches: true,
				keys: [ 'terms' ],
			};

			const fuse = new Fuse( searchItems, options );
			const result = fuse.search( searchTerm );
			searchItems = map( result, 'item' );
			setItems( searchItems );
		}
	}, [ searchTerm ] );

	if ( searchTerm && 1 === step ) {
		if ( items.length <= 0 ) {
			return (
				<div className="search-results">
					<NoDataFound>
						No data found for your search.
					</NoDataFound>
				</div>
			)
		}

		return (
			<div className="search-results">
				<ListPreview
					items={ items }
					filteredItem={ groupBy( items, 'group' ) }
					handleItemSelect={ handleItemSelect }
					group={ true }
					renderLabel={ renderLabel }
				/>
			</div>
		)
	}

	if ( 2 === step ) {
		return (
			<div className="search-results">
				<ResultComponent/>
			</div>
		);
	}

	return false;
};

export default SearchResult;
