import { useState, useEffect, Fragment, useRef, useCallback, RawHTML } from '@wordpress/element';
import { useDispatch } from "@wordpress/data";
import { doAction } from '@wordpress/hooks';

const ListPreview = ( { items, handleItemSelect, renderLabel } ) => {
	const [focusedIndex, setFocusedIndex] = useState(0);
	const [pressEnter, setPressEnter] = useState(false);
	const resultContainer = useRef(null);
	const actions = useDispatch( 'wp-spot-search/data' );

	const searcgItems = items.map( ( item, index ) => {
		item.key = index;
		return item;
	} );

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

	return (
		<div className="search-items" id="wp-spot-search-items">
			<ul>
				{ searcgItems.map( ( item ) => (
					<li
						key={ item.key }
						className={ `item ${ item.key === focusedIndex ? 'active' : '' }` }
						ref={ item.key === focusedIndex ? resultContainer : null}
					>
						<RawHTML>{ renderLabel( item ) }</RawHTML>
					</li>
				) ) }
			</ul>
		</div>
	)
};

export default ListPreview;
