const searchData = [
	{
		title: 'All Posts',
		slug: 'wp-menu-all-posts',
		group: 'Menu',
		type: 'menu',
		terms: [ 'menu', 'Posts', 'All Posts' ],
		url: 'http://firstwork.test/wp-admin/edit.php',
	},
	{
		title: 'Add New Post',
		slug: 'wp-menu-add-new-post',
		group: 'Menu',
		type: 'menu',
		terms: [ 'menu', 'Posts', 'Add New Post', 'New Post' ],
		url: 'http://firstwork.test/wp-admin/post-new.php',
	},
	{
		title: 'Category',
		slug: 'wp-menu-category',
		group: 'Menu',
		type: 'menu',
		terms: [ 'menu', 'Posts', 'Category' ],
		url: 'http://firstwork.test/wp-admin/edit-tags.php?taxonomy=category',
	},
	{
		title: 'Tags',
		slug: 'wp-menu-tags',
		group: 'Menu',
		type: 'menu',
		terms: [ 'menu', 'Posts', 'Tags' ],
		url: 'http://firstwork.test/wp-admin/edit-tags.php?taxonomy=post_tag',
	},
	{
		title: 'View User',
		slug: 'wp-action-view-user',
		group: 'Users Action',
		type: 'action',
		terms: [ 'users', 'actions', 'View', 'View users' ],
		component: 'Users'
	},
	{
		title: 'Edit User',
		slug: 'wp-action-edit-user',
		group: 'Users Action',
		type: 'action',
		terms: [ 'users', 'actions', 'Edit', 'Edit users' ],
		component: 'Users'
	},
	{
		title: 'Delete User',
		slug: 'wp-action-delete-user',
		group: 'Users Action',
		type: 'action',
		terms: [ 'users', 'actions', 'Delete', 'Delete users' ],
		component: 'Users'
	},
	{
		title: 'View Posts',
		slug: 'wp-action-view-posts',
		group: 'Posts Action',
		type: 'action',
		terms: [ 'posts', 'actions', 'View', 'View posts' ],
		component: 'Posts'
	},
];

export default searchData;
