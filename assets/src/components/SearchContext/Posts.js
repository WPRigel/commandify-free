import { useState, useEffect } from "@wordpress/element";
import { __experimentalConfirmDialog as ConfirmDialog, Notice } from "@wordpress/components";
import ListPreview from '../ListPreview.js';
import Loader from '../Loader';
import apiFetch from '@wordpress/api-fetch';
import { addAction, removeAction } from '@wordpress/hooks';
import { decodeEntities } from '@wordpress/html-entities';

const Posts = () => {
	const [ posts, setPosts ] = useState([]);
	const [ selectedSearch, setSelectedSearch ] = useState({});
	const [ post, setPost ] = useState({});
	const [ loading, setLoading ] = useState( false );
	const [ isOpen, setOpen ] = useState( false );
	const { enabled_trash } = wpSpotSearch;

	const fetchPosts = ( searchTerm, selectedSearch ) => {
		let url = `/wpss/v1/posts?per_page=50&s=${searchTerm}`;

		if ( '1' === enabled_trash ) {
			url = 'wp-action-delete-post' === selectedSearch.slug ? `/wpss/v1/posts?status=trash&per_page=50&s=${searchTerm}` : url;
		}

		setLoading( true );
		setSelectedSearch( selectedSearch );
		apiFetch(
			{
				path: url,
				headers: { 'X-WP-Spot-Search': true }
			},
		).then( ( posts ) => {
			const results = posts.map( ( post, index ) => {
				return {
					id: post.id,
					label: decodeEntities( post.title ) || '(no title)',
					link: post.link,
					editLink: post.edit_link,
				};
			} );

			setPosts( results );
			setLoading( false );
		} );
	}

	const itemSelect = ( item ) => {
		if ( 'wp-action-edit-post' === selectedSearch.slug )  {
			if ( item.editLink ) {
				window.location.assign( item.editLink );
			}
		}

		if ( 'wp-action-view-post' === selectedSearch.slug )  {
			if ( item.link ) {
				window.open( item.link, '_blank' );
			}
		}

		if ( 'wp-action-delete-post' === selectedSearch.slug || 'wp-action-trash-post' === selectedSearch.slug )  {
			setOpen( true );
			setPost( item );
		}
	}

	const deletePost = ( e ) => {
		e.preventDefault();

		if ( ! post.id ) {
			return;
		}

		let url = `/wp/v2/posts/${post.id}?force=true`;

		if ( '1' === enabled_trash ) {
			url = 'wp-action-trash-post' === selectedSearch.slug ? `/wp/v2/posts/${post.id}` : url;
		}

		apiFetch(
			{
				path: url,
				method: 'DELETE',
			},
		).then( ( response ) => {
			if ( response.id || response.deleted ) {
				const updatedPosts = posts.filter( ( item, index ) => index !== post.key );
				setPosts( updatedPosts );
				setPost('');
				setOpen(false);
			}
		} );
	}

	const renderLabel = ( item ) => {
		return item.label;
	}

	useEffect(() => {
		addAction( 'wpspotsearch_do_search', 'wpSpotSearch', fetchPosts );

		return () => {
			removeAction( 'wpspotsearch_do_search', 'wpSpotSearch' );
		}
	}, [] );


	if ( loading ) {
		return <Loader />
	}

	if ( ! posts.length ) {
		return (
			<div className="search-items">
				<div className="search-suggession">
					No posts found. Please type and press enter for search
				</div>
			</div>
		)
	}

	return (
		<>
			<ConfirmDialog
				isOpen={ isOpen }
				onConfirm={ deletePost }
				onCancel={ () => setOpen( false ) }
				confirmButtonText='Delete'
			>
            	Are you sure want to delete this post? <strong>This action cannot be undone!</strong>
        	</ConfirmDialog>
			<ListPreview
				items={ posts }
				filteredItem={ posts }
				handleItemSelect={ itemSelect }
				group={ false }
				renderLabel={ renderLabel }
			/>
		</>
	);
};

export default Posts;
