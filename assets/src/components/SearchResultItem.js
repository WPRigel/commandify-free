const SearchResultItem = ( { item, active, setSelected } ) => {
	return (
		<li
			key={ item.id }
			id={ item.id }
			className={ `item ${ active ? 'active' : '' }` }
			onClick={ () => setSelected( item ) }
			role="presentation"
		>
			{ item.title }
		</li>
	);
};

export default SearchResultItem;
