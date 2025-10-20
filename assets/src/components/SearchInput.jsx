import { useEffect, useRef } from '@wordpress/element';

function SearchInput({ value, onChange, placeholder, disabled }) {
    const inputRef = useRef(null);

    useEffect(() => {
        // Auto-focus on mount
        if (inputRef.current && !disabled) {
            inputRef.current.focus();
        }
    }, [disabled]);

    return (
        <div className="commandify-search">
            <span className="dashicons dashicons-search"></span>
            <input
                ref={inputRef}
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="commandify-search-input"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={true}
                disabled={disabled}
            />
        </div>
    );
}

export default SearchInput;

