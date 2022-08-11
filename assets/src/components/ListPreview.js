const ListPreview = () => {
	return (
		<>
			<div className="search-items">
				{ Object.keys( searchItemGroups ).map(
					( searchItem, index ) => (
						<Fragment key={ index }>
							<div className="search-item-group">
								{ searchItem }
							</div>
							<ul>
								{ searchItemGroups[ searchItem ] &&
									searchItemGroups[ searchItem ].map(
										( item ) => (
											<SearchResultItem
												key={ item.id }
												active={
													item.id === cursor
												}
												item={ item }
												setSelected={
													handleSearchSelect
												}
											/>
										)
									) }
							</ul>
						</Fragment>
					)
				) }
			</div>
			<div className="search-item-preview">
				<p>This is a menu preview</p>
				<p>Test view for menu</p>
			</div>
		</>
	);
};

export default ListPreview;
