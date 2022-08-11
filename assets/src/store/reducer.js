import data from '../data';

const DEFAULT_STATE = {
	selectedItem: {},
	isSearchBoxOpen: true,
	searchItems: data,
	searchTerm: '',
};

const reducer = ( state = DEFAULT_STATE, action ) => {
	/* eslint-disable */
	switch( action.type ) {
		case 'SET_SELECTED_SEARCH':
			return {
				...state,
				selectedItem: { ...state.selectedItem, ...action.item },
			};

		case 'OPEN_SEARCH_BOX':
			return {
				...state,
				isSearchBoxOpen: action.isOpen,
			};

		case 'SET_SEARCH_TERM':
			return {
				...state,
				searchTerm: action.term,
			};

		case 'RESET_SEARCH':
			return {
				...state,
				selectedItem: {},
				searchTerm: '',
				isSearchBoxOpen: false,
			};

		default:
			return state;
	}
	/* eslint-enable */
};

export default reducer;
