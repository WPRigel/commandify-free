import { useState, useEffect } from "@wordpress/element";
import ListPreview from '../ListPreview.js';
import Loader from '../Loader';
import apiFetch from '@wordpress/api-fetch';
import { addAction, removeAction } from '@wordpress/hooks';

const Users = () => {
	const [ users, setUsers ] = useState([]);
	const [ loading, setLoading ] = useState( false );

	const fetchUser = ( searchTerm ) => {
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

	const itemSelect = ( item ) => {
		console.log( 'Selected item from search' );
	}

	useEffect(() => {
		addAction( 'wpspotsearch_do_search', 'wpSpotSearch', fetchUser );

		return () => {
			removeAction( 'wpspotsearch_do_search', 'wpSpotSearch' );
		}
	}, [] );


	if ( loading ) {
		return <Loader />
	}

	if ( ! users.length ) {
		return (
			<div className="search-items">No Users found. Please type and press enter for search</div>
		)
	}

	return (
		<ListPreview
			items={ users }
			filteredItem={ users }
			handleItemSelect={ itemSelect }
			group={ false }
		/>
	);
};

export default Users;
