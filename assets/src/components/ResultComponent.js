import { useEffect } from "@wordpress/element";
import ListPreview from './ListPreview.js';

const ResultComponent = ( { selectedSearch, searchTerm } ) => {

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

	useEffect(() => {
		document.addEventListener( 'keydown', handleSearch, false );

		return () => {
			document.removeEventListener( 'keydown', handleSearch );
		}
	}, [] );

	const handleSearch = ( e ) => {
		if ( e.keyCode === 13 ) {
			console.log( 'Searching now.....' );
		}
	};

	const handleItemSelect = ( value ) => {
		console.log( value );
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

export default ResultComponent;
