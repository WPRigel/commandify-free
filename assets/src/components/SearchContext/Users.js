import { useState, useEffect } from "@wordpress/element";
import { useSelect } from "@wordpress/data";
import ListPreview from '../ListPreview.js';
import Loader from '../Loader';
import apiFetch from '@wordpress/api-fetch';

const Users = () => {
	const [ users, setUsers ] = useState([]);
	const [ enterPress, setEnterPress ] = useState( false );

	const [ loading, setLoading ] = useState( false );

	const isSearchBoxFocused = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).isSearchBoxFocused()
	);
	const searchTerm = useSelect( ( select ) =>
		select( 'wp-spot-search/data' ).getSearchTerm()
	);

	const fetchUser = () => {
		const url = `/wp/v2/users?context=edit&per_page=100&search=${searchTerm}`;
		setLoading( true );
		apiFetch( { path: url } ).then( ( users ) => {
			const results = users.map( ( user, index ) => {
				return {
					ID: user.id,
					label: '#' + user.id + ' - ' + user.first_name + ' ' + user.last_name
				};
			} );

			setUsers( results );
			setLoading( false );
		} );
	}

	const handleItemSelect = ( value ) => {
		console.log( 'Selected item perform' );
		setEnterPress(false);
	}

	const handleSearch = ( e ) => {
		if ( 'Enter' === e.key ) {
			setEnterPress(true);
		}
	}

	useEffect(() => {
		console.log( enterPress )
		console.log( isSearchBoxFocused )
		if ( enterPress && isSearchBoxFocused && '' !== searchTerm ) {
			fetchUser();
			console.log( 'Api call....' );
			setEnterPress(false);
		}
	}, [ enterPress, isSearchBoxFocused ] )


	useEffect(() => {
		document.addEventListener( 'keydown', handleSearch );

		// cleanup this component.
		return () => {
			window.removeEventListener( 'keydown', handleSearch );
		};
	}, [] );

	if ( loading ) {
		return <Loader />
	}

	if ( ! users.length ) {
		return (
			<p>No Users found. Please type and press enter for search </p>
		)
	}

	return (
		<ListPreview
			items={ users }
			filteredItem={ users }
			handleItemSelect={ handleItemSelect }
			group={ false }
		/>
	);
};

export default Users;
