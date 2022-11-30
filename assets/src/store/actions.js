export const setStep = ( step ) => {
	return {
		type: 'SET_SEARCH_STEP',
		step,
	};
};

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

export const resetToFirstStep = () => {
	return {
		type: 'RESET_TO_FIRST_STEP',
	};
};

export const setSearchBoxFocused = ( focused ) => {
	return {
		type: 'SET_SEARCHBOX_FOCUSED',
		focused
	};
};
