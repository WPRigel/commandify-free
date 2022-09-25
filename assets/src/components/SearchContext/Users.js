import ListPreview from '../ListPreview.js';

const Users = () => {
	const userData = [
		{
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
		},
		{
			ID: 3,
			name: 'Diba Moni',
			email: 'diba@moni.com',
			label: 'Diba Moni - diba@moni.com',
		}
	];

	const handleItemSelect = ( value ) => {
		console.log( 'Selected item perform' );
	}

	return (
		<ListPreview
			items={ userData }
			filteredItem={ userData }
			handleItemSelect={ handleItemSelect }
			group={ false }
		/>
	);
};

export default Users;
