import { useDispatch, useSelect } from '@wordpress/data';
import { useRef, useEffect, useLayoutEffect } from '@wordpress/element';
import { Icon, search, close } from '@wordpress/icons';
import { doAction } from '@wordpress/hooks';

const SearchInput = () => {
	const searchInputRef = useRef( null );
	const searchTerm = useSelect( ( select ) => {
		return select( 'wp-spot-search/data' ).getSearchTerm();
	}, [] );

	const step = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getStep()
	);

	const isSearchBoxFocused = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).isSearchBoxFocused()
	);

	const selectedSearch = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getSelectedSearch()
	);

	const actions = useDispatch( 'wp-spot-search/data' );

	const handleInputChange = ( value ) => {
		if ( ! isSearchBoxFocused && 2 === step && value != searchTerm ) {
			actions.setSearchBoxFocused( true );
		}

		actions.setSearchTerm( value );
	};
	const handleCloseSearch = ( value ) => {
		actions.resetSearch();
		searchInputRef.current.focus();
	};

	useLayoutEffect( () => {
		searchInputRef.current.focus();
	}, [] );

	useEffect( () => {
		const selectedSearchWrap = document.querySelector( '.search-input-wrapper .selected-search' );
		const iconWidth = document.querySelector('.search-input-wrapper .icon').offsetWidth;
		const selectedSearchWidth = selectedSearchWrap?.offsetWidth
		const inputBox = document.getElementById('wp-spot-search-input-box');

		if ( selectedSearch.title === undefined ) {
			inputBox.style.paddingLeft = iconWidth + 15 + 'px';
		} else {
			inputBox.style.paddingLeft = selectedSearchWidth+iconWidth + 15 + 'px';
		}

	}, [ selectedSearch.title ] );

	let searchWrapperClass = 'search-input-wrapper';

	if ( 2 === step ) {
		searchWrapperClass = 'search-input-wrapper open-search-result'
	} else {
		searchWrapperClass = `search-input-wrapper${
			searchTerm ? ' open-search-result' : ''
		}`;
	};

	const handleInputSubmit = (e) => {
		e.preventDefault();
		console.log( 'Input form submit' );
	}

	return (
		<form onSubmit={ (e) => handleInputSubmit(e) }>
			<div className={ searchWrapperClass } >
				<div className='icon'><Icon icon={ search } /></div>
				{ selectedSearch?.title && <div className='selected-search'>{ selectedSearch.title }</div> }
				<input
					id="wp-spot-search-input-box"
					ref={ searchInputRef }
					className="search-input-box"
					value={ searchTerm }
					onChange={ ( e ) => handleInputChange( e.target.value ) }
					// onKeyDown= { ( e ) => {
					// 	if ( e.key === 'Enter' && 2 === step ) {
					// 		doAction( 'wpspot_handle_search_submit', 'sabbirtest' );
					// 	}
					// } }
				/>
				{ ( searchTerm || selectedSearch?.title ) && <div className='icon icon-close' onClick={ handleCloseSearch }><Icon icon={ close } /></div> }
			</div>
		</form>
	);
};

export default SearchInput;
