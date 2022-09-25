import { useState } from "@wordpress/element";
import { useSelect } from "@wordpress/data";
import ListPreview from '../ListPreview.js';
import Loader from '../Loader';
import apiFetch from '@wordpress/api-fetch';

const Users = () => {
	const [ users, setUsers ] = useState([{
		ID: 1,
		name: 'Sabbir Ahmed',
		email: 'sabbir@rtcamp.com',
		label: 'Sabbir Ahmed - sabbir@rtcamp.com',
	},
	{
		ID: 2,
		name: 'Rafsun Alom',
		email: 'rafsun@ralom.com',
		label: 'Rafsun Alom - rafsun@ralom.com',
	},]);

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
					label: user.first_name + ' ' + user.last_name
				};
			} );

			setUsers( results );
			setLoading( false );
		} );
	}

	const handleItemSelect = ( value ) => {
		if ( ! isSearchBoxFocused ) {
			console.log( 'Selected item perform' );
		} else {
			fetchUser();
		}
	}


	if ( loading ) {
		return <Loader />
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
