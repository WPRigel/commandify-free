function formatTime( ms ) {
	if ( typeof ms !== 'number' || ! isFinite( ms ) || ms < 0 ) {
		return '';
	}

	// Always show milliseconds
	const decimals = ms < 10 ? 2 : ms < 100 ? 1 : 0;
	return `${ ms.toFixed( decimals ) }ms`;
}

function SearchInput( { inputRef, value, onChange, label, placeholder, readOnly, searchTime, searching, listboxId, activeOptionId } ) {
	return (
		<div className="commandify-search">
			<span className="dashicons dashicons-search"></span>
			<input
				ref={inputRef}
				type="text"
				value={value}
				onChange={( e ) => onChange( e.target.value )}
				placeholder={placeholder}
				className="commandify-search-input"
				role="combobox"
				aria-autocomplete="list"
				aria-label={label}
				aria-expanded={!! listboxId}
				aria-controls={listboxId}
				aria-activedescendant={activeOptionId}
				autoComplete="off"
				readOnly={readOnly}
				name="commandify-input-name"
			/>
			{searching ? (
				<span className="commandify-search-loading" aria-hidden="true">
					<span className="dashicons dashicons-update spin"></span>
				</span>
			) : (
				<span className="commandify-search-time" aria-hidden="true">
					{formatTime( searchTime )}
				</span>
			)}
		</div>
	);
}

export default SearchInput;

