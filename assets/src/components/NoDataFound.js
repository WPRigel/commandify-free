const NoDataFound = ( { children } ) => {
	return (
		<div className="search-items">
			<div className="search-suggession">
				{ children }
			</div>
		</div>
	);
}

export default NoDataFound;
