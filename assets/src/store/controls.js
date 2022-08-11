export const fetchActionData = () => {
	return {
		type: 'FETCH_ACTION_DATA',
	};
};

export const processGetAction = ( data ) => {
	return {
		type: PROCESS_GET_ACTION,
		data,
	};
};

export default {
	FETCH_ACTION_DATA() {
		return window
			.fetch( 'https://jsonplaceholder.typicode.com/todos?_limit=10' )
			.then( ( response ) => {
				if ( response.ok ) {
					return response.json();
				}

				throw new Error( 'Could not fetch todos' );
			} );
	},
	PROCESS_GET_ACTION( data ) {
		return data;
	},
};
