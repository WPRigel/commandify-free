import { useEffect, useRef } from '@wordpress/element';

function formatTime( ms ) {
	if ( typeof ms !== 'number' || ! isFinite( ms ) || ms < 0 ) {
		return '';
	}

	// Always show milliseconds
	const decimals = ms < 10 ? 2 : ms < 100 ? 1 : 0;
	return `${ ms.toFixed( decimals ) }ms`;
}

function SearchInput( { value, onChange, placeholder, disabled, searchTime, searching } ) {
	const inputRef = useRef( null );

	useEffect( () => {
		if ( ! inputRef.current ) {
			return;
		}

		if ( disabled ) {
			inputRef.current.blur();
			return;
		}

		inputRef.current.focus();
	}, [ disabled ] );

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
				aria-expanded={true}
				disabled={disabled}
				name="commandify-input-name"
			/>
			{searching ? (
				<span className="commandify-search-loading" aria-live="polite">
					<span className="dashicons dashicons-update spin"></span>
				</span>
			) : (
				<span className="commandify-search-time" aria-live="polite">
					{formatTime( searchTime )}
				</span>
			)}
		</div>
	);
}

export default SearchInput;

