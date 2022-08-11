import { useDispatch, useSelect } from '@wordpress/data';
import { useRef, useEffect } from '@wordpress/element';
import { Icon, search } from '@wordpress/icons';

const SearchInput = () => {
	const searchInputRef = useRef( null );
	const searchTerm = useSelect( ( select ) => {
		return select( 'wp-spot-search/data' ).getSearchTerm();
	}, [] );

	const selectedSearch = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getSelectedSearch()
	);

	const actions = useDispatch( 'wp-spot-search/data' );

	const handleInputChange = ( value ) => actions.setSearchTerm( value );

	useEffect( () => {
		searchInputRef.current.focus();
	}, [] );

	console.log( selectedSearch );

	return (
		<div
			className={ `search-input-wrapper${
				searchTerm ? ' open-search-result' : ''
			}` }
		>
			<Icon icon={ search } />
			{ selectedSearch?.title && <span>{ selectedSearch.title }</span> }
			<input
				id="wp-spot-search-input-box"
				ref={ searchInputRef }
				className="search-input-box"
				value={ searchTerm }
				onChange={ ( e ) => handleInputChange( e.target.value ) }
			/>
		</div>
	);
};

export default SearchInput;
