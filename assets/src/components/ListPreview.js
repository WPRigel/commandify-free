import { useState, useEffect, Fragment, useRef, useCallback, RawHTML } from '@wordpress/element';
import { useDispatch } from "@wordpress/data";
import { doAction } from '@wordpress/hooks';

const ListPreview = ( { items, handleItemSelect, filteredItem, group, renderLabel } ) => {
	const [focusedIndex, setFocusedIndex] = useState(0);
	const [pressEnter, setPressEnter] = useState(false);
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
			setFocusedIndex( ( prevState ) => {
				return prevState > 0 ? prevState - 1 : items.length - 1
			} );

			actions.setSearchBoxFocused( false );
		}

		// move down
		if ( key === 'ArrowDown' ) {
			setFocusedIndex( ( prevState ) => {
				return prevState < items.length - 1 ? prevState + 1 : 0
			} );

			actions.setSearchBoxFocused( false );
		}
	}, [ items ] );

	const handleSubmit = () => {
		handleItemSelect( items[focusedIndex] );
		doAction( 'wpspotsearch_select_item', items[focusedIndex] );
	};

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

		// cleanup this component.
		return () => {
			window.removeEventListener( 'keydown', handleKeyDown );
		};
	}, [ items ] );


	const getFilteredItem = () => {
		let i = 0;
		let resultItems = {};

		Object.keys( filteredItem ).map( (item) => {
			resultItems[item] = filteredItem[item].map((list) => {
				list.key = i;
				i++;
				return list;
			});
		} );

		return resultItems;
	}

	if ( group ) {
		return (
			<div className="search-items" id="wp-spot-search-items">
				{ Object.keys( getFilteredItem() ).map( ( searchItem, index ) => (
					<Fragment key={ index }>
						<div className="search-item-group">{ searchItem }</div>
						<ul>
							{ filteredItem[ searchItem ] &&
								filteredItem[ searchItem ].map( ( item ) => (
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

	return (
		<div className="search-items" id="wp-spot-search-items">
			<ul>
				{ items.map( ( item ) => (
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
};

export default ListPreview;
