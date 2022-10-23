import { useState, useEffect } from "@wordpress/element";
import { Modal, Button } from "@wordpress/components";
import ListPreview from '../ListPreview.js';
import Loader from '../Loader';
import apiFetch from '@wordpress/api-fetch';
import { addAction, removeAction } from '@wordpress/hooks';

const Users = () => {
	const [ users, setUsers ] = useState([]);
	const [ selectedSearch, setSelectedSearch ] = useState({});
	const [ user, setUser ] = useState({});
	const [ loading, setLoading ] = useState( false );
	const [ isOpen, setOpen ] = useState( false );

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
		const url = `/wp/v2/users?context=edit&per_page=50&search=${searchTerm}`;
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
					id: user.id,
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

		if ( 'wp-action-delete-user' === selectedSearch.slug )  {
			setOpen( true );
			setUser( item );
		}
	}

	const deleteUser = ( e ) => {
		e.preventDefault();

		if ( ! user.id ) {
			return;
		}

		apiFetch(
			{
				path: '/wp/v2/users/' + user.id + '/?reassign=1&force=true',
				method: 'DELETE',
				headers: { 'X-WP-Spot-Search': true }
			},
		).then( ( response ) => {
			if ( response.deleted ) {
				const updatedUsers = users.filter( ( item, index ) => index !== user.key );
				setUsers( updatedUsers );
				setUser('');
				setOpen(false);
			}
		} );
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
		<>
			{ isOpen && (
				<Modal __experimentalHideHeader={true} onRequestClose={ () => setOpen( false ) } style={ { 'maxWidth': '100px' } }>
					<p>Do you want to delete this user? Once you delete it all posts and content related to this use will be moved to site admin.</p>
					<Button variant="primary" onClick={ deleteUser }>Delete</Button>
					&nbsp;<Button variant="secondary" onClick={ () => setOpen(false) }>Cancel</Button>
				</Modal>
			) }
			<ListPreview
				items={ users }
				filteredItem={ users }
				handleItemSelect={ itemSelect }
				group={ false }
				renderLabel={ renderLabel }
			/>
		</>
	);
};

export default Users;
