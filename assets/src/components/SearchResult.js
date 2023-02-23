import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect, useState } from '@wordpress/element';
import { isURL } from '@wordpress/url';
import { map } from 'lodash';
import Fuse from 'fuse.js';
import ListPreview from './ListPreview.js';
import NoDataFound from './NoDataFound.js';
import ResultComponent from './ResultComponent';
import { BACKSPACE } from '@wordpress/keycodes';

const SearchResult = () => {
	const [ items, setItems ] = useState( [] );

	let searchItems = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getSearchItems()
	);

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
	const resetToFirstStep = actions && actions.resetToFirstStep;

	const handleItemSelect = ( value ) => {
		if ( 'menu' === value.type ) {
			setSelectedSearch( value );
			resetSearch();

			console.log( value.url );
			window.location.replace( value.url );
			return;
		}

		setSearchTerm( '' );
		setSelectedSearch( value );
		setStep(2);
	};

	const renderLabel = ( item ) => {
		let icon = '<span class="dashicons-before dashicons-admin-generic"></span>';

		if ( typeof item.icon !== 'undefined' ) {
			if ( item.icon.indexOf( 'dashicons' ) !== -1 ) {
				icon = '<span class="dashicons-before ' + item.icon + '"></span>';
			}

			if ( item.icon.indexOf( 'svg' ) !== -1 ) {
				const url = "background-image:url('"+item.icon+"') !important;";
				icon = '<span class="wp-menu-image svg" style="'+url+'"></span>';
			}

			if ( isURL( item.icon ) && item.icon.indexOf( 'svg' ) === -1 ) {
				icon = '<span class="wp-menu-image img"><img src="' + item.icon + '" /></span>';
			}
		}

		let label = icon + '<span class="title">' + item.title + '</span>';

		if ( typeof item.subtitle !== 'undefined' && '' != item.subtitle ) {
			label += '<span class="subtitle">' + item.subtitle + '</span>';
		}

		return label;
	}

	const onBackSpaceKeyDown = ( event ) => {
		const { keyCode } = event;

		if ( keyCode === BACKSPACE && 2 === step && '' === searchTerm ) {
			resetToFirstStep();
		}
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

		window.addEventListener( 'keydown', onBackSpaceKeyDown );

		return () => {
			window.removeEventListener( 'keydown', onBackSpaceKeyDown );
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
