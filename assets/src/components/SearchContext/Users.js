import { useState, useEffect } from "@wordpress/element";
import ListPreview from '../ListPreview.js';
import Loader from '../Loader';
import apiFetch from '@wordpress/api-fetch';
import { addAction, removeAction } from '@wordpress/hooks';

const Users = () => {
	const [ users, setUsers ] = useState([]);
	const [ loading, setLoading ] = useState( false );
	const [ selectedSearch, setSelectedSearch ] = useState({});

	const getUserLabel = ( user ) => {
		let name = '(No name)';

		if ( ! user.id ) {
			return name;
		}

		if ( user.first_name ) {
			name = user.first_name + ' ' + user.last_name;
		} else if ( user.display_name ) {
			name = user.name;
		}

		return '#' + user.id + ' - ' + name + ' (' + user.email + ')';
	}

	const fetchUser = ( searchTerm, selectedSearch ) => {
		const url = `/wp/v2/users?context=edit&per_page=100&search=${searchTerm}`;
		setLoading( true );
		setSelectedSearch( selectedSearch );
		apiFetch(
			{
				path: url,
				headers: { 'X-WP-Spot-Search': true }
			},
		).then( ( users ) => {
			const results = users.map( ( user, index ) => {
				return {
					ID: user.id,
					label: getUserLabel( user ),
					link: user.link,
					editLink: user.edit_link,
				};
			} );

			setUsers( results );
			setLoading( false );
		} );
	}

	const itemSelect = ( item ) => {
		if ( 'wp-action-edit-user' === selectedSearch.slug )  {
			if ( item.editLink ) {
				window.location.assign( item.editLink );
			}
		}

		if ( 'wp-action-view-user' === selectedSearch.slug )  {
			if ( item.link ) {
				window.open( item.link, '_blank' );
			}
		}
	}

	const renderLabel = ( item ) => {
		return item.label;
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
			<div className="search-items">
				<div className="search-suggession">
					No Users found. Please type and press enter for search
				</div>
			</div>
		)
	}

	return (
		<ListPreview
			items={ users }
			filteredItem={ users }
			handleItemSelect={ itemSelect }
			group={ false }
			renderLabel={ renderLabel }
		/>
	);
};

export default Users;
