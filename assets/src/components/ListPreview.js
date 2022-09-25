import { useState, useEffect, Fragment, useRef } from '@wordpress/element';
import { useDispatch, useSelect } from '@wordpress/data';
import useKeyPress from '../hooks/KeyPress.js';
import SearchResultItem from './SearchResultItem.js';

const ListPreview = ( { items, handleItemSelect, filteredItem, group } ) => {
	const listRef = useRef( null );
	const [ cursor, setCursor ] = useState( 0 );

	const downPress = useKeyPress( 'ArrowDown' );
	const upPress = useKeyPress( 'ArrowUp' );
	const enterPress = useKeyPress( 'Enter' );
	const itemData = items.map( ( element, index ) => {
		element.key = index;
		return element;
	} );

	const isSearchBoxFocused = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).isSearchBoxFocused()
	);
	const actions = useDispatch( 'wp-spot-search/data' );

	const setIsSearchBoxFocused = ( flag ) => {
		if ( isSearchBoxFocused ) {
			actions.setSearchBoxFocused( flag );
		}
	}

	useEffect( () => {
		if ( itemData.length && downPress ) {
			setCursor( ( prevState ) =>
				prevState < itemData.length - 1 ? prevState + 1 : 0
			);

			listRef.current.focus();
			setIsSearchBoxFocused( false );
		}
	}, [ downPress ] );

	useEffect( () => {
		if ( itemData.length && upPress ) {
			setCursor( ( prevState ) =>
				prevState > 0 ? prevState - 1 : itemData.length - 1
			);
			listRef.current.focus();
			setIsSearchBoxFocused( false );
		}
	}, [ upPress ] );

	useEffect( () => {
		if ( itemData.length && enterPress ) {
			handleItemSelect( itemData[ cursor ] );
			setIsSearchBoxFocused( false );
		}
	}, [ cursor, enterPress ] );

	if ( group ) {
		return (
			<>
				<div className="search-items" ref={ listRef }>
					{ Object.keys( filteredItem ).map( ( searchItem, index ) => (
						<Fragment key={ index }>
							<div className="search-item-group">{ searchItem }</div>
							<ul>
								{ filteredItem[ searchItem ] &&
									filteredItem[ searchItem ].map( ( item ) => (
										<SearchResultItem
											key={ item.key }
											active={
												item.key === cursor
											}
											item={ item }
											setSelected={
												handleItemSelect
											}
										>
											{ item.title }
										</SearchResultItem>
									) ) }
							</ul>
						</Fragment>
					) ) }
				</div>
			</>
		);
	}

	return (
		<div className="search-items" ref={ listRef }>
			<ul>
				{ filteredItem.map( ( item ) => (
						<SearchResultItem
							key={ item.key }
							active={
								item.key === cursor
							}
							item={ item }
							setSelected={
								handleItemSelect
							}
						>
							{ item.label }
						</SearchResultItem>
				) ) }
			</ul>
		</div>
	)
};

export default ListPreview;
