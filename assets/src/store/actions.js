export const setSelectedSearch = ( item ) => {
	return {
		type: 'SET_SELECTED_SEARCH',
		item,
	};
};

export const openSearchBox = ( isOpen ) => {
	return {
		type: 'OPEN_SEARCH_BOX',
		isOpen,
	};
};

export const setSearchTerm = ( term ) => {
	return {
		type: 'SET_SEARCH_TERM',
		term,
	};
};

export const resetSearch = () => {
	return {
		type: 'RESET_SEARCH',
	};
};
