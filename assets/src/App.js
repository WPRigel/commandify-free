import { useEffect } from '@wordpress/element';
import SearchResult from './components/SearchResult.js';
import { useSelect, useDispatch } from '@wordpress/data';
import SearchInput from './components/SearchInput.js';

const App = () => {
	const isOpen = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).isSearchBoxOpen()
	);

	const actions = useDispatch( 'wp-spot-search/data' );
	const openSearchBox = actions && actions.openSearchBox;

	const openModal = ( e ) => {
		e.preventDefault();
		openSearchBox( true );
	};

	const handleEscape = ( e ) => {
		console.log( 'Esc for close everything' );
		e.keyCode === 27 && openSearchBox( false )
	}

	useEffect( () => {
		const selector = document.querySelector(
			'li#wp-admin-bar-wp-spot-search-menu a.ab-item'
		);

		selector.addEventListener( 'click', openModal );
		document.addEventListener( 'keydown', handleEscape, false );

		// cleanup this component.
		return () => {
			window.removeEventListener( 'click', openModal );
			document.removeEventListener( 'keydown', handleEscape );
		};
	}, [] );

	return (
		<>
			{ isOpen && (
				<div id="wp-spot-search-modal" className="wp-spot-search-modal">
					<div className="modal-content">
						<SearchInput />
						<SearchResult />
					</div>
				</div>
			) }
		</>
	);
};

export default App;
