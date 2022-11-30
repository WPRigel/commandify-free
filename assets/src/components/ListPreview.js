import { useState, useEffect, Fragment, useRef, useCallback, RawHTML } from '@wordpress/element';
import { useDispatch } from "@wordpress/data";
import { doAction } from '@wordpress/hooks';
import { groupBy, find, flatten } from 'lodash';

const ListPreview = ( { items, handleItemSelect, group, renderLabel } ) => {
	const [focusedIndex, setFocusedIndex] = useState(0);
	const [pressEnter, setPressEnter] = useState(false);
	const [ listItems, setListItems ] = useState({});
	const resultContainer = useRef(null);
	const actions = useDispatch( 'wp-spot-search/data' );

	const handleKeyDown = useCallback( e => {
		const { key } = e;

		// select the current item
		if ( key === 'Enter' ) {
			setPressEnter( true );
		}

		// move up
		if ( key === 'ArrowUp' ) {
			e.preventDefault();

			setFocusedIndex( ( prevState ) => {
				return prevState > 0 ? prevState - 1 : items.length - 1
			} );

			actions.setSearchBoxFocused( false );
		}

		// move down
		if ( key === 'ArrowDown' ) {
			e.preventDefault();

			setFocusedIndex( ( prevState ) => {
				return prevState < items.length - 1 ? prevState + 1 : 0
			} );

			actions.setSearchBoxFocused( false );
		}
	}, [ items ] );

	const handleSubmit = () => {
		const allItems = flatten( Object.values( listItems ) );
		const selectedItem = find( allItems, [ 'key', focusedIndex ] );
		handleItemSelect( selectedItem );
		doAction( 'wpspotsearch_select_item', selectedItem );
	};

	const getFilteredItem = () => {
		let i = 0;
		let resultItems = {};
		const filteredItem = groupBy( items, 'group' );

		Object.keys( filteredItem ).map( (item) => {
			resultItems[item] = filteredItem[item].map((list) => {
				list.key = i;
				i++;
				return list;
			});
		} );

		return resultItems;
	}

	useEffect( () => {
		if ( pressEnter ) {
			handleSubmit();
			setPressEnter(false);
			actions.setSearchBoxFocused( false );
		}

	}, [ pressEnter ] );

	useEffect( () => {
		if ( ! resultContainer.current ) return;

		resultContainer.current.scrollIntoView({
		  	block: "center",
		});

	  }, [ focusedIndex ] );

	useEffect( () => {
		window.addEventListener( 'keydown', handleKeyDown );

		if ( group ) {
			setListItems( getFilteredItem() );
		} else {
			setListItems( items.map( ( item, index ) => {
				item.key = index;
				return item;
			} ) );
		}

		// cleanup this component.
		return () => {
			window.removeEventListener( 'keydown', handleKeyDown );
		};
	}, [ items ] );


	if ( group ) {
		return (
			<div className="search-items" id="wp-spot-search-items">
				{ Object.keys( listItems ).map( ( searchItem, index ) => (
					<Fragment key={ index }>
						<div className="search-item-group">{ searchItem }</div>
						<ul>
							{ listItems[ searchItem ] &&
								listItems[ searchItem ].map( ( item ) => (
									<li
										key={ item.key }
										className={ `item-${item.key} ${ item.key === focusedIndex ? 'active' : '' }` }
										ref={ item.key === focusedIndex ? resultContainer : null }
									>
										<RawHTML>{ renderLabel( item ) }</RawHTML>
									</li>
								)
							) }
						</ul>
					</Fragment>
				) ) }
			</div>
		);
	}

	if ( listItems.length > 0 ) {
		return (
			<div className="search-items" id="wp-spot-search-items">
				<ul>
					{ listItems.map( ( item ) => (
						<li
							key={ item.key }
							className={ `item ${ item.key === focusedIndex ? 'active' : '' }` }
							ref={ item.key === focusedIndex ? resultContainer : null}
						>
							{ renderLabel( item ) }
						</li>
					) ) }
				</ul>
			</div>
		)
	}

	return false;
};

export default ListPreview;
