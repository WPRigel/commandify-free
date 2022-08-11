const searchData = [
	{
		title: 'All Posts',
		group: 'Menu',
		type: 'menu',
		terms: [ 'menu', 'Posts', 'All Posts' ],
		url: 'http://firstwork.test/wp-admin/edit.php',
	},
	{
		title: 'Add New Post',
		group: 'Menu',
		type: 'menu',
		terms: [ 'menu', 'Posts', 'Add New Post', 'New Post' ],
		url: 'http://firstwork.test/wp-admin/post-new.php',
	},
	{
		title: 'Category',
		group: 'Menu',
		type: 'menu',
		terms: [ 'menu', 'Posts', 'Category' ],
		url: 'http://firstwork.test/wp-admin/edit-tags.php?taxonomy=category',
	},
	{
		title: 'Tags',
		group: 'Menu',
		type: 'menu',
		terms: [ 'menu', 'Posts', 'Tags' ],
		url: 'http://firstwork.test/wp-admin/edit-tags.php?taxonomy=post_tag',
	},
	{
		title: 'Search User',
		group: 'Users Action',
		type: 'action-get',
		terms: [ 'users', 'actions', 'Search', 'Search users' ],
		action: 'search_users',
	},
];

export default searchData;
