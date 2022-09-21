export const getStep = ( state ) => {
	return state.step;
};

export const getSelectedSearch = ( state ) => {
	return state.selectedItem;
};

export const isSearchBoxOpen = ( state ) => {
	return state.isSearchBoxOpen;
};

export const getSearchItems = ( state ) => {
	return state.searchItems;
};

export const getSearchTerm = ( state ) => {
	return state.searchTerm;
};

export const getActionData = ( state ) => {
	return state.selectedItem;
};

export const isSearchBoxFocused = ( state ) => {
	return state.isSearchBoxFocused;
};
