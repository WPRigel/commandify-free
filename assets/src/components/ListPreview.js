import { useState, useEffect, Fragment, useRef } from '@wordpress/element';
import { useSelect, useDispatch } from "@wordpress/data";
import { doAction } from '@wordpress/hooks';

const ListPreview = ( { items, handleItemSelect, filteredItem, group, renderLabel } ) => {
	const [focusedIndex, setFocusedIndex] = useState(0);
	const [pressEnter, setPressEnter] = useState(false);
	const resultContainer = useRef(null);
	const actions = useDispatch( 'wp-spot-search/data' );

	const itemData = items.map( ( element, index ) => {
		element.key = index;
		return element;
	} );

	const handleKeyDown = ( { key } ) => {
		// select the current item
		if (key === "Enter") {
			setPressEnter( true );
		}

		// move up
		if (key === "ArrowUp") {
			setFocusedIndex( ( prevState ) =>
				prevState > 0 ? prevState - 1 : itemData.length - 1
			);
			actions.setSearchBoxFocused( false );
		}

		// move down
		if (key === "ArrowDown") {
			setFocusedIndex( ( prevState ) =>
				prevState < itemData.length - 1 ? prevState + 1 : 0
			);
			actions.setSearchBoxFocused( false );
		}
	}

	const handleSubmit = () => {
		handleItemSelect( itemData[focusedIndex] );
		doAction( 'wpspotsearch_select_item', itemData[focusedIndex] );
	};

	useEffect( () => {
		if ( pressEnter ) {
			handleSubmit();
			setPressEnter(false);
			actions.setSearchBoxFocused( false );
		}
	}, [ pressEnter ] );

	useEffect(() => {
		if (! resultContainer.current ) return;

		resultContainer.current.scrollIntoView({
		  	block: "center",
		});

	  }, [ focusedIndex ] );

	useEffect(() => {
		window.addEventListener( 'keydown', handleKeyDown );

		// cleanup this component.
		return () => {
			window.removeEventListener( 'keydown', handleKeyDown );
		};
	}, []);

	if ( group ) {
		return (
			<div className="search-items" id="wp-spot-search-items">
				{ Object.keys( filteredItem ).map( ( searchItem, index ) => (
					<Fragment key={ index }>
						<div className="search-item-group">{ searchItem }</div>
						<ul>
							{ filteredItem[ searchItem ] &&
								filteredItem[ searchItem ].map( ( item, index ) => (
									<li
										key={ item.key }
										className={ `item ${ item.key === focusedIndex ? 'active' : '' }` }
										ref={item.key === focusedIndex ? resultContainer : null}
									>
										{ renderLabel( item ) }
									</li>
								) ) }
						</ul>
					</Fragment>
				) ) }
			</div>
		);
	}

	return (
		<div className="search-items" id="wp-spot-search-items">
			<ul>
				{ itemData.map( ( item ) => (
					<li
						key={ item.key }
						className={ `item ${ item.key === focusedIndex ? 'active' : '' }` }
						ref={item.key === focusedIndex ? resultContainer : null}
					>
						{ renderLabel( item ) }
					</li>
				) ) }
			</ul>
		</div>
	)
};

export default ListPreview;
