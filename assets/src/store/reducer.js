
const DEFAULT_STATE = {
	step: 1,
	selectedItem: {},
	isSearchBoxOpen: false,
	searchItems: wpSpotSearch.search_data,
	searchTerm: '',
	isSearchBoxFocused: false,
};

const reducer = ( state = DEFAULT_STATE, action ) => {
	/* eslint-disable */
	switch( action.type ) {
		case 'SET_SEARCH_STEP':
			return {
				...state,
				step: action.step,
			};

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

		case 'SET_SEARCHBOX_FOCUSED':
			return {
				...state,
				isSearchBoxFocused: action.focused,
			};

		case 'RESET_SEARCH':
			return {
				...state,
				step: 1,
				selectedItem: {},
				searchTerm: '',
				isSearchBoxFocused: false,
			};

		case 'RESET_TO_FIRST_STEP':
			return {
				...state,
				step: 1,
				searchTerm: state.selectedItem.title,
				selectedItem: {},
			};

		default:
			return state;
	}
	/* eslint-enable */
};

export default reducer;
