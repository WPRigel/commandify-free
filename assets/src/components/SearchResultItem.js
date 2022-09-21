const SearchResultItem = ( { item, active, setSelected, children } ) => {
	return (
		<li
			key={ item.id }
			id={ item.id }
			className={ `item ${ active ? 'active' : '' }` }
			onClick={ () => setSelected( item ) }
			role="presentation"
		>
			{ children }
		</li>
	);
};

export default SearchResultItem;
