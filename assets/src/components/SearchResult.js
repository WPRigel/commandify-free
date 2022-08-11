import { useState, useEffect, Fragment } from '@wordpress/element';
import SearchResultItem from './SearchResultItem.js';
import useKeyPress from '../hooks/KeyPress.js';
import { useDispatch, useSelect } from '@wordpress/data';
import { groupBy, map } from 'lodash';
import Fuse from 'fuse.js';

const SearchResult = () => {
	let searchItemGroups = [];

	let searchItems = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getSearchItems()
	);

	const searchTerm = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getSearchTerm()
	);

	const actions = useDispatch( 'wp-spot-search/data' );
	const setSelectedSearch = actions && actions.setSelectedSearch;
	const resetSearch = actions && actions.resetSearch;
	const setSearchTerm = actions && actions.setSearchTerm;

	const [ cursor, setCursor ] = useState( 0 );

	const downPress = useKeyPress( 'ArrowDown' );
	const upPress = useKeyPress( 'ArrowUp' );
	const enterPress = useKeyPress( 'Enter' );
	const searchInputBox = document.getElementById(
		'wp-spot-search-input-box'
	);

	const handleSearchSelect = ( value ) => {
		if ( 'menu' === value.type ) {
			setSelectedSearch( value );
			resetSearch();
			window.location.replace( value.url );
		}

		if ( 'action-get' === value.type ) {
			value.data = [];
			setSearchTerm( '' );
			setSelectedSearch( value );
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
		searchItems = searchItems.map( ( element, index ) => {
			element.id = index;
			return element;
		} );
		searchItemGroups = groupBy( searchItems, 'group' );
	}

	useEffect( () => {
		if ( searchItems.length && downPress && searchTerm ) {
			setCursor( ( prevState ) =>
				prevState < searchItems.length - 1 ? prevState + 1 : 0
			);
		}
	}, [ downPress ] );

	useEffect( () => {
		if ( searchItems.length && upPress && searchTerm ) {
			setCursor( ( prevState ) =>
				prevState > 0 ? prevState - 1 : searchItems.length - 1
			);
		}
	}, [ upPress ] );

	useEffect( () => {
		if ( searchItems.length && enterPress ) {
			handleSearchSelect( searchItems[ cursor ] );
		}

		if ( searchItems[ cursor ] && searchInputBox && searchTerm ) {
			searchInputBox.value = searchItems[ cursor ].title;
		}
	}, [ cursor, enterPress ] );

	return (
		searchTerm && (
			<div className="search-results">
				<div className="search-items">
					{ Object.keys( searchItemGroups ).map(
						( searchItem, index ) => (
							<Fragment key={ index }>
								<div className="search-item-group">
									{ searchItem }
								</div>
								<ul>
									{ searchItemGroups[ searchItem ] &&
										searchItemGroups[ searchItem ].map(
											( item ) => (
												<SearchResultItem
													key={ item.id }
													active={
														item.id === cursor
													}
													item={ item }
													setSelected={
														handleSearchSelect
													}
												/>
											)
										) }
								</ul>
							</Fragment>
						)
					) }
				</div>
				<div className="search-item-preview">
					<p>This is a menu preview</p>
					<p>Test view for menu</p>
				</div>
			</div>
		)
	);
};

export default SearchResult;
